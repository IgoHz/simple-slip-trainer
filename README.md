# 🥊 Simple Slip Trainer

A small, fun side project — a web-based boxing trainer designed to help you practice **slip movements**, one of the most essential defensive skills in boxing.

> Built for learning, experimenting, and enjoying the craft of both boxing and frontend development.

---

## 🧠 What is a Slip?

A **slip** is a defensive technique where a boxer subtly rotates the head and upper body off the center line to avoid an incoming punch — while staying in position to counter.

This trainer throws visual punch cues across an **8-sector grid** (head & body, straights & hooks) to help build:

- **Muscle memory** — drill clean defensive reactions until they feel automatic
- **Reaction timing** — follow incoming cues as the cadence speeds up
- **Movement rhythm** — breathe between combinations with customizable recovery delays

---

## ✨ Features

- 🥊 **Three Training Modes**
  - **Singles (`randomSingles`):** Randomized directional punches across all 8 sectors — smart enough not to hit the same sector more than twice in a row.
  - **Combos (`combinations`):** Predefined and custom boxing combinations with explicit head/body targeting (falls back to singles if no valid combos exist).
  - **Mixed (`mixed`):** Keeps you guessing by alternating between single punches and full combinations (50% combo chance by default via `DEFAULT_MIXED_COMBINATION_PROBABILITY`).

- 📝 **Combination Manager & Local Persistence**
  - Slide open the **Punch Combinations** drawer from the header menu to create, view, edit, delete, and reset combos back to the 11 built-in presets.
  - Full punch sequence editor supporting head (**High**) and body (**Low**) straight punches and hooks, complete with a level toggle, custom pixel-art dropdown, reordering (`↑`, `↓`), and delete (`🗑`) controls.
  - Seamless `localStorage` persistence with defensive validation on load — edits immediately affect live trainer playback.

- 📦 **JSON Import & Export**
  - Back up or share your combos with versioned JSON files (`boxing-combos-YYYY-MM-DD.json`).
  - Built-in schema validation, preview modal, ID/name conflict detection, and your choice of **Merge** or **Replace All** when importing.

- ⏱ **Stopwatch & Freeze-on-Pause**
  - Track your rounds in real time with play/pause and stop/reset controls.
  - Hitting pause freezes the incoming fist right in mid-air (`animationPlayState: 'paused'`) and remembers the exact remaining time so you can resume without missing a beat.

- 📊 **Rate Counter & Scaled Tempo**
  - Dial in your cadence (minimum `60`, step `5`) — controls lock while a round is active so you can stay focused.
  - Tempo scales dynamically via `max(50, round((60 / rate) * 2000))` ms for both playback and adaptive recovery math.

- ⏳ **Per-Mode Inter-Sequence Delay**
  - Fine-tune the breather between singles or combos independently for **Singles**, **Combos**, and **Mixed** modes from the header popover.
  - Switch between **Adaptive** mode (multiplier `0.25`–`3`, step `0.25`, scaled to your tempo) and **Fixed** mode (`100`–`10000` ms, step `100` ms).

- 🎯 **Visual Sectors**
  - Crisp pixel-art fist animations across all 8 upper/lower straight and hook positions so you can read incoming angles at a glance.

- 🌗 **Dark & Light Themes + Responsive Controls**
  - Toggle between dark (default) and light themes with `localStorage` persistence and an anti-flash inline script on initial load.
  - Container-query controls bar (`@container controls`) that expands neatly on mobile, adapts to coarse pointers and compact landscape screens, and goes full single-row on wide displays.

- 🔍 **Development Logging**
  - Real-time console logger in development mode printing every scheduled single punch and combo sequence as it fires.

---

## 🚀 Tech Stack

### Core Runtime Dependencies

| Package               | Version   | Role                                                                |
| --------------------- | --------- | ------------------------------------------------------------------- |
| `next`                | `16.1.6`  | App Router framework (`next/font/google`, `next/image`)             |
| `react` / `react-dom` | `19.2.3`  | UI library                                                          |
| `zustand`             | `^5.0.12` | Lightweight state management with `devtools` & `persist` middleware |
| `clsx`                | `^2.1.1`  | Clean, grouped, conditional class names                             |

### Styling, Testing & Developer Tooling

| Tool / Package                         | Version   | Role                                                             |
| -------------------------------------- | --------- | ---------------------------------------------------------------- |
| `typescript`                           | `^5`      | Strict static typing (`@/*` → `./src/*`)                         |
| `tailwindcss` / `@tailwindcss/postcss` | `^4.1.17` | Utility-first styling powered by semantic design tokens          |
| `bun`                                  | `1.4.4`   | Fast package manager & script runner (`bun.lock`)                |
| `vitest` / `@vitest/coverage-v8`       | `^5.1.0`  | Unit & component testing with V8 coverage                        |
| `vite`                                 | `^8.3.6`  | Bundler/runner powering Vitest                                   |
| `jsdom`                                | `^31.0.0` | Browser-like test environment                                    |
| `@testing-library/react`               | `^16.3.2` | Component rendering & queries                                    |
| `@testing-library/jest-dom`            | `^6.9.1`  | Expressive DOM matchers                                          |
| `@testing-library/user-event`          | `^14.6.1` | Realistic user interaction simulation                            |
| `oxlint`                               | `^1.92.0` | Fast linting (`import`, `jsx-a11y`, `nextjs`, `react`, `vitest`) |
| `oxfmt`                                | `^0.77.0` | Fast, zero-fuss code formatting                                  |
| `husky`                                | `^9.1.7`  | Git hooks (`pre-commit` runs the full `validate` gate)           |

No backend server, database, API layer, or login needed — everything runs right in your browser.

---

## 🏗️ Architecture Overview

The app blends **Feature-Sliced Design (FSD)** for clean module boundaries with **MVVM ViewModel hooks** (`use-*-view-model.ts`) so UI components stay lean, readable, and easy to test.

### FSD Layers & Dependency Direction

Imports only ever flow downward — keeping dependencies predictable and decoupled:

```mermaid
flowchart TD
  App["src/app (RootLayout, metadata, route entry)"]
  Pages["src/pages/trainer (TrainerPage composition)"]
  Widgets["src/widgets (controls, sectors)"]
  Features["src/features (adjust-rate, configure-delay, manage-combinations, manage-stopwatch, select-mode)"]
  Entities["src/entities (combination, sector, session)"]
  Shared["src/shared (ui primitives, lib hooks/utils, theme)"]
  Styles["src/styles (global.css, tokens.css, themes/)"]

  App --> Pages
  App --> Styles
  App --> Shared
  Pages --> Widgets
  Pages --> Shared
  Widgets --> Features
  Widgets --> Entities
  Widgets --> Shared
  Features --> Entities
  Features --> Shared
  Entities --> Shared
```

- **Public barrels everywhere:** Every slice exposes its API through `index.ts`. In `src/shared/`, `index.server.ts` separates Server Component-safe exports (`Copyright`, theme constants/helpers, time/assert utils) from client-only exports (`Select`, `ThemeProvider`, `useStoreAsync`, etc.).
- **MVVM separation:** ViewModel hooks under `model/use-*-view-model.ts` own store selectors, derived state, validation, and callbacks (`useSectorsViewModel`, `useStopwatchViewModel`, `useRateCounterViewModel`, `useSequenceDelayViewModel`, `useModeSelectorViewModel`, plus the five combination manager view-model hooks).
- **Hydration safety:** Persisted Zustand values flow through `useStoreAsync` (`src/shared/lib/hooks/use-store.ts`) to keep SSR and client renders in sync, paired with `suppressHydrationWarning` and a pre-hydration theme script in `src/app/layout.tsx`.

### How a Punch Gets Thrown (Playback Flow)

```mermaid
flowchart LR
  Controls["Controls Widget (mode, rate, delay, stopwatch, combos)"]
  SessionStore["useSessionStore (localStorage: controls)"]
  ComboStore["useCombinationStore (localStorage: combinations)"]
  SectorsVM["useSectorsViewModel"]
  Engine["usePlaybackEngine (setTimeout state machine)"]
  Selector["selectSequence (SectorManager / combo picker)"]
  Logger["logSequenceDev (development only)"]
  SectorsUI["Sectors & Sector UI (CSS keyframe animations)"]

  Controls --> SessionStore
  Controls --> ComboStore
  SessionStore --> SectorsVM
  ComboStore --> SectorsVM
  SectorsVM --> Engine
  Engine --> Selector
  Engine --> Logger
  SectorsVM --> SectorsUI
```

- **Session store** (`src/entities/session/model/store.ts`): Persists `rate`, `mode`, and `sequenceDelays`, while keeping `isPlaying` and `resetCount` ephemeral. Also exports `useControlsStore` as a backward-compatibility alias.
- **Combination store** (`src/entities/combination/model/store.ts`): Starts from the 11 `PRESET_COMBINATIONS` and filters out invalid persisted entries via `createCombinationStorage()`.
- **Playback engine** (`src/widgets/sectors/lib/use-playback-engine.ts`): Uses `useEffectEvent` and `setTimeout` refs to step through punches, apply inter-sequence delays, pause cleanly with remaining time intact, and reset instantly when `resetCount` or `mode` changes.

### 🎨 Styling & Design Tokens

Tailwind CSS v4 utilities are the default for layout, spacing, typography, colors, responsive rules, and states. All tokens live in `src/styles/`:

- `src/styles/global.css` — sets Tailwind layer order (`theme, base, utilities`), imports tokens and themes, registers `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *))`, and maps CSS variables via `@theme inline`.
- `src/styles/tokens.css` — shared neutral/status palette, spacing (`--spacing-1`..`--spacing-4`), typography (`--font-silkscreen`), control sizes (`--size-control-*`), borders, shadows, and z-index layers.
- `src/styles/themes/dark.css` (default on `:root`) and `src/styles/themes/light.css` — semantic colors (`--color-background`, `--color-surface`, `--color-surface-secondary`, `--color-playfield`, `--color-header`, `--color-footer`, `--color-text-primary`, `--color-text-secondary`, `--color-border`, `--color-border-strong`, `--color-accent`, `--color-control-*`, `--color-danger`, `--color-overlay`).

Use `clsx` to keep long or conditional class lists crisp and scannable:

```tsx
className={clsx(
  'flex items-center gap-2',
  'text-text-primary bg-surface',
  isActive && 'border-border-strong'
)}
```

Keep CSS Modules (`*.module.css`) for styles that shine as scoped CSS — such as punch animation keyframes (`sector.module.css`), container-query header layout (`controls.module.css`), delay popover (`sequence-delay-control.module.css`), button interactions (`button.module.css`), and slider styling (`slider.module.css`).

---

## 📁 Project Structure

```text
.
├── .github/workflows/ci.yml      # GitHub Actions CI running `bun run validate`
├── .husky/pre-commit             # Pre-commit hook running `bun run validate`
├── public/
│   └── fist.svg                  # Pixel-art fist graphic rendered in each sector
├── src/
│   ├── app/                      # Next.js App Router entry (layout.tsx, page.tsx, icons, OG image)
│   ├── pages/
│   │   └── trainer/              # TrainerPage composing ThemeProvider, Controls, Sectors, Copyright
│   ├── widgets/
│   │   ├── controls/             # Responsive header bar, expand toggle, theme toggle
│   │   └── sectors/              # 8-sector board, playback engine, dev logger, ViewModel
│   ├── features/
│   │   ├── adjust-rate/          # Cadence counter input & step buttons
│   │   ├── configure-delay/      # Per-mode inter-sequence delay popover (adaptive/fixed)
│   │   ├── manage-combinations/  # Drawer, editor, list, JSON import/export, preview & modals
│   │   ├── manage-stopwatch/     # Session timer, play/pause, stop/reset
│   │   └── select-mode/          # Singles / Combos / Mixed mode selector
│   ├── entities/
│   │   ├── combination/          # Presets, limits, schema validation, import/export, store
│   │   ├── sector/               # SectorPosition/PunchType enums, SectorManager, Sector & FistImage
│   │   └── session/              # TrainingMode, rate & delay configs/math, session store
│   ├── shared/
│   │   ├── lib/                  # Hooks (useInterval, useStoreAsync, useEscapeKey, usePopover), theme, utils
│   │   └── ui/                   # Reusable pixel-styled primitives (Button, Input, Select, Slider, Icon, etc.)
│   └── styles/
│       ├── global.css            # Tailwind v4 entry, @theme inline token mappings, base rules
│       ├── tokens.css            # Primitive palette, spacing, sizing, typography, z-index tokens
│       └── themes/               # dark.css and light.css semantic token overrides
├── test/                         # Vitest test suites mirroring src/ (46 test files)
├── LICENSE.md                    # Usage, attribution, and restriction terms
├── next.config.ts                # Next.js configuration (currently empty defaults)
├── package.json                  # Scripts, dependencies, engines, packageManager
├── postcss.config.mjs            # PostCSS plugin config (@tailwindcss/postcss)
├── tsconfig.json                 # TypeScript strict configuration and @/* path alias
├── vitest.config.mts             # Vitest + jsdom + V8 coverage config
├── vitest.setup.ts               # Loads @testing-library/jest-dom/vitest
├── .oxlintrc.json                # Oxlint plugins, overrides, and rule settings
└── .oxfmtrc.json                 # Oxfmt formatting rules
```

---

## 📋 Prerequisites

- **Node.js:** `>= 22.12.0` (`package.json` `engines.node`; CI uses Node.js `22`)
- **Bun:** `1.4.4` (`package.json` `packageManager`; CI pins `bun-version: 1.4.4`)
- **Internet during install/build:** Needed to fetch packages from the lockfile and allow `next/font/google` to grab the `Silkscreen` pixel font if not cached.
- **No external services, databases, or API keys** required.

---

## 🛠 Getting Started

```bash
# Clone the repo
git clone https://github.com/IgoHz/simple-slip-trainer.git
cd simple-slip-trainer

# Install exact dependencies from bun.lock
bun install --frozen-lockfile

# Start the development server
bun run dev
```

Then open: `http://localhost:3000`

> Installing dependencies also runs `prepare` (`husky`), which enables the pre-commit quality gate automatically inside Git repositories.

---

## ⚙️ Environment Variables & Configuration

### Environment Variables

No `.env` file or custom app environment variables are needed. The only variable checked in `src/` is Next.js's built-in `NODE_ENV`:

| Variable   | Required                      | Default                                                                | Description                                                                                            |
| ---------- | ----------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `NODE_ENV` | No (managed by Next.js / Bun) | `development` in `next dev`, `production` in `next build`/`next start` | Checked in `src/widgets/sectors/lib/logger.ts` to print live punch/combo logs only during development. |

`.gitignore` already ignores `.env*` files if you ever add local overrides.

### Browser Storage Keys (`localStorage`)

Your trainer setup stays right in your browser:

| Key                         | Source                                    | Persisted Shape / Values                                                                |
| --------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------- |
| `controls`                  | `src/entities/session/model/store.ts`     | Zustand state: `{ rate, mode, sequenceDelays }` (normalized on merge)                   |
| `combinations`              | `src/entities/combination/model/store.ts` | Zustand state (`version: 1`): `{ combinations }` (invalid entries filtered out on load) |
| `simple-slip-trainer-theme` | `src/shared/lib/theme.ts`                 | `'dark'` or `'light'`                                                                   |

### Combination Export/Import Format & Limits

Defined in `src/entities/combination/config/export.ts`, `src/entities/combination/config/limits.ts`, and `src/entities/combination/lib/combination-io.ts`:

```json
{
  "format": "boxing-slip-trainer-combos",
  "version": 1,
  "exportedAt": "2026-01-01T00:00:00.000Z",
  "combinations": [
    {
      "id": "jab-cross",
      "name": "Jab–Cross (1–2)",
      "punches": ["upperLeftStraight", "upperRightStraight"],
      "description": "Upper Left Straight → Upper Right Straight"
    }
  ]
}
```

Valid punch identifiers are values of `SectorPosition` (`leftUpper`, `leftLower`, `rightUpper`, `rightLower`, `upperLeftStraight`, `upperRightStraight`, `lowerLeftStraight`, `lowerRightStraight`) or `PunchType` (`leftHook`, `rightHook`, `leftStraight`, `rightStraight`). Optional `intervalMs` must be a finite number between `1` and `60000`.

| Limit Constant                  | Value                  |
| ------------------------------- | ---------------------- |
| `MAX_ID_LENGTH`                 | `100` chars            |
| `MAX_NAME_LENGTH`               | `100` chars            |
| `MAX_DESCRIPTION_LENGTH`        | `200` chars            |
| `MAX_PUNCHES_LENGTH`            | `50` punches           |
| `MAX_INTERVAL_MS`               | `60000` ms             |
| `MAX_IMPORT_FILE_SIZE_BYTES`    | `1048576` bytes (1 MB) |
| `MAX_IMPORT_COMBINATIONS_COUNT` | `200` entries          |

---

## 💻 Development Workflow

```bash
bun run dev
```

- **Live punch logging:** Pop open DevTools Console during `bun run dev` to watch `logSequenceDev` announce every single punch and combination in real time.
- **Play with responsive layouts:** The header uses CSS container queries (`@container controls` in `src/widgets/controls/ui/controls.module.css`) — compact expandable mode below `42rem`, wrapped multi-row from `42rem`, and full single-row inline at `>= 76rem`. The stopwatch label hides visually below `27rem`, and `SST` expands into `Simple Slip Trainer` at `>= 34rem`.
- **Fresh start on local state:** Clear `controls`, `combinations`, and `simple-slip-trainer-theme` in DevTools → Application → Local Storage (or tap **Defaults** inside the Punch Combinations drawer to restore just the combos).
- **Pre-commit safety net:** Because `.husky/pre-commit` runs `bun run validate`, running `bun run format && bun run lint:fix` before committing saves a round-trip.

---

## 📜 Available Scripts

Everything available in `package.json`:

| Command                 | Underlying Command                                                                            | What It Does                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `bun run dev`           | `next dev`                                                                                    | Start dev server on `http://localhost:3000` with HMR and dev console logs. |
| `bun run build`         | `next build`                                                                                  | Create the production Next.js build in `.next/`.                           |
| `bun run start`         | `next start`                                                                                  | Serve the production build from `.next/`.                                  |
| `bun run lint`          | `oxlint .`                                                                                    | Run static analysis across source and test files.                          |
| `bun run lint:fix`      | `oxlint . --fix`                                                                              | Auto-fix lint issues supported by Oxlint.                                  |
| `bun run type-check`    | `tsc --noEmit`                                                                                | Run strict TypeScript type checks without emitting files.                  |
| `bun run format`        | `oxfmt .`                                                                                     | Format files according to `.oxfmtrc.json`.                                 |
| `bun run format-check`  | `oxfmt --check .`                                                                             | Verify formatting without modifying files (used in `validate` & CI).       |
| `bun run test`          | `vitest run --coverage`                                                                       | Run all tests once with V8 coverage reporting.                             |
| `bun run test:watch`    | `vitest`                                                                                      | Run Vitest in interactive watch mode.                                      |
| `bun run test:coverage` | `bun run test`                                                                                | Alias for `bun run test` (includes coverage).                              |
| `bun run validate`      | `bun run build && bun run lint && bun run type-check && bun run format-check && bun run test` | Full CI & pre-commit quality gate.                                         |
| `bun run prepare`       | `husky`                                                                                       | Installs Git hooks automatically on `bun install`.                         |

---

## 🧪 Testing & Quality Assurance

```bash
# Run the full test suite with V8 coverage
bun run test

# Interactive watch mode while hacking
bun run test:watch

# Run a single test file
bunx vitest run test/entities/combination/combination-io.test.ts

# Run the exact same gate as pre-commit and CI
bun run validate
```

- **Test setup:** Vitest (`^5.1.0`) with `globals: true`, `jsdom`, React Testing Library, `@testing-library/jest-dom/vitest`, and `@testing-library/user-event`.
- **Coverage:** V8 provider tracking `src/**/*.{ts,tsx}` (excluding `*.d.ts`) and writing `text`, `lcov`, `clover`, and `json` reports to `./coverage/` (gitignored).
- **Suite layout:** 46 unit and component test files under `test/`, mirroring `src/` (`entities`, `features`, `pages`, `shared`, `widgets`). No E2E suite is configured.
- **Linters & formatter:**
  - **Oxlint** (`.oxlintrc.json`): Enables `import`, `jsx-a11y`, `nextjs`, `react`, and `vitest` plugins targeting React `19.2.3`. Disables `jsx-a11y/prefer-tag-over-role`, `react/purity`, `react/set-state-in-effect`, and `vitest/require-mock-type-parameters`.
  - **Oxfmt** (`.oxfmtrc.json`): `printWidth: 80`, `tabWidth: 2`, `singleQuote: true`, `trailingComma: "none"`.
  - **TypeScript** (`tsconfig.json`): `strict: true`, `noEmit: true`, `isolatedModules: true`, `@/*` mapped to `./src/*`.
- **CI gate:** `.github/workflows/ci.yml` runs on `push`, `pull_request`, and `workflow_dispatch` (`ubuntu-latest`, Node `22`, Bun `1.4.4`), installs with `bun install --frozen-lockfile`, caches `~/.bun/install/cache`, and executes `bun run validate`.

---

## 🚢 Build & Deployment

```bash
bun run build
bun run start
```

- Build output lands in `.next/` (gitignored).
- `next.config.ts` currently uses default Next.js options (no `output: 'export'` or custom container settings).
- There is no `Dockerfile` or automated deployment workflow in this repository.

> **TODO:** Document the target hosting platform, live URL, and deployment steps if applicable (none are configured in this repo, though `.gitignore` includes `.vercel`).

---

## 🌐 Integrations & External Dependencies

- **Google Fonts (`Silkscreen`)** — loaded via `next/font/google` in `src/app/layout.tsx` (weights `400` and `700`, `latin` subset).
- **No external APIs, analytics, auth providers, databases, or cloud SDKs** — your combos, settings, and theme stay 100% local in the browser.

---

## 🩹 Troubleshooting

- **Commit blocked by `pre-commit`?** `.husky/pre-commit` runs `bun run validate`. Check which step failed (`build`, `lint`, `type-check`, `format-check`, or `test`). Running `bun run format && bun run lint:fix` knocks out formatting and auto-fixable lint issues fast.
- **Unexpected install/runtime errors?** Double-check you're on Node.js `>= 22.12.0` and Bun `1.4.4` (`node -v`, `bun -v`).
- **`bun install --frozen-lockfile` fails?** That means `package.json` and `bun.lock` drifted apart — run `bun install` only when intentionally updating dependencies.
- **Combination JSON import rejected?** Confirm the file is `<= 1 MB`, has `<= 200` combos, uses `"format": "boxing-slip-trainer-combos"` and `"version": 1`, contains unique IDs inside the file, and uses valid `SectorPosition` or `PunchType` values. Any invalid entry blocks the whole import so your existing combos stay safe.
- **Weird persisted state?** The app sanitizes `controls` and `combinations` on hydration, but clearing `controls`, `combinations`, and `simple-slip-trainer-theme` in DevTools `localStorage` gives you a clean slate.
- **Rate buttons disabled?** They intentionally lock while a round is playing (`isPlaying === true`) or before client store hydration finishes.
- **Not seeing punch logs in the console?** `logSequenceDev` only logs when `NODE_ENV === 'development'` (`bun run dev`, not `bun run start`).

---

## 🤝 Contributing & Guidelines

There isn't a separate `CONTRIBUTING.md` or `AGENTS.md` in this repo yet — here's how the codebase stays tidy:

- **FSD boundaries:** Keep code in the right layer (`shared` → `entities` → `features` → `widgets` → `pages` → `app`) and import through slice barrels (`index.ts` / `index.server.ts`).
- **MVVM hooks:** Keep store selectors, derived state, validation, and handlers in `model/use-*-view-model.ts`, leaving `.tsx` components focused on rendering.
- **Design tokens first:** Reach for Tailwind v4 utilities backed by `src/styles/` tokens before writing custom CSS or hex values.
- **Quality & tests:** Add matching tests under `test/`, format with `bun run format`, and make sure `bun run validate` goes green.
- **Commit style (from Git history):** Commits follow `Feature:[SST] <summary>` on `master` (not enforced by a commitlint tool).

---

## 🎯 Project Goals

This project is intentionally simple and focused. It exists to:

- Explore interactive UI patterns
- Practice clean, scalable frontend architecture (Feature-Sliced Design + MVVM)
- Experiment with lightweight state management
- Build something a bit more _fun_ than typical CRUD apps

---

## 📚 Additional Documentation

- [LICENSE.md](LICENSE.md) — Full attribution, reuse permissions, and restrictions.
- `.ai/prompts/` — Historical feature and refactoring prompt notes kept in the repo (not maintained as live user docs).

---

## ⚠️ Disclaimer

This is a **demo / hobby project** (`v0.1.0`, private package). It’s not intended to replace real boxing training or coaching.

---

## 📜 Usage & License

See [LICENSE.md](LICENSE.md) for full details. In short:

- You’re welcome to explore and learn from the code (`© 2026 Ihor T.`)
- Small snippets can be reused with proper attribution (author's name + link to this repo)
- Redistribution or commercial use requires prior written permission

For inquiries or permissions: 👉 <https://www.linkedin.com/in/ihor-tkachenko-fe-dev/>
