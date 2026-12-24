# Progress

## Phase 1: Project set-up, lib/ functions, services — done

- Scaffolded with `npm create vite@latest` (React, JavaScript template).
- Installed `react-router-dom`, `axios`, and the `react-doctor` dev skill.
- Created the structure from design.md section 7.2: `pages/`, `components/`,
  `hooks/`, `lib/`, `services/`.
- `lib/scoring.js`: `roundDuration` and `scoreRound`. Verified against the
  design doc's worked example (12 words, 10 s elapsed, 0/1 wrong guesses →
  760/660 points).
- `lib/answerMatch.js`: normalisation (accents, `&`, punctuation, leading
  article), Levenshtein-based spelling slips with the length-based edit
  table, exact-number guard, and `strict` mode.
- `lib/cloudLayout.js`: font size by reveal position, canvas-measured boxes,
  outward spiral placement largest-first, shrink-to-fit retry.
- `lib/validatePack.js`: per-puzzle and per-pack validation (word count,
  blanks, duplicates, answer giveaways).
- `services/puzzleService.js` and `services/scoreService.js`: async-only
  wrappers, so components never call Axios or `localStorage` directly.
  Editor-saved packs live alongside built-in packs via localStorage.
- `.config.json` at the project root, imported at build time through
  `src/lib/config.js`.
- Design tokens and base styles in `src/index.css`: night-blue/gold/holly-red
  theme, blocky borders and shadows, mobile-first breakpoints, reduced-motion
  and focus-visible handling.
- App shell wired with React Router: `/`, `/play/:packId`, `/results`,
  `/editor`, each a placeholder page for now.
- `npm run build` succeeds.

## Decisions made where the brief was silent

- Editor-saved packs are kept in a single `cloudburst.editorPacks`
  localStorage key (a map of pack id to full pack), rather than one key per
  pack, to keep `puzzleService` simple.
- `layoutWordsFitted` retries at 0.1 scale steps down to a 0.4 floor before
  giving up and using the best attempt, rather than looping indefinitely.

## Phase 2: Game loop, buzzer, cloud layout — done

- `hooks/useGameRound.js`: `useReducer` state machine (`countdown ->
  revealing <-> answering`, `revealing -> grace <-> answering`, `answering ->
  solved`, `grace -> expired`). Time is accumulated from
  `requestAnimationFrame` deltas only while revealing or in grace, paused
  while the tab is hidden (`visibilitychange`).
- `hooks/useSpaceBuzzer.js`: global space-bar listener, active only while
  revealing or in grace, ignores key repeat and calls `preventDefault()`.
- `components/WordCloud.jsx`: measures the container with `ResizeObserver`,
  computes the full layout up front via `layoutWordsFitted`, then only
  toggles each word's visibility as `revealedCount` rises. An `aria-live`
  region announces each new word.
- `components/AnswerBox.jsx`: autofocuses, Enter submits (empty Enter does
  nothing), Escape is swallowed so it can't cancel, and a `setTimeout` of
  `answerTimeMs` calls `onTimeout` if the player doesn't answer in time.
- `components/ScoreBar.jsx`: category, puzzle number, running score and an
  on-screen Guess button as the click equivalent of space.
- `pages/Game.jsx` wired up against one sample puzzle (Home Alone) to prove
  the loop end to end.

### Bug found and fixed during smoke testing

The shrink-to-fit retry in `lib/cloudLayout.js` checked only that words
stayed within the container bounds, not whether they overlapped each other.
When the spiral search ran out of room for a word, it silently fell back to
the exact centre point, which could land on top of an already-placed word
with no retry ever triggered (the layout still technically "fit"). Added
`hasOverlaps()` and included it in `layoutWordsFitted`'s retry condition, so
a cramped container now actually shrinks the fonts until every word clears
its neighbours. Verified in the browser at a 10-word puzzle (1 pack,
424x320 mobile container) with no overlaps at full reveal.

Smoke tested in-browser at 375px and 1280px: countdown, word reveal with no
overlaps, buzz-in (space and click), wrong guess returning to reveal with
the penalty applied, correct guess scoring (one wrong guess: 451 base − 100
penalty = 351, matching `lib/scoring.js`), and the grace-period expiry path
(0 points, late buzz ignored).

## Next: Phase 3

Home page (pack cards, personal bests), Results page, `useSound` hook with
the Web Audio API, and wiring `Game.jsx` to a full 10-puzzle sequence via
`puzzleService`/`scoreService` instead of the one hardcoded sample puzzle.
Done when a full 10-puzzle game works and survives a refresh.
