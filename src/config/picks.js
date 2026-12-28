/*
 * The "Добірки" section: collections that do not depend on a platform. Names of other languages are in src/locales.
 * Franchises are TMDB collections (films only); ids were checked against the collection_ids export of 2026-12-28.
 */
export const FRANCHISES = [
    { id: 'potter', title: 'Гаррі Поттер і Фантастичні звірі', collections: [1241, 435259] },
    { id: 'rings', title: 'Володар перснів і Гобіт', collections: [119, 121938] },
    { id: 'starwars', title: 'Зоряні війни', collections: [10] },
    { id: 'avengers', title: 'Месники та їхні герої', collections: [86311, 131292, 131295, 131296, 284433] },
    { id: 'spider', title: 'Людина-павук', collections: [556, 125574, 531241, 573436] },
    { id: 'batman', title: 'Бетмен', collections: [120794, 263] },
    { id: 'xmen', title: 'Люди Ікс', collections: [748] },
    { id: 'bond', title: 'Джеймс Бонд', collections: [645] },
    { id: 'mission', title: 'Місія неможлива', collections: [87359] },
    { id: 'fast', title: 'Форсаж', collections: [9485] },
    { id: 'jurassic', title: 'Парк Юрського періоду', collections: [328] },
    { id: 'pirates', title: 'Пірати Карибського моря', collections: [295] },
    { id: 'indiana', title: 'Індіана Джонс', collections: [84] },
    { id: 'future', title: 'Назад у майбутнє', collections: [264] },
    { id: 'matrix', title: 'Матриця', collections: [2344] },
    { id: 'godfather', title: 'Хрещений батько', collections: [230] },
    { id: 'terminator', title: 'Термінатор', collections: [528] },
    { id: 'alien', title: 'Чужий', collections: [8091] },
    { id: 'rocky', title: 'Роккі та Крід', collections: [1575, 553717] },
    { id: 'wick', title: 'Джон Уік', collections: [404609] },
    { id: 'hunger', title: 'Голодні ігри', collections: [131635, 1701563] },
    { id: 'dune', title: 'Дюна', collections: [726871] },
    { id: 'knives', title: 'Ножі наголо', collections: [722971] },
    { id: 'homealone', title: 'Сам удома', collections: [9888] },
    { id: 'toystory', title: 'Історія іграшок', collections: [10194], kids: true },
    { id: 'shrek', title: 'Шрек і Кіт у чоботях', collections: [2150, 94602], kids: true },
    { id: 'iceage', title: 'Льодовиковий період', collections: [8354], kids: true },
    { id: 'madagascar', title: 'Мадагаскар', collections: [14740], kids: true },
    { id: 'cars', title: 'Тачки', collections: [87118], kids: true },
    { id: 'panda', title: 'Кунг-фу Панда', collections: [77816], kids: true },
    { id: 'minions', title: 'Нікчемний я та Посіпаки', collections: [86066, 544669], kids: true },
    { id: 'dragon', title: 'Як приборкати дракона', collections: [89137], kids: true },
    { id: 'frozen', title: 'Крижане серце', collections: [386382], kids: true },
    { id: 'lionking', title: 'Король Лев', collections: [94032], kids: true },
    { id: 'moana', title: 'Ваяна', collections: [1241984], kids: true },
    { id: 'zootopia', title: 'Зоотрополіс', collections: [1084247], kids: true },
    { id: 'paddington', title: 'Пригоди Паддінгтона', collections: [488924], kids: true }
]

export const TOPICS = [
    { id: 'true', title: 'На реальних подіях', keywords: '9672', votes: 150 },
    { id: 'books', title: 'За книгами', keywords: '818|246466', votes: 150 },
    { id: 'games', title: 'За відеоіграми', keywords: '41645', votes: 50 },
    { id: 'timetravel', title: 'Подорожі в часі', keywords: '4379', votes: 150 },
    { id: 'heist', title: 'Пограбування', keywords: '10051', votes: 150 },
    { id: 'mafia', title: 'Мафія та гангстери', keywords: '10391|3149', votes: 150 },
    { id: 'spies', title: 'Шпигуни', keywords: '470', votes: 150 },
    { id: 'apocalypse', title: 'Постапокаліпсис і антиутопії', keywords: '4458|4565', votes: 150 },
    { id: 'survival', title: 'Виживання', keywords: '10349', votes: 150 },
    { id: 'ww2', title: 'Друга світова війна', keywords: '1956', votes: 150 },
    { id: 'biography', title: 'Біографії', keywords: '5565', votes: 150 },
    { id: 'whodunit', title: 'Хто вбивця?', keywords: '12570', votes: 50 },
    { id: 'twist', title: 'З несподіваним фіналом', keywords: '275311', votes: 50 },
    { id: 'sport', title: 'Про спорт', keywords: '6075', votes: 150 },
    { id: 'cooking', title: 'Про кухню та кухарів', keywords: '1918|18293', votes: 50 },
    { id: 'medical', title: 'Про лікарів', keywords: '208788|11612', votes: 50 },
    { id: 'martial', title: 'Бойові мистецтва', keywords: '779', votes: 150 },
    { id: 'vampires', title: 'Вампіри', keywords: '3133', votes: 150 },
    { id: 'road', title: 'Дорожні пригоди', keywords: '7312', votes: 150 },
    { id: 'growing', title: 'Про дорослішання', keywords: '10683', votes: 150 }
]

export const DECADES = [2010, 2000, 1990, 1980, 1970]
