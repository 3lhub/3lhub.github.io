# Розробка StreamHub

[English](CONTRIBUTING.md) · **Українська**

```bash
npm ci
npm run build    # dist/streamhub.js
npm test         # модульні тести
npm run check    # збірка, тести, перевірка ES5, ключів і розміру
```

Сценарії в справжній Lampa (потрібен Google Chrome):

```bash
git clone --depth 1 https://github.com/yumata/lampa tests/e2e/.lampa
npm run e2e                                  # відповіді TMDB імітовано
node tests/e2e/live.mjs netflix,disney       # жива мережа, перегляд результатів
```

## Нова платформа

Додайте запис у `src/config/platforms.js`:

```js
{ id: 'example', title: 'Example', kind: 'service', badge: 'EX', providers: [123], names: ['example'], networks: [456], companies: [789] }
```

- `providers`, `networks` і `companies` є різними сутностями TMDB, їхні ID не взаємозамінні.
- ID мереж і студій звіряйте з щоденними експортами TMDB: `https://files.tmdb.org/p/exports/tv_network_ids_ММ_ДД_РРРР.json.gz` та `production_company_ids_…`.
- ID сервісу видно в «Налаштування» → StreamHub → «Діагностика» після ввімкнення платформи.
- Жодна назва не може бути частиною іншої: Lampa шукає пункти меню за входженням тексту. Це перевіряє тест.
- Якщо даних обмаль, поставте `limited: true` і не вмикайте платформу за замовчуванням.

## Нова добірка

Додайте запис у `src/config/collections.js`, а його `id` за потреби в `rows` платформи:

```js
{ id: 'westerns', title: 'Вестерни', group: 'genre', ttl: 'genre', specs: [movie({ with_genres: '37' })] }
```

Кома в параметрах TMDB означає «і», вертикальна риска «або»; в одному параметрі їх не змішують. Для дітей обов’язкове поле `verify: 'age:…'`. Не використовуйте `certification.lte`: він пропускає фільми без рейтингу.

Додайте англійську й російську назви в `collections` у `src/locales/en.js` та `ru.js`, потім запустіть `npm run docs` і `npm run check`.

Тексти інтерфейсу лежать у `src/locales`; тест перевіряє, що кожен рядок є трьома мовами. Назви в `src/config` українські.

Документація ведеться двома мовами: англійська основна, українська у файлах `*.uk.md`. Змінюйте обидві.
