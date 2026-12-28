# Lampa StreamHub

Plugin for Lampa 3.x: streaming catalogues in the side menu. Metadata only, no playback. The UI follows Lampa's language: uk, en, ru, otherwise en. Docs are bilingual: English is the main one, Ukrainian lives in `*.uk.md` and `site/uk.html`; change both. Code, comments and commits are English.

## Commands
- `npm run check`: build, unit tests, dist guard. Run before every commit.
- `npm run e2e`: remote-control scenarios in the real Lampa build (needs Chrome and `tests/e2e/.lampa` or `LAMPA_DIR`), TMDB mocked.
- `node tests/e2e/live.mjs <ids>`: same with the real network; `ALL_ROWS=1` loads every row, `LAMPA_STORAGE='{...}'` presets storage.
- `npm run site`: GitHub Pages into `_site`.

## Structure
- `src/config`: data only. Platforms, collections, genres, regions, age ratings.
- `src/core`: storage (prefix `streamhub_`), cache (own IndexedDB), api (queue, retries, 429, stale answers), compatibility.
- `src/services`: `query.js` builds discover requests (pure), `collections.js` reads pages, `providers.js` confirms provider ids per region, `preferences.js` user choices, `custom.js` validation of custom collections and import.
- `src/components`: `platform.js` (rows, also "Дітям"), `catalog.js` (grid), `toolbar.js`, `menu.js`, `settings.js`, `filters.js`, `dialogs.js`, `guard.js` (PIN for 18+).

## Rules
- Screens use `Lampa.Maker`; `InteractionMain`/`InteractionCategory` are deprecated since 3.0. Minimum `app_digital` is 300.
- The TMDB key comes from `Lampa.TMDB.key()` at runtime. Never put a key in the repository or extract Lampa's key for scripts.
- Output is ES5 without polyfills: no Promise, Object.assign, Array.from and the like in `src` (`scripts/check-dist.mjs` guards it). Imports need the `.js` extension.
- CSS classes start with `streamhub-`, storage keys with `streamhub_`. The only foreign key written is Lampa's `menu_sort`, through `placeNames`.
- No interface text outside `src/locales` and `src/config`. Config names are Ukrainian; show them through `label`, `platformName`, `collectionName`, `genreName`, `regionName`. Every string needs all three languages (tests/locales.test.js).
- Store only differences from defaults, so updates can change defaults.
- Activity fields start with `sh_` and must be JSON-serialisable: Lampa saves and recreates activities.
- Region `ALL` ("Максимум країн") merges `WIDE_REGIONS` plus the platform's networks. TMDB ignores `with_watch_providers` without `watch_region` and returns its whole database, so never drop the region.
- `config/picks.js`: franchises (TMDB collection ids, check against the `collection_ids` export) and topics of the "Добірки" section. Such collections have `section: 'picks'` and run with the source mode `any`, without a platform or region.
- `config/kids.js` holds hand-picked ids by age; check new ones against the `tv_series_ids` daily export.
- Project address lives only in `package.json` (`homepage`, `repository`).
- Never switch the region silently, never show an API error as an empty list.
- Kids: every title passes `verify: 'age:…'`; unrated means hidden. `certification.lte` lets unrated films through, do not use it.
- Russian content (`isRussian`) is hidden by default. Film lists have no country, so Russian-language films are looked up one by one.
- 18+ section: only collections with `adult: true` may send `include_adult=true`. Both screens check `guard.allowed()`; the switch stays out of export and import. The exclusions in `config/adult.js` (minors, violence, incest, animals, animation) may be extended, never relaxed. Do not print titles or take screenshots of it in checks.
- Child profiles: Lampa hides plugin menu items itself; do not work around it.

## Lampa facts worth knowing
- The menu is reordered by `menu_sort` with `:contains(name)`: no title may be a substring of another. Names depend on Lampa's language, so `streamhub_menu_language` keeps an order per language.
- `emit('x')` runs all `onX` handlers, but a single `onlyX` replaces them.
- Rows arrive in portions: `resolve(lines)` fills `loaded`, one line is shown per scroll animation.
- Plugins are requested with a random query on every start and cached for offline use, so the stable URL always updates.
- Only `pages_save_total` (5) screens stay alive; `sh_pos` restores the position of destroyed ones.

## Publishing
1. Raise `version` in `package.json` (SemVer) and add a dated section to `CHANGELOG.md` and `CHANGELOG.uk.md`.
2. `npm run check && npm run e2e`, then `node scripts/release.mjs`: copies the build to `releases/<version>/` and updates `releases/stable.json`.
3. Commit, push `main` (Pages: stable from `releases`, beta from sources), push tag `v<version>` (GitHub Release).
- Rollback: set the version in `releases/stable.json` and push. Files in `releases/` are never edited after publishing.

## Known gaps
- Not tested on physical TVs. No audio or subtitle language data in TMDB. 
- "Star Trek" relies on a sparse keyword and is off by default.
