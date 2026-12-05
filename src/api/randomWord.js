// Client-side word service communicating exclusively with the server-side /api/gemini proxy.

const API_ENDPOINT = "/api/gemini";
const REQUEST_TIMEOUT_MS = 10000;
const MIN_REQUEST_INTERVAL_MS = 1500;
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 30000;

// Bounded sliding window for used words to prevent duplicate puzzles without memory leaks
const MAX_USED_WORDS = 60;
const usedWords = new Set();

let lastRequestAt = 0;
let rateLimitCooldownUntil = 0;

const markWordUsed = (word) => {
  if (usedWords.size >= MAX_USED_WORDS) {
    const oldest = usedWords.values().next().value;
    if (oldest) usedWords.delete(oldest);
  }
  usedWords.add(word.toLowerCase());
};

// Rich offline fallback database
const fallbackWords = {
  superhero: [
    { word: "spiderman", hint: "A web-slinging hero from Marvel Comics" },
    { word: "batman", hint: "The Dark Knight vigilante of Gotham City" },
    { word: "superman", hint: "The Man of Steel from planet Krypton" },
    { word: "wolverine", hint: "Mutant X-Men warrior with adamantium claws" },
    { word: "ironman", hint: "Genius billionaire in high-tech powered armor" },
    {
      word: "deadpool",
      hint: "The merc with a mouth who breaks the fourth wall",
    },
    { word: "aquaman", hint: "King of the Seven Seas and ruler of Atlantis" },
    {
      word: "daredevil",
      hint: "Blind lawyer turned acrobatic hero of Hell's Kitchen",
    },
    { word: "hawkeye", hint: "Master archer and marksman of the Avengers" },
    {
      word: "cyclops",
      hint: "Mutant leader who emits powerful optic energy blasts",
    },
  ],
  animal: [
    {
      word: "elephant",
      hint: "The largest living land mammal with a flexible trunk",
    },
    {
      word: "dolphin",
      hint: "Highly intelligent aquatic mammal that uses echolocation",
    },
    {
      word: "penguin",
      hint: "Flightless tuxedo-patterned bird of the polar regions",
    },
    {
      word: "kangaroo",
      hint: "Iconic Australian marsupial with powerful hind legs",
    },
    {
      word: "giraffe",
      hint: "Tallest living mammal with an exceptionally long neck",
    },
    {
      word: "chameleon",
      hint: "Color-shifting reptile with independently moving eyes",
    },
    {
      word: "octopus",
      hint: "Eight-armed cephalopod known for high problem-solving skills",
    },
    {
      word: "cheetah",
      hint: "The fastest land animal capable of explosive sprints",
    },
    {
      word: "platypus",
      hint: "Semi-aquatic egg-laying mammal with a duck-like bill",
    },
    {
      word: "hedgehog",
      hint: "Small spiny nocturnal mammal that curls into a ball",
    },
  ],
  movie: [
    {
      word: "inception",
      hint: "Christopher Nolan's dream-within-a-dream heist thriller",
    },
    {
      word: "avatar",
      hint: "Sci-fi epic set on the bioluminescent alien moon Pandora",
    },
    {
      word: "titanic",
      hint: "Tragic romance aboard a supposedly unsinkable ocean liner",
    },
    {
      word: "gladiator",
      hint: "Roman general betrayed into combat by Ridley Scott",
    },
    {
      word: "interstellar",
      hint: "Deep space odyssey through a wormhole to save humanity",
    },
    {
      word: "matrix",
      hint: "Hacker discovers reality is a simulated artificial prison",
    },
    {
      word: "parasite",
      hint: "Oscar-winning South Korean dark comedy about class division",
    },
    {
      word: "whiplash",
      hint: "Intense drama between a jazz drummer and ruthless instructor",
    },
    {
      word: "psycho",
      hint: "Alfred Hitchcock's suspense masterpiece at the Bates Motel",
    },
    {
      word: "memento",
      hint: "Reverse-chronological mystery about short-term memory loss",
    },
  ],
  general: [
    {
      word: "astronaut",
      hint: "Trained explorer venturing beyond Earth's atmosphere",
    },
    {
      word: "labyrinth",
      hint: "An intricate maze of confusing paths and passages",
    },
    {
      word: "symphony",
      hint: "Elaborate musical composition performed by an orchestra",
    },
    {
      word: "volcano",
      hint: "Mountain that erupts with molten lava and volcanic ash",
    },
    {
      word: "galaxy",
      hint: "A gravitationally bound system of billions of stars",
    },
    {
      word: "pyramid",
      hint: "Monumental stone structure built by ancient civilizations",
    },
    {
      word: "odyssey",
      hint: "A long, epic wandering journey full of adventures",
    },
    {
      word: "blizzard",
      hint: "Severe snowstorm with high winds and near-zero visibility",
    },
    {
      word: "citadel",
      hint: "A fortress commanding a city and defending against assault",
    },
    {
      word: "renaissance",
      hint: "Great cultural rebirth of art, science, and learning",
    },
  ],
};

const getFallbackWord = (category) => {
  let pool = fallbackWords[category];
  if (!pool) {
    pool =
      category && typeof category === "string" && category.startsWith("custom")
        ? fallbackWords.general
        : fallbackWords.general || fallbackWords.superhero;
  }

  const unused = pool.filter((w) => !usedWords.has(w.word));
  const candidate =
    unused.length > 0
      ? unused[Math.floor(Math.random() * unused.length)]
      : pool[Math.floor(Math.random() * pool.length)];

  markWordUsed(candidate.word);
  return candidate;
};

class NonRetryableApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "NonRetryableApiError";
    this.status = status;
  }
}

// Retry transient failures only; never retry 4xx client/rate-limit errors
const retryWithBackoff = async (fn, maxRetries = 2) => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (
        error instanceof NonRetryableApiError ||
        attempt === maxRetries - 1
      ) {
        throw error;
      }
      const delay = Math.pow(2, attempt) * 400 + Math.random() * 150;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

const fetchWordFromAPI = async (
  category = "superhero",
  difficulty = "medium"
) => {
  const now = Date.now();
  if (now < rateLimitCooldownUntil) {
    throw new NonRetryableApiError(
      "Client rate-limit cooldown active; using offline library.",
      429
    );
  }

  if (now - lastRequestAt < MIN_REQUEST_INTERVAL_MS) {
    throw new NonRetryableApiError(
      "Debounced rapid word request; using offline library.",
      429
    );
  }

  lastRequestAt = now;

  const excludeWords = Array.from(usedWords).slice(-20);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category,
        difficulty,
        excludeWords,
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 429) {
      const retryAfterHeader = Number(response.headers.get("Retry-After"));
      const retryAfterSeconds = Number.isFinite(retryAfterHeader)
        ? retryAfterHeader
        : Number(data?.retryAfter) || DEFAULT_RATE_LIMIT_COOLDOWN_MS / 1000;
      rateLimitCooldownUntil =
        Date.now() + Math.max(1, retryAfterSeconds) * 1000;
      throw new NonRetryableApiError(
        data?.error || "Rate limit exceeded",
        429
      );
    }

    if (response.status >= 400 && response.status < 500) {
      throw new NonRetryableApiError(
        data?.error || `Request rejected with status ${response.status}`,
        response.status
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.error || `Server error (${response.status})`
      );
    }

    const word = String(data?.word || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
    const hint = String(data?.hint || "").trim();

    if (
      !word ||
      word.length < 3 ||
      word.length > 16 ||
      !hint ||
      usedWords.has(word)
    ) {
      throw new Error(`Invalid or duplicate word received: "${word}"`);
    }

    markWordUsed(word);
    return { word, hint };
  } finally {
    clearTimeout(timeoutId);
  }
};

// Main function to get word with hint, falling back cleanly when unavailable or rate-limited
export const getWordWithHint = async (
  category = "superhero",
  difficulty = "medium"
) => {
  try {
    return await retryWithBackoff(() =>
      fetchWordFromAPI(category, difficulty)
    );
  } catch (error) {
    console.warn(
      "API unavailable, falling back to local word library:",
      error.message
    );
    return getFallbackWord(category);
  }
};

export default getWordWithHint;
