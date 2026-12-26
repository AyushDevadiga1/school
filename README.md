# School — Gamified Learning Platform (Prototype)

A level-based, gamified learning platform for students. This repo is the
**frontend prototype**: working auth, a scholar profile dashboard, a realm
hub with subject portals, a playable trial quest, and a mock AI companion
("the Orb").

> Status: UI/UX prototype. Auth & data are localStorage mocks — no backend yet.

## Stack

- **React 19 + Vite** — build tooling
- **Tailwind CSS v4** — styling (design tokens in `src/index.css`)
- **React Router v7** — routing (`/login`, `/home`, `/dashboard`)
- No other runtime dependencies.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173 — you'll land on the login page.

Other scripts:

```bash
npm run build    # production build → dist/
npm run lint     # oxlint
npm run preview  # serve the production build
```

## How to use the prototype

1. **Register** (or log in) — accounts persist in `localStorage`.
2. **Home (`/home`)** — realm hub: subject portal placeholders, sealed
   "Heroes' Court" sector, ambient rune/stone backdrop.
3. **Profile (`/dashboard`)** — scholar file: level, XP bar, skill
   attunement, sigils, transmission log.
4. **Daily Trial** — click "Enter Trial" (or the Quests stat card) to play a
   2-question MCQ quest. Completing it awards **+50 XP** and attunes
   Mathematics & Science skills — watch the dashboard update.
5. **The Orb** — floating button on every page opens a scripted mock chatbot
   (option-based Q&A about portals, quests, and the Heroes' Court).
6. **Theme toggle** — `Mono / Arcane / Gilt` accent themes, persisted.

## Project structure

```
src/
├── lib/
│   ├── auth.js          # localStorage auth (signup/login/session/updateUser)
│   └── theme.js         # accent theme definitions + persistence
├── data/
│   └── trial.js         # mock quest content (questions, XP, skill keys)
├── components/
│   ├── Backdrop.jsx     # grid + scanlines + vignette ambient layer
│   ├── GlowStone.jsx    # breathing crystal shard placeholder art
│   ├── RuneField.jsx    # scattered decorative glyphs
│   ├── OrbChat.jsx      # floating AI companion (scripted mock chat)
│   ├── QuestModal.jsx   # playable MCQ quest → awards XP/skills
│   ├── ThemeToggle.jsx  # Mono/Arcane/Gilt switcher
│   └── Divider.jsx      # ornamental ── ◆ ── separator
├── pages/
│   ├── Login.jsx        # split-screen auth + lore panel
│   ├── Home.jsx         # realm hub / "socket" page
│   └── Dashboard.jsx    # scholar file / profile dashboard
└── App.jsx              # routes + auth guard + global Orb
```

## Design system

- Strict sharp edges (`border-radius: 0` globally).
- Palette: black / white / grey + **one accent color** driven by the
  `--accent` / `--accent-dim` CSS variables (`data-theme` on `<html>`).
- Utilities: `.text-accent`, `.border-accent`, `.bg-accent`,
  `.accent-gradient`, `.pressable`, `.animate-fade-up`, `.animate-float`,
  `.stone-breathe`, `.xp-shimmer` — all in `src/index.css`.
- Page transitions: slide-in on route change (`.animate-slide-in`).

## Roadmap / known mocks

- Auth is plaintext localStorage — replace with Firebase/Supabase Auth.
- Portals, Heroes' Court, badges, streaks, transmission log are placeholders.
- The Orb chat is a fixed script — later it becomes an AI agent.
- Quests will be teacher-designed per subject/level.
