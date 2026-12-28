# Developing StreamHub

**English** · [Українська](CONTRIBUTING.uk.md)

```bash
npm ci
npm run build    # dist/streamhub.js
npm test         # unit tests
npm run check    # build, tests, ES5, key and size checks
```

Scenarios in the real Lampa (Google Chrome is required):

```bash
git clone --depth 1 https://github.com/yumata/lampa tests/e2e/.lampa
npm run e2e                                  # TMDB answers are mocked
node tests/e2e/live.mjs netflix,disney       # real network, prints what is shown
```

## A new platform

Add an entry to `src/config/platforms.js`:

```js
{ id: 'example', title: 'Example', kind: 'service', badge: 'EX', providers: [123], names: ['example'], networks: [456], companies: [789] }
```

- `providers`, `networks` and `companies` are different TMDB entities, and their ids are not interchangeable.
- Check network and studio ids against the TMDB daily exports: `https://files.tmdb.org/p/exports/tv_network_ids_MM_DD_YYYY.json.gz` and `production_company_ids_…`.
- The id of a service is shown in Settings → StreamHub → “Diagnostics” once the platform is on.
- No title may be a part of another one: Lampa finds menu items by containing text. A test checks this.
- If there is little data, set `limited: true` and leave the platform off by default.

## A new collection

Add an entry to `src/config/collections.js` and, if needed, its `id` to `rows` of a platform:

```js
{ id: 'westerns', title: 'Вестерни', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '37' })] }
```

In TMDB parameters a comma means "and", a vertical bar means "or"; one parameter cannot mix them. Kids collections need `verify: 'age:…'`. Do not use `certification.lte`: it lets unrated films through.

Add the English and Russian names to `collections` in `src/locales/en.js` and `ru.js`, then run `npm run docs` and `npm run check`.

Texts of the interface live in `src/locales`; a test checks that every string exists in all three languages. Names in `src/config` are Ukrainian.

The documentation is kept in two languages: English is the main one, Ukrainian lives in `*.uk.md`. Change both.
