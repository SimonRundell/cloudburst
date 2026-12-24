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

## Phase 4: Editor with import/export and validation — done

- `lib/slugify.js`: turns a pack title into an id-safe slug, used when
  creating a pack or renaming one.
- `components/PuzzleForm.jsx`: category, answer, comma-separated aliases,
  strict checkbox, and an ordered word list with per-word move-up/move-down/
  delete controls, plus inline validation errors for that puzzle.
- `components/GameRound.jsx` reused as-is for test play, passed a silent,
  no-op sound object so it doesn't pull in `useSound`'s persisted mute
  setting while testing.
- `pages/Editor.jsx`: start screen to create a new pack, copy a built-in or
  saved one (loaded via `puzzleService.loadPack`), or import a `.json` file;
  once a pack is loaded, a puzzle list (add/delete/reorder) sits alongside
  the form, a live `WordCloud` preview with every word shown, and a Test
  play overlay. Save writes to `puzzleService.saveEditorPack` (shows up on
  Home); Export validates with `lib/validatePack.js` first and downloads a
  `.json` via a `Blob` and a temporary link; Discard clears the draft.
- The whole draft pack autosaves to the `cloudburst.drafts` localStorage key
  on every change (wrapped in try/catch), separate from
  `cloudburst.editorPacks` which only gets written on an explicit Save —
  so an in-progress edit survives a refresh without publishing itself to
  the Home page.

### Bug found and fixed during smoke testing

`PuzzleForm`'s validation error list used the error message text itself as
the React `key` (`key={err}`). Packs with several identical messages (e.g.
multiple blank words all reporting "A word is blank.") produced duplicate
keys, which React logged as a reconciliation warning and which could, in
principle, cause stale list items to stick around across re-renders. Fixed
by keying on the array index instead, which is safe here since the list is
fully replaced on every validation pass rather than reordered.

Smoke tested in-browser: created a new (invalid, all-blank) pack and
confirmed every validation message and the disabled Save/Export/Test play
buttons; copied the built-in Christmas Films pack, reordered a puzzle's
words, confirmed the live preview and Test play overlay reflected it;
saved it to the home page and confirmed it appeared there as a playable
pack; exported it, discarded the draft, re-imported the exported file, and
confirmed the puzzles and the reordered words came back unchanged — the
"exported pack imports and plays unchanged" requirement.

## Next: Phase 5

Fact-checked content (15 Christmas films, 15 books, 8 computing-starter
puzzles replacing today's placeholders) listed in `CONTENT.md`; branding
(`cmFloatAd.jsx`, CC and Buy Me a Coffee graphics, favicon); an
`accessibility-review` pass; and the deployment files (`.htaccess` for
`.config.json` protection and the SPA fallback). Done when `npm run build`
output works under Apache.
