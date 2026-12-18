# Don't Black Out

> **Status:** Playable MVP (Work in Progress) 🚧

A browser-based **first-person 3D sandbox** (free WASD movement, mouse look, on-screen objectives) with a cel-shaded visual style and a responsible-drinking theme.

Wake up in **your bedroom at 10:00 PM**, plan the night with your friends over the phone, buy your ticket, grab your ID, decide when to head to the club, move freely between 9 3D rooms, manage your stats (**Alcohol, Hype, Bladder, Energy, Cash**), build a **group of friends** who have your back, and make it to **6:00 AM** without blacking out.

---

## Features

- **Free-roam turn-based sandbox:** Move freely between Pre-game and Club zones; every action advances the clock.
- **3D POV cel-shaded scenes:** Real-time **React Three Fiber / Three.js** rooms with comic ink outlines, animated lighting (disco ball, equalizer bars, TV glow), mouse-driven POV look-around, and alcohol-driven camera sway, tilt, FOV shift, blur, and saturation effects.
- **Bedroom start & phone:** Spawn in bed in your bedroom, open the in-game phone (`P`) to choose whether to **host a pre-game with friends** or **head straight to the club** (with friends or solo) — you cannot leave your bedroom until you organize the night.
- **Named NPCs, collisions & topic conversations:** Every person in the game has solid body collision, a 3D floating nameplate with a live **Affinity (Agrado)** bar (`0–100%`), and individual conversations across topics (*Football, University, High School, Music, Good Vibes, or Disrespectful Remarks*). Hit `80%+` affinity to add them as a friend; make rude comments and risk starting a fight!
- **Walkable 3D Combi & Club Entrance street:** Board a playable 3D party van (`combi`) where you start seated, stand up into the aisle, mix/grab drinks from the cooler, and **share sips of your cup (`R`)** with passengers (boosting affinity while lowering your own alcohol intake). Step out onto the nighttime street (`club_entrance`), walk through the queue barriers, and face **Bouncers Marcos & Rolo** checking your **ID + QR ticket**.
- **Realistic drinks:** Water, beer, wine, fernet, vodka and energy drinks with per-drink strength, custom mixing (e.g. fernet 30% / cola 70%) and a 3D glass in hand you sip with left click — drinking fast hits harder.
- **Living club:** A huge dance floor with a curved RGB LED tunnel, stepped DJ stage, a big crowd and named NPCs you can click to talk to.
- **Friends as a real mechanic:** Friends appear inside the 3D scenes, boost your Hype (`+5%` each, up to `+50%`), and step in to de-escalate conflicts when you've had too much.
- **Multiple endings & replayability:** 4 starting archetypes, random events, and 11 unlockable endings.
- **Guest mode + accounts:** Play instantly as a guest (with hashed `X-Guest-Token`), or sign up with JWT authentication to track unlocked endings and leaderboard scores.
- **Global choice stats:** End-of-night summary comparing your decisions against other players.
- **Bilingual UI (ES / EN):** Built-in Spanish and English language switcher (`frontend/src/i18n/`) with localized JSONB fields in PostgreSQL.

---

## Tech Stack

### Frontend & 3D Graphics

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React** | 19 | Component-based UI and state management |
| **TypeScript** | 5.9 | Static typing across UI, handlers, services, and 3D scenes |
| **Vite** | 8 | Fast dev server, HMR, and production bundler |
| **React Router** | 7 | Client-side routing (`/`, `/play`, `/play/:id`, `/auth`, `/endings`, `/leaderboard`) |
| **Three.js** | 0.187 | WebGL 3D engine (cel-shading toon materials, `EdgesGeometry` comic outlines, lighting, fog) |
| **React Three Fiber** | 9 | Declarative React renderer for Three.js (isolated inside `SceneView`) |
| **Zod** | 4 | Client-side form validation |
| **Custom CSS** | — | Dark/neon comic styling, halftone overlay, and alcohol filter transitions |

### Backend & Database

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | 24 | JavaScript runtime |
| **Express** | 5 | HTTP API server, routing, CORS, and middleware |
| **TypeScript** | 5.9 | Static typing across entities, schemas, controllers, and services |
| **MikroORM** | 6.6 | ORM, entity mapping, schema updates, and transactional `PESSIMISTIC_WRITE` locks |
| **PostgreSQL** | 17 | Relational database with `JSONB` columns for bilingual (`es`/`en`) game content |
| **pg** | 8 | PostgreSQL driver for Node.js |
| **Zod** | 4 | Strict (`.strict()`) request payload validation in controllers |
| **dotenv** | 17 | Environment variable loading |

### Security & Auth

- **Password hashing:** Node.js `crypto.scrypt` with 16-byte random salt and `timingSafeEqual`
- **JWT (`jsonwebtoken` 9):** HS256 tokens with HMAC-SHA256 password-version (`pwv`) fingerprint
- **Cookies:** `HttpOnly`, `SameSite=Lax`, `Secure` (in production) session cookie (`dbo_session`)
- **Guest runs:** SHA-256 hashed `X-Guest-Token` with constant-time verification and strict anti-IDOR ownership checks
- **Hardening:** In-memory token revocation list, IP rate limiting, `64kb` JSON body limit, `X-Powered-By` disabled, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- **Server-authoritative engine:** All stat calculations, event triggers, and ending evaluations run strictly on the backend

### Testing, Quality & Infrastructure

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Vitest** | 4 | Unit tests (backend rules/security and frontend components) |
| **Testing Library** | 16 | React component tests with `jsdom` and `jest-dom` |
| **Oxlint** | 1.71 | Fast frontend linter |
| **Prettier** | 3.10 | Code formatting |
| **Docker Compose** | — | Local PostgreSQL 17 container (mapped to host port `5433:5432`) |
| **GitHub Actions** | — | Continuous integration workflow (`.github/workflows/ci.yml`) |
| **nodemon / ts-node** | — | Hot-reload TypeScript backend development |
| **Render** | — | Planned deployment target |

---

## Repository Structure

```text
dont-black-out/
├── backend/    # Node.js + Express + TypeScript + MikroORM + PostgreSQL
│   └── src/    # entities, schemas, routes, controllers, services, security, scripts, tests
├── frontend/   # React + Vite + TypeScript + React Three Fiber (Three.js)
│   └── src/    # pages, handlers, services, context, i18n, components (incl. game/scene/)
├── e2e/        # End-to-end tests (planned: Playwright)
└── docs/       # Game design documentation
```

**Request flow across the whole app:**

```text
Page -> Handler -> Service (frontend) -> api.ts -> app.ts -> routes -> controller (Zod) -> service (backend) -> PostgreSQL
```

---

## Running Locally

### 1. Environment & Database

```bash
cp backend/.env.example backend/.env
docker compose up -d
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Create Schema & Seed Data

```bash
npm run schema:update
npm run seed
```

### 4. Start Backend & Frontend

Run in two terminals:

```bash
# Terminal 1 — Backend (http://localhost:3000)
npm run dev:backend

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:frontend
```

### 5. Tests & Build

```bash
npm test
npm run lint:frontend
npm run build
```

---

## Documentation

- [Game Design Document (GDD & MVP Architecture)](./docs/GAME_DESIGN.md)
