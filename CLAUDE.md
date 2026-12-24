# CLAUDE.md

Project: CloudBurst
Audience: 16-19 year old FE students: Level 2 Foundation, Level 3 BTec, Level 3 T-Level / staff / public / personal
Stack: React + Vite + JavaScript, PHP REST API in /api, MySQL, Axios.
Host: Hostinger

## Design brief

Mood: Playful, blocky design, bright colours
Reference sites: www.toolsforteaching.co.uk (colours not layout)
Avoid: generic purple gradients, glassmorphism everywhere, centred hero with three cards, emoji as icons, drop shadows on everything.

## Skills to use for UI work

* frontend-design: before building or restyling any screen
* design:design-system: when adding tokens or components
* design:accessibility-review: before calling any screen finished

## CSS rules

* One stylesheet: `src/index.css`. No inline styles unless a value is truly dynamic (e.g. a computed width).
* No CSS-in-JS, no utility framework unless I ask.
* All colours, spacing, radii, shadows and font sizes are CSS variables in `:root`. No hardcoded hex values elsewhere.
* Class names: lowercase, hyphenated, BEM-ish (`card`, `card-title`, `card--active`).
* Mobile first. Breakpoints: 600px, 900px, 1200px.
* Use flexbox or grid, but flexbox is most preferred. No fixed pixel heights on text containers.
* Respect `prefers-reduced-motion` and `prefers-color-scheme`.

## Design tokens (edit to taste)

**Note (this project):** the starting template below was replaced with a
flat, high-contrast poster style (cream paper, solid colour blocks, black
ink, hard offset shadows, no gradients or blur) after a mid-build design
review. The actual tokens live in `src/index.css`; the values below are
the template defaults, kept here only as a record of where this started.

```css
:root {
  /* Colour */
  --colour-bg: #f7f7f5;
  --colour-surface: #ffffff;
  --colour-text: #1d1f23;
  --colour-text-muted: #5b6068;
  --colour-primary: #1f5fbf;
  --colour-primary-hover: #174a96;
  --colour-accent: #e07a1f;
  --colour-success: #2e7d32;
  --colour-warning: #b26a00;
  --colour-danger: #b3261e;
  --colour-border: #d9dbe0;

  /* Type */
  --font-body: "Trebuchet MS", system-ui, sans-serif;
  --font-code: "Courier New", monospace;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.75rem;
  --text-2xl: 2.5rem;
  --line-height: 1.55;

  /* Space (4px scale) */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;

  /* Shape and depth */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.08);
  --shadow-md: 0 4px 12px rgb(0 0 0 / 0.1);

  /* Motion */
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --duration-fast: 120ms;
  --duration-base: 200ms;
}
```

## Branding

* Copy C:\Users\simonrundell\OneDrive - Exeter College\Development\cmFloatAd.jsx to /src and import to App.jsx to be visible on every page. If the component is already there, I have added it manually, so leave as is.
* Copy C:\Users\simonrundell\OneDrive - Exeter College\Development\CC_BY_NC_SA.png into the public folder and use wherever a reference to the Creative Commons License is displayed or mentioned (especially in the footer of the app)
* Copy C:\Users\simonrundell\OneDrive - Exeter College\Development\BuyMeACoffee.png into the public folder and use under an attribution to Simon Rundell as the author. It should link to https://buymeacoffee.com/simonrundell
* During initial scaffolding I usually add a favicon.png to the public folder. This should be the App icon and should be used in the App Title and the browser bar: <link rel="icon" type="image/png" href="/favicon.png" />

**Note (this project):** the branding source files above live at `E:\cmFloatAd.jsx`, `E:\CC_BY_NC_SA.png` and `E:\BuyMeACoffee.png` on this machine, not under the OneDrive path. Use the `E:\` copies for CloudBurst.

## Database and PHP Backend (When needed)

* Tables, views and indexes should be prefixed with a 2 or 3 letter prefix plus underscore (ie bh_<name> or mwb_<name>) in case we need to share databases on our webhosts
* JWT Security preferred unless otherwise indicated.
* Every PHP API project must have a shared api/cors.php file that is included at the top of every endpoint (never inline CORS headers). The cors.php pattern reflects the exact localhost:PORT origin back to the browser so Vite's dev server is accepted on any port, and handles OPTIONS preflight. Example:

    require_once __DIR__ . '/cors.php';  // always first

    require_once __DIR__ . '/db.php';

* The cors.php file should:

  * Echo back the request Origin header when it matches localhost on any port
  * Set Content-Type: application/json; charset=utf-8
  * Set Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
  * Set Access-Control-Allow-Headers: Authorization, Content-Type
  * Return HTTP 200 and exit() for OPTIONS preflight requests

* For each application, an .htaccess file is required to ensure that there appropriate fallback on refresh. Please use the following in the root .htaccess file:
* Hostinger uses MariaDB,
* Every foreign key constraint must have an explicit, globally unique name in the form fk_<table>_<column> (for example CONSTRAINT `fk_bh_admins_created_by`). InnoDB requires constraint names to be unique across the whole database, not just per table. Exports from Navicat and similar tools auto-name constraints `1`, `2` and so on, and reuse those names in every table, so the import fails on the second table with errno 121 "Duplicate key on write or update". Apply this rule in all schema files, migrations and seed scripts, and rename any numbered constraints before an SQL file goes to a host such as Hostinger. Also check that dump files wrap the inserts in SET FOREIGN_KEY_CHECKS=0 and 1, and that the collation exists on the target server. utf8mb4_uca1400_ai_ci needs MariaDB 11.4 or later, so use utf8mb4_unicode_ci when the target is older or unknown.

```apache
RewriteEngine On

# Let real files/directories (including /api/*) resolve normally.
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Everything else falls back to index.html so React Router can handle
# client-side routes (e.g. a hard refresh).
RewriteRule ^ index.html [L]
```

* Please ensure that .htaccess is configured so that .config.json is never exposed to the browser in either the api or root directories.

## Accessibility minimums

* Text contrast 4.5:1, large text and UI borders 3:1.
* Visible focus ring on every interactive element. Never `outline: none` without a replacement.
* Touch targets at least 44x44px.
* Every input has a label. Every image has alt text or is marked decorative.
* Fully keyboard operable. Test with Tab before finishing.
* Never rely on colour alone to show state.

## Layout and component habits

* Max content width 70ch for reading text, 1200px for app shells.
* Consistent vertical rhythm: use spacing tokens only.
* Buttons: one primary per view. Secondary is outlined. Destructive uses danger colour plus confirmation.
* Empty, loading and error states are designed for every list and form.
* Forms: labels above inputs, inline validation messages, clear submit state.
* Password: small eye at right hand side to reveal password

## Code conventions

* JavaScript, not TypeScript.
* JSDoc on every component, hook and function. PHPDoc in /api.
* Structure follows `npm create vite@latest`. React in root, backend in /api.
* API calls via Axios to PHP endpoints. Config read from `.config.json`, never exposed to the browser.
* Run `npx -y react-doctor@latest install` when a new project is created.
* Local development uses Laragon (Apache on localhost:80) for PHP and MySQL. Vite handles only the React frontend on its own dev port. No Vite proxy is required. If Port 5173 is currently in use, it signifies that the Laragon instance is already running. Please use this to test the system rather than trying, killing the process and starting your own to test.

## Commiting to Git

* Commit locally, initing git if it does not exist.
* I prefer to push manually, and will have set up the remote repo before I do that
* Before commiting, please ensure you undertake an update of README.md and PROGRESS.md as well as a patch level increment in package.json unless you think it is a significant enough development to warrant a more major version number increment

## Workflow

1. Before styling, state the design direction in two or three sentences and wait for a nod if the screen is new.
2. Build with tokens first, components second, pages last.
3. Smoke test only. I will run the other tests myself.
4. After UI changes, run the accessibility-review skill and list fixes. Do not apply large redesigns unasked.
5. Show a screenshot or describe the result at 375px and 1280px widths.

When committing to GitHub ensure that Claude does not credit itself as a co-author of the app.

## Licence

Released under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0). You may share and adapt the work with credit, for non-commercial use only, and adaptations must carry the same licence. Full terms: https://creativecommons.org/licenses/by-nc-sa/4.0/ Please also include the CC graphic appropriate to the licence
