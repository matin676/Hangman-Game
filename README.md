# Hangman - AI-Powered Word & Trivia Game

A tactile, distraction-free Hangman word game built with **React 19**, **Vite 6**, and **Google Gemini** behind a hardened server-side proxy.

![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-purple?style=flat-square&logo=vite)
![Gemini](https://img.shields.io/badge/AI-Gemini_3.5_Flash-orange?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Features

### Tactile Editorial Arcade UI

- **Two Refined Themes**: **Daylight Paper** (warm off-white default) and **Midnight Arcade** (low-glare dark slate), respecting `prefers-color-scheme` on first visit and persisting in `localStorage`.
- **Zero-Scroll Game Arena**: Engineered to fit within `100dvh` across mobile and desktop viewports with zero vertical scrolling during active play.
- **Animated SVG Stage**: Smooth-stroked SVG gallows and progressive character drawing driven by GPU-friendly CSS `stroke-dashoffset` transitions.
- **Tactile Tiles & Collapsible Hint Pill**: Physical-feel letter slots with flip/pop reveals, horizontal shake on misses, missed-letter highlight on loss, and an expandable hint pill below the word.
- **Web Audio Sound Effects**: Zero-dependency synthesized key taps, chimes, and thuds via the browser Web Audio API (muted by default, toggleable in the HUD).

### AI Realms, Controls & Progression

- **Curated & Custom AI Realms**: Play **Superhero**, **Animal**, or **Movie**, or create a **Custom Realm** (up to 50 characters) generated on demand.
- **Offline Fail-Safe**: Automatically falls back to a built-in local puzzle library if the API is unreachable or rate-limited.
- **Full Keyboard Parity**:
  - `A–Z`: Guess a letter (with visual feedback on the on-screen QWERTY keyboard)
  - `?` or `/`: Toggle the Smart Hint pill
  - `Enter`: Start the next round from the summary sheet
- **Difficulty Modes & Power-ups**:
  - **Easy**: 8 lives | `1x` token rewards | Auto-expanded hint
  - **Medium**: 6 lives | `1.5x` token rewards
  - **Hard**: 4 lives | `2.5x` token rewards
  - **Reveal Letter (50 tokens)** & **Trim Keys (30 tokens)**
- **Persistent Stats & PWA**: Tracks games played, win rate, streaks, and per-realm breakdowns in `localStorage`; includes SVG favicon, `manifest.webmanifest`, Open Graph/JSON-LD SEO metadata, and `aria-live` screen reader announcements.

## Security Architecture

Gemini API calls never run in the browser. All AI generation passes through `/api/gemini`:

- **Server-Only Key**: Reads `process.env.GEMINI_API_KEY` exclusively on the server (`server/geminiHandler.js`). No API keys or `@google/genai` SDK code are included in the frontend bundle.
- **Origin / CORS Restriction**: Validates `Origin` (and `Referer` fallback) against `ALLOWED_ORIGIN` (plus localhost dev origins in non-production), returning `403 Forbidden` for unauthorized origins.
- **Method & Payload Hardening**: Restricts endpoint to `POST` (`405` otherwise), caps body size at 2 KB, enforces a 50-character allowlist on custom realms to block prompt injection, and hardcodes `model`, `systemInstruction`, `maxOutputTokens`, and `responseSchema` server-side.
- **Rate Limiting**: In-memory per-IP limit (10 requests/minute) returning `429 Too Many Requests` with `Retry-After`, paired with client-side debouncing and offline fallback.

## Quick Start

```bash
# 1. Clone & Install
git clone https://github.com/matin676/Hangman-Game.git
cd Hangman-Game
npm install

# 2. Configure Server Environment Variables
cp .env.example .env
```

Edit `.env` and set your server-side key (never prefix with `VITE_`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
ALLOWED_ORIGIN=http://localhost:3000
```

```bash
# 3. Start Dev Server (serves frontend + /api/gemini middleware locally)
npm run dev

# 4. Production Build (outputs to build/)
npm run build
```

> [!TIP]
> Create or rotate your Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).

## Deployment

Set the following non-public environment variables in your hosting dashboard:

- `GEMINI_API_KEY`: Your Google Gemini API key
- `ALLOWED_ORIGIN`: Your production origin (e.g. `https://hangman77.netlify.app`, comma-separated if multiple)

Supported setups included in this repository:

- **Netlify**: Configured via `netlify.toml` (`publish = "build"`, `functions = "netlify/functions"`) mapping `/api/*` to `netlify/functions/gemini.js`.
- **Vercel**: Supported via `api/gemini.js` with Output Directory set to `build`.

## Project Structure

```text
├── api/gemini.js                  # Vercel serverless entrypoint
├── netlify/functions/gemini.js    # Netlify serverless entrypoint
├── server/geminiHandler.js        # Hardened Gemini proxy handler
├── netlify.toml                   # Netlify build & /api/* redirect config
├── public/                        # Favicon SVG, manifest.webmanifest, robots.txt, sitemap.xml
├── src/
│   ├── api/randomWord.js          # Client /api/gemini caller + cooldown + offline fallback
│   ├── components/                # Gamebox, Hangmanbox, WordHint, Keyboard, Header, lazy modals
│   ├── constants/index.js         # Themes, difficulties, power-ups, categories
│   ├── context/GameContext.jsx    # Local stats & token persistence
│   ├── css/                       # Component stylesheets
│   └── hooks/                     # useTheme, useSound (Web Audio synth), useGameStats
└── vite.config.js                 # Dev /api/gemini middleware + production terser/chunk config
```

## License

MIT © Matin Imam
