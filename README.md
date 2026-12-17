# Don't Black Out

> **Status:** Early Development / Work in Progress 🚧

A browser-based, turn-based **POV sandbox simulator** with a _Telltale-inspired_ visual style and responsible-drinking theme.

Start the night at **10:00 PM** at the pre-game, decide when to head to the club, move freely between rooms, manage your stats (**Alcohol, Hype, Bladder, Energy, Cash**), build a **group of friends** who have your back, and make it to **6:00 AM** without blacking out.

---

## Features (MVP Roadmap)

- **Free-roam turn-based sandbox:** Move freely between Pre-game and Club zones; every action advances the clock.
- **Dynamic POV visuals:** Stylized comic-inspired scenes with real-time visual effects driven by your alcohol level.
- **Friends as a real mechanic:** Friends boost your Hype and step in to de-escalate conflicts when you've had too much.
- **Multiple endings & replayability:** 4 starting archetypes, random events, and 9 unlockable endings.
- **Guest mode + accounts:** Play instantly as a guest, or sign up (JWT) to track unlocked endings and leaderboard scores.
- **Global choice stats:** End-of-night summary comparing your decisions with other players.
- **Bilingual UI (ES / EN):** Built-in Spanish and English language switcher (`frontend/src/i18n/`) with localized JSONB fields in PostgreSQL.

---

## Tech Stack

- **Backend:** Node.js, Express 5, TypeScript, MikroORM 6, PostgreSQL, Zod, JWT
- **Frontend:** React 19, Vite 8, TypeScript, React Router
- **Testing & CI:** Vitest, Testing Library, Oxlint, Prettier, GitHub Actions
- **Deployment:** Render

---

## Running Locally

### 1. Environment & Database

```bash
cp .env.example .env
docker compose up -d
```

### 2. Install Dependencies

```bash
npm install
npm --prefix frontend install
```

### 3. Start Backend & Frontend

Run in two terminals:

```bash
# Terminal 1 — Backend (http://localhost:3000)
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:frontend
```

### 4. Tests & Build

```bash
npm test
npm --prefix frontend test
npm run build
npm --prefix frontend run build
```

---

## Documentation

- [Game Design Document (GDD & MVP Architecture)](./docs/GAME_DESIGN.md)
