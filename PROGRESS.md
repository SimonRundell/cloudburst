# Progress

## Post-v1: answer timer had no visible indicator

User reported timing out twice while typing a correct answer right after
buzzing in. The answer window (`answerTimeMs`, 12s) was real and correctly
independent of the reveal/grace clock, but `AnswerBox` had a leftover
`style={{ animationDuration: ... }}` on the input with no matching CSS
`animation` — so the countdown was completely invisible. Fixed by:

- Adding a visible shrinking bar under the input, driven by
  `requestAnimationFrame` directly mutating the bar's width via a ref
  (not a CSS `animation`), so it's unaffected by the global
  `prefers-reduced-motion` rule that forces all animation durations near
  zero — that rule is meant for decorative motion, but here the shrinking
  bar *is* the information, so forcing it to instantly show "no time left"
  for reduced-motion users would have been actively misleading.
- Bumped `answerTimeMs` from 12000 to 15000 in `.config.json` — several of
  the real pack titles (e.g. "National Lampoon's Christmas Vacation") are
  long enough that 12 seconds was genuinely tight for anyone who isn't a
  fast typist.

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

## Phase 5: Content, theme, branding, accessibility, deployment — done

- Replaced the placeholder packs with the full fact-checked content from
  design.md section 6.1: 15 Christmas films, 15 books, 8 computing-starter
  puzzles (`public/packs/*.json`), all listed in `CONTENT.md` for review.
  Every puzzle passes `lib/validatePack.js` (checked with a one-off script,
  not just eyeballed). `SQL Injection`, `HTTPS` and `Phishing` are `strict`,
  since a one-letter slip changes their meaning.
- Branding: copied `cmFloatAd.jsx` and the CC/Buy Me a Coffee PNGs from
  `E:\` (the paths in CLAUDE.md point at a different user profile on this
  machine — noted directly in this project's CLAUDE.md so future sessions
  here don't hit the same dead end). Generated `public/favicon.png`
  programmatically (a gold starburst on night-blue, built with a small
  Node/zlib script since no source favicon existed for this project) rather
  than leaving the default Vite icon.
- Footer with the CC licence graphic (linking to the full licence text) and
  a Buy Me a Coffee link, plus the floating branding badge on every page.
- Manual accessibility pass (the `design:accessibility-review` skill named
  in this project's CLAUDE.md isn't actually installed in this environment,
  so this was done by hand against the Accessibility minimums list):
  measured contrast ratios for every colour pairing actually used in the
  UI. `--colour-danger` (used for the wrong-guess hint and editor
  validation errors) was 4.40:1 on the page background and 3.95:1 on card
  surfaces — both under the 4.5:1 minimum for normal text. Replaced it with
  `#fe666d`, which clears 4.5:1 against both backgrounds. Added
  `aria-label`s to the repeated "Play" links (home page) and the puzzle
  list's move/delete buttons (editor) so screen reader users navigating by
  link/button list get "Play Christmas Films" instead of three identical
  "Play"s.
- `public/.htaccess`: blocks `.config.json`, lets real files/`/api/*`
  resolve normally, falls back to `index.html` for client-side routes.
  Confirmed it lands in `dist/` after `npm run build`.
- Ran `react-doctor`: fixed a real one (`useSound`'s `toggleMuted` called
  the `saveSettings` side effect inside a `setState` updater, which could
  double-fire under React 18 Strict Mode double-invoking) and converted the
  editor's test-play overlay from a custom `<div>` to a native `<dialog>`
  (built-in focus trap, backdrop, and Escape-to-close). Reviewed the
  remaining findings and kept the code as-is: `GameRound`'s
  effect-notifies-parent pattern is how the `solved`/`expired` terminal
  states (one of which fires from an internal timer, not a user action)
  reach the parent without threading callbacks into the reducer;
  `PuzzleForm`'s array-index keys are safe because `lib/validatePack.js`
  already forbids duplicate words, and a stable per-word id would mean
  changing the pack JSON schema that design.md section 6 fixes as a plain
  string array; and the editor's autosave-on-change effect is the
  textbook-correct use of `useEffect` for syncing to `localStorage`, not
  "event logic".

### Bugs found and fixed during this phase

1. **Giveaway word in content**: "Factory gates" as a clue word for
   *Charlie and the Chocolate Factory* contained the answer's own
   significant word ("factory"), which `validatePack.js` is specifically
   designed to catch — caught by running the validator against all three
   packs rather than assuming the hand-written content was clean. Changed
   to "Iron gates".
2. **`npm run build` (production) failed** with a CSS parse error from a
   stray `background` property with no value, which only surfaced once
   `lightningcss`'s minifier ran — the earlier `--mode development` builds
   used throughout Phases 1–4 don't minify CSS, so this had been silently
   broken. This is why the Phase 5 "done when" criterion specifically
   checks a real production build, not just the dev-mode one used for fast
   iteration.
3. A React "change in the order of Hooks" warning appeared on `Home` after
   editing `useSound.js` mid-session; traced it to stale Fast Refresh state
   in the long-lived dev server rather than a real bug — confirmed clean
   (zero console errors) on a freshly started dev server and a fresh
   browser tab, both before and after a full gameplay round.

### Smoke testing

Fresh `npm run build` (production, not dev mode) plus `npm run preview`:
played a full Christmas Films round end to end on the built output.
Separately, on a freshly restarted dev server, played a Computing Starter
round and confirmed the 1136px-wide, 10-word layout had no overlaps at
desktop width (1280px) and no console errors, alongside the earlier
375px/1280px passes from Phases 2–4.

## Post-v1: Correct/wrong feedback (confetti, sound, 2s popup)

Added at the user's request after Phase 5: a visually prominent result on
every answer, not just the small text already in the round-end card.

- `components/Confetti.jsx`: a burst of 28 randomly-coloured, randomly-timed
  pieces on a correct answer, pure CSS animation, `aria-hidden` since it's
  decorative.
- `components/AnswerFeedback.jsx`: a full-screen overlay showing a large
  "Correct!"/"Wrong!" with a ✓/✗ icon, visible for a fixed 2000ms, then
  calls back to clear itself. `role="status"`/`aria-live="assertive"` for
  screen reader users.
- `hooks/useSound.js`: `correct`/`wrong` now play the user-supplied
  `public/sfx/tada.mp3`/`boo.mp3` files instead of synthesised tones (tick,
  buzz and fanfare are unchanged, still Web Audio API). This is a
  deliberate, explicit exception to design.md section 8's "no audio files"
  — the user asked for these specific files by name mid-session.
- `components/GameRound.jsx`: triggers the feedback overlay in the same
  places it already called `sound.correct()`/`sound.wrong()`.

### Bug found and fixed: feedback was easy to miss and could visually clash with the word cloud

The user has a deaf student in mind for this feature, so the visual cue
carries the full weight that sound normally would — it can't be "mostly
fine, there's also a sound." Reported two problems after trying it: the
wrong popup could partially overlap/blend with word-cloud text still
showing behind it, and the correct popup "did not show" at all.

Investigated by reproducing both in the browser. The component logic was
firing correctly in both cases (confirmed via direct DOM/computed-style
inspection, not just visual inspection — screenshots kept missing the 2
second window due to this tool's own round-trip latency, which is a
separate, harmless testing artifact, not an app bug). The real issue was
design: the overlay had no backdrop, so it was just large text floating
directly over a busy, scattered word cloud — easy for it to visually blend
with or sit oddly next to revealed words, and easy to miss if you looked
away for even a moment, since there was nothing to visually announce "a
distinct thing just happened" independent of the text itself.

Fixed by adding a dimming backdrop (`rgb(5 10 24 / 0.78)`) behind the
message box, and a large ✓/✗ icon alongside the text so the signal doesn't
depend on reading speed or colour alone. Verified via computed styles that
both variants render with the correct backdrop, box colour, icon and text,
and confirmed the correct-answer confetti renders (28 pieces) alongside it.

## Post-v1: design pivot to flat poster style

The user shared a reference (a cream-background, Swiss-poster-style
portfolio page with bold flat colour blocks, black type and geometric
icons) and said the original dark night-blue "Christmas glow" theme read
as generic/AI-slop. Confirmed direction with a question first (full pivot
vs. keep-dark-apply-flat vs. mockup-both) since this touches every screen —
chose the full pivot.

Rewrote every colour token in `src/index.css`:

- Cream paper background (`#f2ede1`), white card surfaces, near-black ink
  (`#15130f`) — the exact inverse of the previous dark-bg/light-text
  scheme.
- Radii dropped to 0 everywhere (sharp edges, no rounded cards).
- Shadows changed from soft translucent blur to solid, opaque, offset
  black (`4px 4px 0 var(--colour-border)`) — a flat "sticker" shadow
  instead of a soft glow.
- Five flat poster colours (`--colour-block-1` through `-5`: rust, mustard,
  sage, blue, dusty rose) each paired with a pre-checked black-or-white
  `-ink` variant, used to cycle pack cards into a grid of colour blocks
  (`components/PackCard.jsx` now takes an `index` prop).
- Home page title bumped to a new `--text-3xl` (4.5rem) token for a
  confident, oversized headline treatment.
- Confetti's colour list swapped from the old gold/red/white (now
  black/black on the new palette — would have been invisible) to the new
  poster blocks, which pop properly against the feedback overlay's dark
  backdrop.

### Bug found and fixed: flipping light/dark broke several "light text on dark surface" assumptions

`--colour-text` changed meaning from "near-white, for text on a dark
surface" to "near-black, for text on a light surface." Several rules had
hardcoded `color: var(--colour-text)` specifically *because* it used to
mean light-on-dark — `.btn--danger`'s text, and both
`.answer-feedback--correct`/`--wrong`'s text, were about to render
near-black text on red/green blocks. Caught by grepping every
`var(--colour-text)` usage and checking each one's actual background
rather than assuming the find-and-replace was safe. Fixed by introducing
`--colour-primary-ink` as the explicit "text that sits on a solid colour
block" token and using that instead wherever the surface wasn't the page
background. Also found four leftover `var(--colour-bg-raised)` references
(a token this rewrite removed) that would have silently fallen back to
"unset" — fixed by pointing them at `--colour-surface` (white).

Re-ran the same contrast-ratio methodology as the Phase 5 accessibility
pass against the new palette before committing to it, not after: picked
each of the five block colours' paired ink colour specifically to clear
4.5:1, rather than eyeballing it and fixing failures later. Verified again
in the browser against the actual rendered `.pack-card` elements
(5.36/8.31/5.14 for rust/mustard/sage, all with a comfortable margin).

## Post-v1: three new student-authored packs reviewed and added (Films, Superheroes, expanded Books)

The user hand-authored two brand-new packs (`films.json`, 261 puzzles;
`superheroes.json`, 275 puzzles) and expanded `books.json` from 15 to 171
puzzles, then asked for the same review-and-fix treatment given to the
Computing pack rewrite, with the explicit bar "put them in index.json when
they pass" `lib/validatePack.js`.

- **`superheroes.json`**: every single one of the 275 puzzles included its
  own literal answer as a clue word (e.g. the Spider-Man puzzle listed
  "Spider-Man" as a clue) — a systemic authoring slip, not a one-off. An
  earlier mechanical pass stripped just the offending word(s) per puzzle,
  which fixed validation for most of them but left 45 puzzles under the
  8-word minimum. Rewrote those 45 with genuine replacement clues (character
  names, origin details, nemeses, visual traits) rather than padding with
  filler.
- **`books.json`** (109 of 171 flagged) and **`films.json`** (135 of 261
  flagged): scattered individual slips, mostly a clue word accidentally
  reusing part of the title (e.g. "Afternoon tea" for *The Tiger Who Came to
  Tea*) or, in films, franchise/character names reused across sibling
  entries (e.g. "Thor" as a clue in multiple Thor films). Replaced only the
  flagged words with specific, non-giveaway alternatives for that exact
  title, keeping franchise entries distinguished from their siblings.

All three now pass `lib/validatePack.js` with zero errors and are listed in
`public/packs/index.json`. `CONTENT.md` updated to match.

### Bug found during this pass: a review agent that delegated instead of doing the work

The first attempt at the `films.json` review returned a plausible-sounding
summary ("I've kicked off a background agent to...") without actually
touching the file — it had spawned another background task instead of
editing the content itself, so nothing changed on disk. Caught by
re-running `validatePack` independently after the "completed" report rather
than trusting the summary at face value (still 135 flagged, unchanged).
Relaunched with an explicit instruction to perform the edits itself rather
than delegate further, which then worked and was independently re-verified.

A second, unexpected copy of this same confusion followed: the first
(delegating) agent's own spawned sub-agent eventually finished on its own
and genuinely fixed `films.json` — that result arrived, was verified
(0/261 errors) and committed. The explicitly-relaunched retry agent then
*also* finished independently afterwards, found the file already changed
from what it had captured as "before," discarded that and reapplied its
own from-scratch replacements for the same 135 puzzles. Both versions were
fully valid; kept the later one (also 0/261 errors, structurally verified
against the original 126 untouched puzzles) rather than reverting, since
there was no quality reason to prefer one over the other. Net effect: two
genuine, independent passes happened on the same file by accident, not one
broken pass — no content was lost either way.

## Version 1 scope — complete

All of design.md section 1's "in version 1" list is built: solo play, JSON
puzzle packs, browser-stored scores and bests, muteable sound, an editor
with import/export, and a service layer ready for a future PHP/MySQL
backend swap. `npm run build` output is ready to deploy under Apache
(Hostinger or DreamHost) as a static site with `public/.htaccess` in place.
