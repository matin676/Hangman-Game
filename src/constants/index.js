export const GAME_CONFIG = {
  CATEGORIES: ["superhero", "animal", "movie"],
  BASE_COIN_REWARD: 10,
  MAX_CUSTOM_REALM_LENGTH: 50,
};

export const DIFFICULTIES = {
  EASY: {
    id: "easy",
    label: "Easy",
    guesses: 8,
    multiplier: 1,
    autoHint: true,
  },
  MEDIUM: {
    id: "medium",
    label: "Medium",
    guesses: 6,
    multiplier: 1.5,
    autoHint: false,
  },
  HARD: {
    id: "hard",
    label: "Hard",
    guesses: 4,
    multiplier: 2.5,
    autoHint: false,
  },
};

export const THEMES = {
  LIGHT: {
    id: "light",
    label: "Daylight Paper",
    themeColor: "#FAF8F5",
  },
  DARK: {
    id: "dark",
    label: "Midnight Arcade",
    themeColor: "#121316",
  },
};

export const POWER_UPS = {
  SCAN: {
    id: "scan",
    label: "Reveal Letter",
    cost: 50,
    description: "Reveal 1 hidden letter",
  },
  ELIMINATE: {
    id: "eliminate",
    label: "Trim Keys",
    cost: 30,
    description: "Remove 2 wrong letters",
  },
};

export const ROUTES = {
  HOME: "/",
  MENU: "/menu",
  GAME: "/main/:category",
};

export const STORAGE_KEYS = {
  STATS: "hangman_stats",
  SOUND_ENABLED: "hangman_sound_enabled",
  THEME: "hangman_theme",
  DIFFICULTY: "hangman_difficulty",
};

export const CATEGORY_META = {
  superhero: {
    id: "superhero",
    name: "Superhero",
    description: "Marvel & DC Heroes",
    badge: "HEROES",
  },
  animal: {
    id: "animal",
    name: "Animal",
    description: "Wildlife & Creatures",
    badge: "FAUNA",
  },
  movie: {
    id: "movie",
    name: "Movie",
    description: "Iconic Film Titles",
    badge: "CINEMA",
  },
};

export function formatCategoryLabel(category) {
  if (!category) return "General";
  if (CATEGORY_META[category]) return CATEGORY_META[category].name;
  if (category.startsWith("custom-")) {
    try {
      return decodeURIComponent(category.slice(7));
    } catch {
      return category.slice(7);
    }
  }
  return category.charAt(0).toUpperCase() + category.slice(1);
}
