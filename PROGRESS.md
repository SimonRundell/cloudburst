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

## Next: Phase 2

Game loop (`useGameRound` reducer), space buzzer, `WordCloud` and
`AnswerBox` components. Done when one puzzle plays end to end with no
overlapping words.
