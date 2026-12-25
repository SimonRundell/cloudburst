# Cloudburst

A word cloud guessing game for the classroom. A category is shown, related words
appear one at a time growing bigger and more revealing, and the player buzzes in
with the space bar to type their answer before the clock runs out.

Built for a Christmas release covering films and books, with the same engine
able to run computing revision packs with no code changes.

See [design.md](design.md) for the full design brief and [PROGRESS.md](PROGRESS.md)
for build status.

## Stack

React + Vite + JavaScript, React Router, Axios, one CSS file
(`src/index.css`) with design tokens as custom properties. No TypeScript.
Pure game logic (scoring, answer matching, layout, pack validation) lives in
`src/lib/` with no React dependency, so it can be unit tested on its own.

## Getting started

```bash
npm install
npm run dev
```

Local development uses Laragon (Apache on `localhost:80`) if a PHP/MySQL
backend is added later; for now this is a static front end with JSON puzzle
packs under `public/packs/`. If port 5173 is already in use, Laragon's own
dev server is probably already running — use that rather than starting a
second one.

## Project structure

```
public/packs/     JSON puzzle packs, loaded at runtime (not bundled)
public/sfx/       Correct/wrong sound effects
src/pages/        Home, Game, Results, Editor
src/components/   WordCloud, AnswerBox, ScoreBar, PuzzleForm, AdminGate, ...
src/hooks/        useGameRound, useSpaceBuzzer, useSound
src/lib/          Pure functions: scoring, answer matching, cloud layout,
                  pack validation, slugify, admin auth
src/services/     Axios/localStorage wrappers (puzzleService, scoreService)
.config.json      Game timing/scoring defaults (safe to commit, no secrets)
.admin.json       Admin password hash for the editor (not committed, see below)
```

## Content

Ten packs ship out of the box, covering Christmas films, general books and
films, superheroes, and seven subject-area Computing revision packs pitched
at BTec Level 2/3, T-Level and GCSE Computer Science:

| Pack | Puzzles |
|---|---|
| Christmas Films | 15 |
| Books | 171 |
| Films | 261 |
| Superheroes | 275 |
| Computing: Programming & Algorithms | 99 |
| Computing: Web, Databases & Data | 89 |
| Computing: Networking | 49 |
| Computing: Hardware & Systems | 100 |
| Computing: Cyber Security | 60 |
| Computing: Project, Design & Testing | 59 |
| Computing: Digital Society & Emerging Tech | 40 |

See [CONTENT.md](CONTENT.md) for every puzzle's answer and clue words, or
open `/editor` in the app to create, edit, import or export a pack. Every
pack in the repo passes `src/lib/validatePack.js` (8-15 unique clue words
per puzzle, vaguest first, none of which gives away the answer).

## Puzzle editor and the admin password

The editor at `/editor` is gated by a password screen (`AdminGate`), since
students will otherwise poke around and break packs. This is a **deterrent,
not real security** — there is no backend, so the check runs entirely in
the browser and can in principle be patched around by someone who knows
how. It is enough to stop casual clicking-around, not a determined
attacker. See `src/lib/auth.js` for the full reasoning.

### How it works

- Only a **SHA-256 hash** of the password is ever stored, in `.admin.json`
  at the project root — the plaintext password is never written anywhere.
- `.admin.json` is imported at build time (`src/lib/config.js`-style
  import), so the hash itself ends up inside the compiled JavaScript bundle
  and is visible to anyone who opens browser dev tools. This is expected
  and is why it's a deterrent rather than real security.
- `.admin.json` is **not committed** to git (see `.gitignore`) — every
  clone or deployment needs its own password set before the editor will
  accept anything. `.admin.example.json` is committed instead, showing the
  expected shape.
- Once unlocked, the gate stays open for the rest of that browser tab's
  life (`sessionStorage`), so a student doesn't have to re-type the
  password on every editor action within one session, but it re-locks when
  the tab closes.

### Setting the password

A helper script hashes the password for you — you never need to compute a
SHA-256 hash by hand:

```bash
npm run set-admin-password -- <your-new-password>
```

This writes `.admin.json`:

```json
{
  "passwordHash": "13d9ba8e6048a2b8131e8092bb270e6b7a97ce375169a96ad5e6e379d57ea27a"
}
```

Restart `npm run dev` (or rebuild with `npm run build` for a production
deployment) for the change to take effect, since the hash is read in at
build time, not at runtime.

### First-time setup on a fresh clone or new deployment

1. `npm install`
2. `npm run set-admin-password -- <choose-a-password>`
3. `npm run dev` (or `npm run build` for production)

Without step 2, `.admin.json` doesn't exist and the editor has nothing to
check the typed password against, so set it before relying on the gate.

## Teaching notes

Cloudburst is designed to run as a short, low-stakes starter or plenary
activity rather than a full lesson in itself — a typical game is 10
puzzles and takes 5-10 minutes.

### Running it with a class

- Each student plays solo on their own machine; there's no login, teams or
  shared leaderboard in this version (see `design.md` section 1). Personal
  bests are kept per pack in that browser's local storage, so a student
  returning to the same machine can see if they beat their own record.
- No backend is required for gameplay — point students at the built site
  (or a locally running `npm run dev` instance on the classroom network)
  and they can start playing immediately, no accounts to create.
- Pick a pack that matches the lesson: the seven Computing packs are split
  by subject area (Programming & Algorithms, Web/Databases & Data,
  Networking, Hardware & Systems, Cyber Security, Project/Design/Testing,
  Digital Society & Emerging Tech) so you can draw on just the topic
  you've been teaching rather than a single 500-term grab-bag. Films,
  Books and Superheroes work well as an icebreaker or end-of-term filler.
- Mute is available and persists per browser, for shared classroom
  speakers or students who'd rather play silently.

### How a round works, from a student's point of view

1. Category shown, 3-2-1 countdown.
2. Clue words appear one at a time, each bigger and more revealing than the
   last.
3. **Space bar** (or the on-screen **Guess** button) buzzes in and stops
   the clock — useful on touchscreens or for anyone who finds the
   keyboard shortcut awkward.
4. They have a time-limited answer box to type the answer and press Enter.
5. Faster, earlier buzzes score more; a wrong guess costs a penalty but
   lets them keep playing the same puzzle rather than losing the round
   outright.
6. A large, full-screen correct/wrong indicator (colour, icon and sound,
   not colour alone) confirms the result, so it's clear even to a student
   glancing up from their own screen or who is deaf/hard of hearing.

### Accessibility, already built in

- Every interactive element has a visible keyboard focus ring and is fully
  operable by keyboard (`Tab`, `Space`, `Enter`) — no mouse required.
- Correct/wrong results are never shown by colour alone: there's always an
  icon, text and (unless muted) a distinct sound.
- Text and UI contrast meets 4.5:1 (normal text) / 3:1 (large text, UI
  borders), checked against the actual rendered colours, not just the
  design tokens in isolation.
- `prefers-reduced-motion` is respected for decorative animation (the
  confetti burst, card hover effects), but the answer countdown bar stays
  visible and accurate even in reduced-motion mode, since for that element
  the animation *is* the information a student needs to see, not just
  decoration.
- Screen readers get an `aria-live` announcement each time a new clue word
  appears, and the correct/wrong overlay is announced immediately
  (`aria-live="assertive"`).

### Building your own pack for a specific lesson

Use the editor at `/editor` (password-protected, see above) to build a
pack from scratch, copy and adapt an existing one, or import a `.json`
file a colleague has shared. Export validates the pack first, so you
can't accidentally hand out a pack with a puzzle that gives away its own
answer or has too few clue words. See [CONTENT.md](CONTENT.md) for the
exact schema if you'd rather hand-edit the JSON directly.

## Deployment

```bash
npm run build
```

Upload the contents of `dist/` to an Apache host (e.g. Hostinger or
DreamHost) as a static site. `public/.htaccess` is copied into `dist/` and
blocks `.config.json`/`.admin.json`-style config files from being served
while falling back to `index.html` for client-side routes. Remember to run
`npm run set-admin-password -- <password>` and rebuild before deploying,
since `.admin.json` is never committed and won't exist on a fresh checkout
or CI build.

## Licence

Released under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0
International (CC BY-NC-SA 4.0)**.

In brief: you may share and adapt this work if you give credit and note any
changes, for non-commercial use only, and adaptations must carry the same
licence. This summary is not a substitute for the full terms:
<https://creativecommons.org/licenses/by-nc-sa/4.0/>

Film, book and superhero names used as puzzle answers remain the property
of their respective owners.
