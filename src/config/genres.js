// TMDB uses different genre ids for movies and series, so filters work with these keys.
export const GENRES = [
    { key: 'animation', title: 'Анімація', movie: 16, tv: 16 },
    { key: 'kids', title: 'Дитячі', movie: null, tv: 10762 },
    { key: 'family', title: 'Сімейні', movie: 10751, tv: 10751 },
    { key: 'scifi', title: 'Фантастика', movie: 878, tv: 10765 },
    { key: 'fantasy', title: 'Фентезі', movie: 14, tv: 10765 },
    { key: 'adventure', title: 'Пригоди', movie: 12, tv: 10759 },
    { key: 'action', title: 'Бойовики', movie: 28, tv: 10759 },
    { key: 'comedy', title: 'Комедії', movie: 35, tv: 35 },
    { key: 'drama', title: 'Драми', movie: 18, tv: 18 },
    { key: 'thriller', title: 'Трилери', movie: 53, tv: null },
    { key: 'mystery', title: 'Детективи', movie: 9648, tv: 9648 },
    { key: 'crime', title: 'Кримінал', movie: 80, tv: 80 },
    { key: 'horror', title: 'Жахи', movie: 27, tv: null },
    { key: 'romance', title: 'Романтика', movie: 10749, tv: null },
    { key: 'history', title: 'Історичні', movie: 36, tv: null },
    { key: 'war', title: 'Воєнні', movie: 10752, tv: 10768 },
    { key: 'documentary', title: 'Документальні', movie: 99, tv: 99 },
    { key: 'music', title: 'Музика', movie: 10402, tv: null },
    { key: 'western', title: 'Вестерни', movie: 37, tv: 37 },
    { key: 'reality', title: 'Реаліті-шоу', movie: null, tv: 10764 }
]

export function genreByKey(key) {
    return GENRES.filter(g => g.key === key)[0]
}
