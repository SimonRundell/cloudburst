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

## Phase 3: Home, Results, personal bests, sound — done

- `lib/selectPuzzles.js`: Fisher-Yates shuffle, draws `puzzlesPerGame`
  puzzles from a pack with no repeats, or all of them if the pack is
  smaller.
- `hooks/useSound.js`: Web Audio API tones only, no audio files — a tick per
  word reveal, a buzz on space/Guess, a three-note correct chime, a low
  wrong thud, and a four-note end fanfare. Mute is persisted through
  `scoreService.getSettings`/`saveSettings`.
- `components/GameRound.jsx`: pulled the single-puzzle game loop out of
  `pages/Game.jsx` so the page can mount a fresh instance (keyed by puzzle
  id) for each puzzle in a game. Reports its result to the parent on
  `solved`/`expired` and waits for an explicit "Next puzzle" / "See results"
  button rather than auto-advancing, so screen reader and keyboard users
  aren't rushed.
- `pages/Game.jsx`: loads the pack, draws this game's puzzles, tracks
  running score, breakdown and fastest correct answer across the sequence,
  then calls `scoreService.recordResult` and navigates to `/results` with
  the outcome in router state.
- `pages/Home.jsx`: lists packs from `puzzleService.listPacks` with each
  pack's personal best from `scoreService.getAllBests`, a mute toggle, a
  short how-to, and a link to the editor.
- `pages/Results.jsx`: total score, fastest correct answer, a per-puzzle
  breakdown table, the pack's personal best with a "new best" flag, Play
  again and Back to packs.
- `public/packs/`: placeholder pack files (4 puzzles each for
  `xmas-films`/`books`/`computing-starter`) so the full game loop could be
  tested end to end. Phase 5 replaces these with the full fact-checked
  15/15/8 content from design.md section 6.1.

### Bug found and fixed during smoke testing

"Play again" on the Results page navigates back to the same `/play/:packId`
route. Since the path and params don't change, React Router doesn't remount
`Game` by itself, so the running score, breakdown and puzzle index from the
previous game would have carried over into the new one (doubled-up
breakdown rows, wrong starting score). Fixed by also keying the reset
effect off `location.key`, which React Router changes on every navigation
even to an identical path, and explicitly resetting `breakdownRef`,
`fastestRef` and `index` inside it.

Smoke tested in-browser: played the 4-puzzle Books pack via an automated
buzz/answer/next script, reached Results with the correct total (3536),
fastest time and a "new best" breakdown; personal best and mute setting
both survived a full page reload; "Play again" correctly restarted at
puzzle 1 of 4 with score 0 (confirming the fix above).

## Next: Phase 4

Puzzle editor: create/copy a pack, add/edit/delete/reorder puzzles, live
preview and test play, import/export as `.json`, `localStorage` autosave,
and validation via `lib/validatePack.js` before export or test play. Done
when an exported pack imports and plays unchanged.
