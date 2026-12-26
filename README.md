<div align="center">

<img src="public/brand/skillweave-logo.webp" alt="SkillWeave" width="420" />

<br/>
<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=06121A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![XYFlow](https://img.shields.io/badge/XYFlow-12-FF0072?style=flat-square)](https://reactflow.dev/)
[![Static export](https://img.shields.io/badge/Static_export-out%2F-2A2B3D?style=flat-square)](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/skill-tree?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/skill-tree/stargazers)
[![GitHub last commit](https://img.shields.io/github/last-commit/AliAbdullahpgr/skill-tree?style=flat-square)](https://github.com/AliAbdullahpgr/skill-tree/commits/main)

<br/>

**A local-first skill atlas for rating real-world mastery on an interactive board**

SkillWeave maps 227 rateable skills across Engineering, Problem Solving, and Personal Skills, then shows what to learn next.

<br/>

[![Live demo](https://img.shields.io/badge/Live_demo-41D1FF?style=for-the-badge)](https://skillweave-umber.vercel.app)
&nbsp;
[![Quick start](https://img.shields.io/badge/Quick_start-2A2B3D?style=for-the-badge)](#quick-start)

<br/>

[Overview](#overview) &nbsp;•&nbsp; [Screenshots](#screenshots) &nbsp;•&nbsp; [Features](#features) &nbsp;•&nbsp; [Requirements](#requirements) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Repository Layout](#repository-layout)

</div>

---

## Overview

SkillWeave is a personal skill atlas inspired by ancient sigil trees and dark-fantasy skill boards. The board is the product: pan, zoom, search, travel between realms, and open a skill only when you want to rate it.

The graph holds 228 definitions. One of them is a structural Engineering root that stays satisfied, unrated, and hidden, so the board and every count show **227** skills. Engineering covers Frontend, Backend, Databases, System Design, AI, DSA, DevOps, Security, Testing, and Mobile. Problem Solving and Personal Skills sit beside that realm.

The first visit loads a labeled example build so progression is visible immediately. Use **Settings → Reset progress** to start your own ratings. Saves stay in the current browser and origin. Export a backup before switching devices or clearing site data.

**Live:** [https://skillweave-umber.vercel.app](https://skillweave-umber.vercel.app)

## Screenshots

| Skill map | Search |
| --- | --- |
| ![Frontend skill map on the Midnight theme](docs/screenshots/skill-map.png) | ![Search results for React](docs/screenshots/search.png) |
| **Skill detail** | **Skill library** |
| ![React skill card with proficiency stars and a roadmap guide](docs/screenshots/skill-detail.png) | ![Skill library filtered to Frontend](docs/screenshots/skill-library.png) |
| **Learning goals** | **Moonstone theme** |
| ![Goal picker with six role routes](docs/screenshots/learning-goals.png) | ![Frontend skill map on the Moonstone theme](docs/screenshots/moonstone-theme.png) |

## Features

### Board and navigation

- Continuous XYFlow canvas with pan, wheel or pinch zoom, Fit, and a whole-atlas overview
- Realm and branch travel from the floating area menu and clickable branch labels
- Search by skill or branch name, with `/` focusing the field and Escape closing overlays
- Semantic zoom that keeps branch names readable and simplifies labels at overview scale
- Midnight and Moonstone themes, keyboard-focus indicators, dialog focus trapping, and reduced-motion support

### Progression

- Five fillable proficiency stars that save immediately, with hover previews, keyboard selection, and Clear
- Recursive prerequisite checks: lowering a prerequisite reseals descendants and keeps their recorded ratings
- Locked skills name the direct blocker, the first step you can take, and an **I already know** action that raises unmet prerequisites to the minimum
- Prerequisite path tracing that highlights ancestors, lists exact deficits, and can fit the whole path
- Normal, Mastery, and Legendary nodes with locally bundled technology logos and concept glyphs

### Guidance and records

- Six role goals: Frontend, Backend, AI, DevOps, Security, and Mobile Engineer
- **Next** suggestions with a reason and a target rating; gold dots mark those skills on the board
- Skill-gap highlighting for locked skills and ratings below 3 stars
- Searchable Skills library, rating History, JSON backup export and import, and optional synthesized sound
- Offline learning guides for 178 skills, with descriptions and curated links stored in the repository

### Local-first storage

- Browser-local autosave under `skillweave-progress-v2`
- Version-1 backups and older SkillWeave / Arcana save keys migrate to the five-star scale
- Responsive layout with a readable initial zoom on phones

## Requirements

| | Local development | Production preview |
| --- | --- | --- |
| **Runtime** | Node.js 20.9 or newer | any static file server |
| **Package manager** | npm (`package-lock.json`) | none after `npm run build` |
| **Browser** | a current desktop or mobile browser | a current desktop or mobile browser |
| **Accounts and services** | none | none |
| **Also needed** | Git, if you clone the repository | the generated `out/` directory |

## Quick Start

```sh
git clone https://github.com/AliAbdullahpgr/skill-tree.git
cd skill-tree
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production static export:

```sh
npm run build
python3 -m http.server 3091 --directory out
```

On Windows, use `python` in place of `python3`. Then open [http://127.0.0.1:3091](http://127.0.0.1:3091). `next start` is unavailable because `next.config.ts` sets `output: 'export'`.

### Verify

```sh
npm run typecheck
npm test
npm run build
```

Browser checks run against the static preview. In another terminal:

```sh
npx playwright install chromium
node scripts/browser-check.mjs
node scripts/stars-check.mjs
node scripts/priorities-check.mjs
node scripts/ux-audit-check.mjs
```

`TEST_URL` overrides the test origin. `CHROMIUM_PATH` optionally supplies a browser executable.

## Configuration

Edit `src/lib/skills.json` to add or rearrange skills:

```json
{
  "id": "example",
  "name": "Example skill",
  "region": "Engineering",
  "branch": "Frontend",
  "x": 100,
  "y": 200,
  "icon": "react",
  "kind": "normal",
  "prerequisites": [{ "id": "javascript", "level": 4 }],
  "initialLevel": 0,
  "description": "What this skill represents."
}
```

Source skill and goal definitions keep their historical ten-level numbers. The app converts them into five-star bands at the data boundary, so a source requirement of 4 becomes two stars.

Identifiers must be unique, prerequisite references must exist, and the prerequisite graph must remain acyclic. Every skill names an icon file in `public/icons/`: a technology logo, or a `lucide-<name>` concept glyph. Regions and their labels live in `src/components/SkillAtlas.tsx`. Theme variables live in `src/app/globals.css`. Role targets live in `src/lib/goals.ts`. Practice tasks live in `src/lib/milestone-tasks.json`.

### Roadmap guides (offline)

Skill details can show a short topic description and curated learning links generated from a local `developer-roadmap` clone. The clone lives in `roadmap-sh/` and is gitignored. The running app reads the generated JSON already committed in `src/lib/`.

```sh
git clone --depth 1 https://github.com/kamranahmedse/developer-roadmap.git roadmap-sh
npm run roadmap:index
```

The generator reads `roadmap-sh/roadmaps/*/content/*.md` and writes `src/lib/roadmap-content.json` plus `src/lib/roadmap-coverage.json`. It matches skills to topics by normalized name, with overrides in `scripts/roadmap-aliases.json`. `.artifacts/roadmap-gaps.json` reports unmatched skills and per-branch coverage.

roadmap.sh limits its content to personal use. Keep regenerated guides local unless you have permission to republish them; the UI links back to roadmap.sh for attribution.

## Repository Layout

```text
skill-tree/
├── design/                 # Source artwork and the original logo render
├── docs/screenshots/       # README screenshots captured from the running app
├── public/
│   ├── brand/              # Header logo and app icon
│   ├── fonts/              # Self-hosted Marcellus and Manrope
│   └── icons/              # Technology logos and concept glyphs
├── scripts/                # Browser checks and the roadmap index generator
├── src/
│   ├── app/                # App Router pages, 404, and global CSS
│   ├── components/         # Board, inspector, library, goals, and dialogs
│   └── lib/                # Graph data, progression rules, goals, and tests
├── ARTWORK.md              # Artwork notes
├── BRAND.md                # Logo notes
├── UX-AUDIT.md             # First-user audit checklist
├── next.config.ts          # Static export configuration
├── package.json
└── README.md
```

## Core Components

- `src/components/SkillAtlas.tsx` — board, camera, search, progression editor, and application shell
- `src/components/Inspector.tsx` — skill card, star rating, prerequisites, and learning guide
- `src/components/LibraryOverlay.tsx` — Skills library and rating History
- `src/components/GoalControl.tsx` — role goals and next-skill suggestions
- `src/lib/skills.json` — configurable graph and demonstration levels
- `src/lib/progression.ts` — unlock rules, save validation, and the hidden Engineering root
- `src/lib/goals.ts` — role targets and prerequisite closure
- `src/lib/recommendations.ts` — deterministic next-skill ranking
- `src/lib/dependencies.ts` — prerequisite paths and lock reasons
- `src/lib/progress-save.ts` — backup parsing and legacy-save migration
- `scripts/browser-check.mjs` — production smoke test for ratings, persistence, themes, and navigation
- `.openai/hosting.json` — static hosting output directory (`out/`)

### Skill counts

| Branch | Skills |
| --- | ---: |
| Frontend | 28 |
| Backend | 26 |
| Databases | 24 |
| System Design | 24 |
| AI | 24 |
| DSA | 24 |
| DevOps | 18 |
| Security | 15 |
| Testing | 15 |
| Mobile | 15 |
| Problem Solving | 7 |
| Personal Skills | 7 |

### Proficiency stars

- ★ — Learning the basics
- ★★ — Can complete simple tasks
- ★★★ — Can work independently
- ★★★★ — Can handle complex work
- ★★★★★ — Can teach and guide others

An empty rating means the skill is unrated. Legacy ten-level values convert as 0 → 0; 1–2 → 1 star; 3–4 → 2; 5–6 → 3; 7–8 → 4; 9–10 → 5.

## Artwork and attribution

Technology logos come from Devicon and Simple Icons. Concept glyphs come from Lucide. Sources and licenses are in [`public/icons/NOTICE.md`](public/icons/NOTICE.md) and [`public/icons/LICENSE`](public/icons/LICENSE). Trademarks belong to their respective owners. Marcellus and Manrope are self-hosted; font licenses are in `public/fonts/`. Source artwork and the original logo render live in `design/` and are documented in [`ARTWORK.md`](ARTWORK.md) and [`BRAND.md`](BRAND.md).

## Contributing

Contributions are welcome.

You can help by:

- reporting bugs with screenshots and reproduction steps
- proposing skill-graph, progression, or board-interaction improvements
- tightening tests around saves, goals, and prerequisite paths
- improving documentation

If you are making a larger change, open an issue first so the direction stays aligned with the project. Keep pull requests focused, and run `npm run typecheck`, `npm test`, and `npm run build` before submitting.

## License

This repository does not currently include a project `LICENSE` file. Bundled icon and font licenses remain in `public/icons/` and `public/fonts/`.

## Project Stats

![GitHub repo size](https://img.shields.io/github/repo-size/AliAbdullahpgr/skill-tree?style=flat-square)
![GitHub last commit](https://img.shields.io/github/last-commit/AliAbdullahpgr/skill-tree?style=flat-square)
![GitHub issues](https://img.shields.io/github/issues/AliAbdullahpgr/skill-tree?style=flat-square)
![GitHub pull requests](https://img.shields.io/github/issues-pr/AliAbdullahpgr/skill-tree?style=flat-square)

---

<div align="center">

**Maintained by [AliAbdullahpgr](https://github.com/AliAbdullahpgr)**

</div>
