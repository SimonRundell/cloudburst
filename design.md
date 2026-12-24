# Cloudburst (working title): Design Document

A word cloud guessing game. A category such as **Film** or **Book** is shown, related words appear one at a time, and each new word is bigger and more revealing than the last. The player presses the space bar, types the answer, and scores more for being quick.

The Christmas release covers films and books. The same engine must run computing revision packs with no code changes.

This document is the brief for a Claude agent. Where it is silent, choose the simplest option and record the choice in `PROGRESS.md`.

---

## 1. Scope

**In version 1**

- Solo play, each student on their own PC
- Puzzle packs stored as JSON files
- Scores and best results kept in the browser
- Sound effects with a mute button
- Puzzle editor with import and export
- A data service layer so a PHP/MySQL backend can be added later

**Not in version 1**

- Backend, database, logins or shared leaderboard
- Teams or multiplayer
- A dedicated phone layout (an on-screen Guess button is still required)

## 2. Game rules

### 2.1 A round

1. Show the category and a 3, 2, 1 countdown.
2. Reveal word 1, then another every `revealIntervalMs` (default 2500).
3. The player presses **Space** (or clicks **Guess**). Revealing and the score clock stop.
4. An answer box opens with focus. The player has `answerTimeMs` (default 12000) to press **Enter**.
5. Correct: show the answer, the full cloud and the points won.
6. Wrong or timed out: deduct the penalty, close the box and carry on revealing.
7. After the last word there is a `graceMs` period (default 10000). If it runs out, the round scores 0.

Rules the build must respect:

- Space only buzzes while the game is in the revealing state. Inside the answer box it types a normal space.
- Ignore key repeat, and call `preventDefault()` so the page does not scroll.
- The box cannot be cancelled with Escape, which would give a free pause.
- An empty Enter does nothing.
- If the browser tab is hidden, pause the clock and hide the cloud until the player resumes.

### 2.2 Scoring

```
duration = (wordCount - 1) * revealIntervalMs + graceMs
base     = round(maxPoints - (maxPoints - minPoints) * elapsed / duration)
score    = max(0, base - wrongGuesses * wrongPenalty)
```

`elapsed` counts only time spent revealing or in grace, never typing time. Defaults: `maxPoints` 1000, `minPoints` 100, `wrongPenalty` 100.

Worked example: 12 words gives a duration of 37.5 s. A correct answer at 10 s scores 760. With one earlier wrong guess it scores 660.

A game is 10 puzzles drawn at random from a pack (or all of them if the pack is smaller), with no repeats. The final screen shows the total, the fastest answer, each puzzle's result and the personal best for that pack.

### 2.3 Answer checking

Normalise both the guess and every accepted answer:

1. Lower case and strip accents
2. Turn `&` into `and`
3. Remove punctuation and collapse spaces
4. Drop a leading `the`, `a` or `an`

Then accept an exact match against `answer` or any of `aliases`. Otherwise allow spelling slips by Levenshtein distance:

| Length of accepted answer | Edits allowed |
|---|---|
| 1 to 4 | 0 |
| 5 to 10 | 1 |
| 11 or more | 2 |

Two guards apply. Numbers must match exactly, so "Toy Story 2" never passes for "Toy Story 3". A puzzle with `"strict": true` allows no edits, which matters in computing where HTTP and HTTPS are one letter apart.

## 3. Word cloud

- Each puzzle holds 8 to 15 words, **ordered from vaguest to most obvious**.
- Font size rises with position: `size = minSize + (maxSize - minSize) * (i / (n - 1)) ^ 1.3`. Later words are also bolder and higher in contrast.
- Calculate every position before the round starts, so words never move once shown.
- Place the largest words first on an outward spiral from the centre, using canvas `measureText` for collision boxes. Reveal order stays vaguest first.
- Write this in `lib/cloudLayout.js`. No word cloud library is needed.
- If the words do not fit, scale them all down and lay out again. Recalculate on window resize.
- Each word fades and grows in. With `prefers-reduced-motion`, it simply appears.

## 4. Screens

| Route | Screen | Contents |
|---|---|---|
| `/` | Home | Pack cards, personal bests, mute, link to editor, short how-to |
| `/play/:packId` | Game | Category, score, puzzle number, cloud, Guess button, answer box |
| `/results` | Results | Total, breakdown, play again |
| `/editor` | Editor | Pack and puzzle management |

The answer box sits below the cloud so the words stay readable while typing.

## 5. Puzzle editor

- Create a pack, or copy a built-in one to edit
- Add, edit, delete and reorder puzzles
- Edit words as a list with move up and move down buttons
- Live preview of the finished cloud, plus **Test play** for one puzzle
- Import and export a pack as a `.json` file
- Autosave drafts to `localStorage`, wrapped in try/catch

Validation before export or play:

- Answer and category are present
- 8 to 15 words, none blank or duplicated
- No word contains the answer or a significant word from it (ignore "the", "of", "and" and the like)

Editor packs appear on the home screen of that browser only. To give a pack to a class, export it, add it to `public/packs/`, list it in `index.json` and rebuild or re-upload.

**Known limit:** with no backend, a determined student can read answers in the pack files or open the editor. This is acceptable for a Christmas game. Do not treat scores as assessment evidence.

## 6. Data

`public/packs/index.json`

```json
{ "packs": [ { "id": "xmas-films", "title": "Christmas Films", "file": "xmas-films.json" } ] }
```

A pack file:

```json
{
  "schemaVersion": 1,
  "id": "xmas-films",
  "title": "Christmas Films",
  "puzzles": [
    {
      "id": "home-alone",
      "category": "Film",
      "answer": "Home Alone",
      "aliases": [],
      "strict": false,
      "words": ["Family", "Airport", "Pizza", "Attic", "Church", "Tarantula",
                "Paint tins", "Burglars", "Kevin", "McCallister"]
    }
  ]
}
```

Local storage keys: `cloudburst.bests`, `cloudburst.settings`, `cloudburst.drafts`. If storage is unavailable, the game still plays.

### 6.1 Content to ship

| Pack | Puzzles |
|---|---|
| `xmas-films` | 15 |
| `books` | 15 |
| `computing-starter` | 8, to prove the engine handles revision (e.g. Router, SQL injection, Recursion) |

Words must be themes, objects, places and names. Do not use quotations from scripts or books, or lyrics. Check each fact, and list all puzzles in `CONTENT.md` so the teacher can review them in one place.

## 7. Technical design

### 7.1 Stack

React and Vite (created with `npm create vite@latest`, React and JavaScript template), React Router, Axios, one CSS file (`src/index.css`, custom properties, no inline styles except computed word positions and sizes). No TypeScript. JSDoc comments throughout.

After creating the project, install the skill:

```
npx -y react-doctor@latest install
```

### 7.2 Structure

```
/
  .config.json
  .htaccess            (source copy in public/ so it lands in dist/)
  public/
    .htaccess
    packs/
  src/
    main.jsx  App.jsx  index.css
    pages/        Home  Game  Results  Editor
    components/   WordCloud  AnswerBox  ScoreBar  PackCard  PuzzleForm
    hooks/        useGameRound  useSpaceBuzzer  useSound
    lib/          scoring  answerMatch  cloudLayout  validatePack
    services/     puzzleService  scoreService
```

Keep `lib/` as pure functions with no React, so they can be tested on their own.

### 7.3 Game state

`useGameRound` is a `useReducer` state machine:

```
countdown -> revealing <-> answering
revealing -> grace     <-> answering
answering -> solved
grace     -> expired
```

Time the round from `performance.now()` deltas, not by counting interval ticks.

### 7.4 Services and future API

Components call `puzzleService` and `scoreService` only, never Axios or `localStorage` directly. Every method is async. Version 1 reads JSON with Axios; a later version changes the service internals to call `/api`.

If the API is built, it goes in `/api` with a shared `cors.php` required at the top of every endpoint, PHPDoc comments, and `.htaccess` protection for credentials in `/api` as well as the root.

### 7.5 Configuration

`.config.json` holds the timing and scoring defaults:

```json
{
  "revealIntervalMs": 2500,
  "answerTimeMs": 12000,
  "graceMs": 10000,
  "maxPoints": 1000,
  "minPoints": 100,
  "wrongPenalty": 100,
  "puzzlesPerGame": 10
}
```

It is **imported at build time**, so the browser never requests the file. Changing it needs a rebuild. Never put secrets in it, because imported values end up in the JavaScript bundle.

### 7.6 `.htaccess`

```apache
RewriteEngine On

# Never serve the config file
<Files ".config.json">
    Require all denied
</Files>

# Let real files/directories (including /api/*) resolve normally.
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Everything else falls back to index.html so React Router can handle
# client-side routes (e.g. a hard refresh).
RewriteRule ^ index.html [L]
```

Hosting assumes the site root (its own subdomain), on Hostinger or DreamHost.

## 8. Look, sound and access

- Deep night-blue background with warm gold, holly red and snow white words. All colours are custom properties so a revision theme is a small swap. Check contrast at WCAG AA.
- Text in Trebuchet MS, any code terms in Courier New.
- Sounds are generated with the Web Audio API, so there are no audio files: soft tick per word, buzz, correct chime, wrong thud, end fanfare. Start audio after the first click and remember the mute setting.
- Fully playable by keyboard. Announce each new word through an `aria-live` region.
- Never rely on colour alone to show right or wrong.

## 9. Build plan

| Phase | Work | Done when |
|---|---|---|
| 1 | Project set-up, `lib/` functions, services | Scoring and matching give the results in section 2 |
| 2 | Game loop, buzzer, cloud layout | One puzzle plays end to end with no overlapping words |
| 3 | Home, results, personal bests, sound | A full 10 puzzle game works and survives a refresh |
| 4 | Editor, import and export, validation | An exported pack imports and plays unchanged |
| 5 | Content, theme, access checks, deployment files | `npm run build` output works under Apache |

## 10. Working rules for the agent

- Ask up to 5 questions before starting, and up to 5 more if needed.
- If port 5173 is already in use, that is the Laragon instance. Test against it. Do not kill it or start another.
- Smoke test only. The teacher supervises and runs all other testing. Suggest automated tests for `lib/`, but do not run long end-to-end suites unprompted.
- Commit locally after each phase (run `git init` if needed). Do not push.
- Before each commit, update `README.md` and `PROGRESS.md` and raise the patch version in `package.json` (minor or major if the change warrants it).

## 11. Licence

Released under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**.

In brief: you may share and adapt the work if you give credit and note any changes, do not use it commercially, and release adaptations under the same licence. This summary is not a substitute for the full terms: <https://creativecommons.org/licenses/by-nc-sa/4.0/>

Include the summary and link in `README.md`, and add a `LICENSE` file. Film and book titles remain the property of their owners.
