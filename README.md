# School — Gamified Learning Platform (Prototype)

A level-based, gamified learning platform for students. This repo is the
**frontend prototype**: working auth, a scholar profile dashboard, a realm
hub with subject portals, a playable graded trial quest, a skill radar, and
a mock AI companion ("the Orb").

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
2. **Login** — split screen: auth form + lore panel with rotating Orb
   whispers, floating HUD chips, compass sigil, cursor-tracking glow.
3. **Home (`/home`)** — realm hub: HUD vitals bar (level/XP/grade), subject
   portal grid, an SVG **Journey Path** (you → First Trial → portals →
   Heroes' Court), incident log of upcoming quests, sealed Heroes' Court.
   Mouse parallax drifts the glow stones.
4. **Profile (`/dashboard`)** — scholar file: stats strip, identity card
   with XP bar + attunement ring, **skill radar constellation** (SVG),
   sigils, transmission log, eased mouse spotlight.
5. **Daily Trial** — playable from Home (journey node / portal modal) or
   Dashboard. 2 MCQ questions with **lock-in answer checking** — correct
   answers highlight, wrong picks strike through, score shown at the end.
   Completing awards **+50 XP** and attunes skills; **levels actually
   increase** at 500 XP per level.
6. **The Orb** — floating on every page; scripted mock chatbot with
   typing indicator, option-based Q&A, personalized greeting (name + level).
7. **Theme toggle** — `Mono / Arcane / Gilt` accent themes, persisted.

## Project structure

```
src/
├── lib/
│   ├── auth.js          # localStorage auth (signup/login/session/updateUser)
│   ├── theme.js         # accent theme definitions + persistence
│   └── game.js          # XP curve + level-up math (applyXp)
├── data/
│   └── trial.js         # mock quest content (questions, XP, skill keys)
├── components/
│   ├── Backdrop.jsx     # grid + scanlines + vignette ambient layer
│   ├── GlowStone.jsx    # breathing crystal shard placeholder art
│   ├── RuneField.jsx    # scattered decorative glyphs
│   ├── OrbChat.jsx      # floating AI companion (scripted mock chat)
│   ├── QuestModal.jsx   # playable MCQ quest → XP/skills/level-ups
│   ├── ThemeToggle.jsx  # Mono/Arcane/Gilt switcher
│   └── Divider.jsx      # ornamental ── ◆ ── separator
├── pages/
│   ├── Login.jsx        # split-screen auth + lore panel
│   ├── Home.jsx         # realm hub / journey path / portals
│   └── Dashboard.jsx    # scholar file + skill radar
└── App.jsx              # routes + auth guard + global Orb
```

## Design system

- Strict sharp edges (`border-radius: 0` globally).
- Palette: black / white / grey + **one accent color** driven by the
  `--accent` / `--accent-dim` CSS variables (`data-theme` on `<html>`).
- **Derived shades** via `color-mix`: `--accent-hi`, `--accent-lo`,
  `--accent-tint`, `--accent-tint-2` — every theme gets automatic
  highlights/shadows/tints.
- Utilities: `.text-accent*`, `.border-accent*`, `.bg-accent*`,
  `.accent-gradient`, `.pressable`, `.stacked` (offset shade plate),
  `.parallax`, `.animate-fade-up`, `.animate-float`, `.stone-breathe`,
  `.xp-shimmer`, `.radar-dot` — all in `src/index.css`.
- Mouse effects: eased spotlight (dashboard), cursor glow (login),
  depth parallax (home) — all CSS-var driven, no re-render spam.
- Page transitions: slide-in on route change (`.animate-slide-in`).

## Roadmap / known mocks

- Auth is plaintext localStorage — replace with Firebase/Supabase Auth.
- Portals beyond the trial, Heroes' Court, badges, streaks, transmission
  log are placeholders.
- The Orb chat is a fixed script — later it becomes an AI agent.
- Quests will be teacher-designed per subject/level.
