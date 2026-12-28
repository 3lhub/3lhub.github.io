import { label } from '../locales/index.js'

// Regions offered in every picker. The full list comes from TMDB at runtime (services/providers.js).
export const MAIN_REGIONS = ['UA', 'US', 'GB', 'PL', 'DE', 'ES', 'FR']

/*
 * The widest catalogue: TMDB ignores the provider filter without a country, so several countries are read and merged.
 * Chosen for size and variety; weak TVs use the first three.
 */
export const WIDE = 'ALL'
export const WIDE_REGIONS = ['US', 'GB', 'DE', 'PL', 'UA', 'FR', 'JP']

export const REGION_NAMES = {
    ALL: 'Максимум країн',
    UA: 'Україна', US: 'США', GB: 'Велика Британія', PL: 'Польща', DE: 'Німеччина', ES: 'Іспанія', FR: 'Франція',
    AR: 'Аргентина', AT: 'Австрія', AU: 'Австралія', BE: 'Бельгія', BG: 'Болгарія', BR: 'Бразилія', CA: 'Канада',
    CH: 'Швейцарія', CZ: 'Чехія', DK: 'Данія', EE: 'Естонія', FI: 'Фінляндія', GR: 'Греція', HR: 'Хорватія',
    HU: 'Угорщина', IE: 'Ірландія', IN: 'Індія', IT: 'Італія', JP: 'Японія', KR: 'Південна Корея', LT: 'Литва',
    LV: 'Латвія', MD: 'Молдова', MX: 'Мексика', NL: 'Нідерланди', NO: 'Норвегія', NZ: 'Нова Зеландія',
    PT: 'Португалія', RO: 'Румунія', RS: 'Сербія', SE: 'Швеція', SI: 'Словенія', SK: 'Словаччина', TR: 'Туреччина'
}

export function regionName(code) {
    return label('regions', code, REGION_NAMES[code] || code)
}

export const COUNTRIES = ['UA', 'US', 'GB', 'KR', 'JP', 'FR', 'DE', 'ES', 'IT', 'PL', 'CA', 'AU', 'DK', 'SE', 'NO', 'TR', 'IN', 'BR', 'MX']

export const LANGUAGES = {
    uk: 'Українська', en: 'Англійська', ko: 'Корейська', ja: 'Японська', fr: 'Французька', de: 'Німецька',
    es: 'Іспанська', it: 'Італійська', pl: 'Польська', da: 'Данська', sv: 'Шведська', no: 'Норвезька',
    tr: 'Турецька', pt: 'Португальська', hi: 'Гінді', zh: 'Китайська'
}

// Countries counted as European in the "Європейське кіно" collection.
export const EUROPE = 'FR|DE|IT|ES|PL|DK|SE|NO|FI|NL|BE|AT|CH|CZ|PT|GR|IE|IS|HU|RO|UA|EE|LV|LT'
