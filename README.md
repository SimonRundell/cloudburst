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

## Getting started

```bash
npm install
npm run dev
```

Local development uses Laragon (Apache on `localhost:80`) if a PHP/MySQL
backend is added later; for now this is a static front end with JSON puzzle
packs under `public/packs/`.

## Content

Three packs ship out of the box: Christmas Films (15 puzzles), Books (15)
and Computing Starter (8), proving the same engine runs a revision pack
with no code changes. See [CONTENT.md](CONTENT.md) for every puzzle's
answer and clue words, or `/editor` in the app to create or edit packs.

## Deployment

```bash
npm run build
```

Upload the contents of `dist/` to an Apache host (e.g. Hostinger or
DreamHost) as a static site. `public/.htaccess` is copied into `dist/` and
blocks `.config.json` from being served while falling back to `index.html`
for client-side routes.

## Licence

Released under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0
International (CC BY-NC-SA 4.0)**.

In brief: you may share and adapt this work if you give credit and note any
changes, for non-commercial use only, and adaptations must carry the same
licence. This summary is not a substitute for the full terms:
<https://creativecommons.org/licenses/by-nc-sa/4.0/>

Film and book titles used as puzzle answers remain the property of their
owners.
