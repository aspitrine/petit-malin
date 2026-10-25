This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npm run check               # typecheck + oxlint + oxfmt --check + vitest (run after EVERY change)
npm run lint:fix            # oxlint --fix
npm run format              # oxfmt (write)
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run `npm run check` before declaring any task done (see Mandatory checks below).

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project conventions

### Mandatory checks (after every feature, fix or refactor)

Run `npm run check` and fix everything before calling the work done. It chains:

1. `npm run typecheck`: `tsc --noEmit` on the app and on `tools/` (own tsconfig with Node types), zero errors.
2. `npm run lint`: oxlint (type-aware), zero errors **and** zero warnings. Never silence a rule with `oxlint-disable`; fix the code.
3. `npm run format:check`: oxfmt. Run `npm run format` to fix.
4. `npm test`: Vitest. Coverage thresholds (`npm run test:coverage`): 95 % lines/functions/statements, 90 % branches.

ESLint and Prettier are not used: lint is **oxlint** (`.oxlintrc.json`), formatting is **oxfmt** (`.oxfmtrc.json`).

### Organisation by feature

```
src/
├── app/            # Expo Router routes only: thin wiring, no logic
├── test/           # App-level test harness (testUtils: test dependencies, renderWithDependencies)
├── core/           # Composition root: AppDependencies, createAppDependencies, nativeDependencies, DependenciesContext
├── features/
│   ├── catalog/    # Categories, game definitions, GameCatalog, Home and Category screens
│   ├── exercises/  # Exercise kinds (choice | path | spelling | parking): types, evaluation, grid, parking solver, level pools, renderers
│   ├── games/      # One folder per game (`games/<game>/<game>Game.ts` + test) and `index.ts` (DEFAULT_GAMES)
│   ├── progress/   # Stars per level, level unlocking, ProgressService, repositories, Parents screen
│   ├── session/    # GameSessionService state machine, useGameSession, Game screen, feedback
│   ├── speech/     # SpeechService port and expo-speech adapter
│   └── words/      # Word bank shared by the language games
└── shared/         # Code with no feature knowledge (illustrations: see README, generated manifest)
    ├── lib/        # collections (`at`, `last`, `literals`), random (seeded PRNG)
    ├── test/       # Assertion helpers (`defined`, `capture`, `sequenceRandom`)
    ├── ui/         # Theme and design-system components (Button, IconButton, ScreenHeader, ...)
    └── visual/     # Visual vocabulary and its renderers, illustrations manifest
```

- A new feature gets its own folder in `src/features/<feature>/`. Inside, split by layer when a layer exists:
  `domain/` (pure TS, no React/Expo), `application/` (use cases + ports), `infrastructure/` (adapters), `ui/` (React Native).
- Dependencies point inwards: `ui → application → domain`; `infrastructure` implements `application` ports. `domain` never imports React, Expo or another layer.
- Imports: relative inside the same feature, `@/…` alias across features or towards `shared`/`core`. `shared` never imports from `features`, `core` or `test`. No import cycles (`import/no-cycle`).
- Tests sit next to the file they test (`foo.ts` + `foo.test.ts`).
- Screens take callbacks and never import `expo-router`; `src/app` routes only wire them.
- Adding a game: create `src/features/games/<game>/<game>Game.ts` exporting an `ExerciseGenerator`, register it in `src/features/games/index.ts`, write its test. `allGames.test.ts` checks every game produces well-formed, solvable exercises.
- No repeats: set `subject` on exercises (the word, the syllable…); a session never asks a subject twice. Games built on a list (words, syllables) give each item to a single level (`partitionByLevel` in `exercises/domain/levelPools.ts`); `games/wordPools.test.ts` checks every level has enough items.
- Motion: use `Bobbing` / `Reaction` from `@/shared/ui/motion` (RN `Animated`, honours "reduce motion"). Timed sequences (robot walk, parking exit) use timers so tests drive them with `vi.useFakeTimers()`.

### Strict TypeScript: only safe code

`tsconfig.json` enables `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `useUnknownInCatchVariables`, `noUnusedLocals`, `noUnusedParameters`. Never relax them.

Forbidden, in production code and tests alike (oxlint enforces them):

- `any` (explicit or leaking from `JSON.parse`, `Reflect.get`, ...). Use `unknown` and narrow.
- Type assertions: `as T`, `as const`, `<T>value`. Use a type annotation, `satisfies`, a type guard or a generic instead.
- Non-null assertions `!`. Handle `undefined`: `at()` from `@/shared/lib/collections` in code, `defined()` from `@/shared/test/assert` in tests.
- `@ts-ignore`, `@ts-expect-error`, `oxlint-disable`.

Preferred patterns:

- Literal tuples: `literals('a', 'b')` (const type parameter) instead of `['a', 'b'] as const`.
- Unions: discriminated unions + exhaustive `switch` (no `default`), so adding a case is a compile error everywhere it must be handled. Use `Record<Union, T>` for lookup tables.
- Untrusted data (storage, network): parse from `unknown` with type guards using `typeof` and `in` narrowing.
- Typed test tables: `it.each<readonly [Difficulty, number]>([...])` instead of `as const`.
- Regex captures in tests: `capture(text, /(?<name>...)/)('name')`.
- Strings: `charAt(i)` instead of `str[i]` when a `string` is needed.
- `import type` for type-only imports; floating promises are explicit (`void promise`).
- The app runs on Hermes, which lacks recent built-ins that the web tests have (`toSorted`, `toReversed`, `findLast`, `Object.groupBy`, ...): sort a copy with `.sort()` (`unicorn/no-array-sort` is off for this reason).

### Illustrations

`PICTURES` are drawn in code as animated SVG in `src/shared/visual/vector/` (one file per family, registered in `index.ts`; a test requires every id). Reuse `kit.tsx` and colour everything through the `Paint` function so silhouettes work.
Parking and logic sprites are Blender renders produced by `tools/illustrations` (see README). Never hand-edit `manifest.ts` or the PNGs:
change the model in `tools/illustrations/models/`, then `npm run illustrations:render -- --only <id>` and `npm run illustrations:manifest`.
No emojis anywhere in the UI.
