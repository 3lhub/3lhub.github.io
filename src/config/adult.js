/*
 * Rules of the 18+ section. It lists TMDB records of films made for adults; nothing here plays or links to video.
 * Anything that hints at minors, incest, violence or animals is excluded twice: by keyword ids in the request and by words
 * in the titles, description and keywords of every single film. Animation is excluded as a whole.
 */
export const EXCLUDED_KEYWORDS = [2337, 2087, 6270, 516, 704, 570, 11161, 10809, 18068, 33841, 33910, 41172, 156777, 159818, 160089, 169618, 171341,
    180487, 222303, 295124, 296608, 330893, 332173, 342470, 350689, 351386, 354897, 355253, 361959, 390054, 198385, 210024, 161919, 272027]

const WORDS = [
    'teen\\w*', 'minors?', 'under ?age\\w*', 'child\\w*', 'kids?', 'school\\w*', 'high ?school\\w*', 'students?', 'pupils?', 'loli\\w*', 'shota\\w*', 'jail ?bait', 'barely legal',
    'young (?:girl|boy)s?', 'little (?:girl|boy)s?', 'pre-?teen\\w*', 'adolesc\\w*', 'incest\\w*', 'step ?(?:daughter|son|sister|brother)s?', 'rape\\w*', 'raping', 'forced', 'non-?consen\\w*',
    'pa?edo\\w*', 'bestial\\w*', 'zoophil\\w*', 'coleg\\w*', 'escolar\\w*', 'ecoli[eè]re\\w*', 'lyc[eé]e\\w*', 'sch[uü]l\\w*', 'babysitters?'
]
const LATIN = new RegExp('(?:^|[^a-z])(?:' + WORDS.join('|') + ')(?:[^a-z]|$)', 'i')
const OTHER = /女子校生|女子高生|女学生|少女|制服|школ|неповноліт|несовершеннолет|підліт|подрост|дитяч|детск|дитин|дочк|інцест|инцест|зґвалт|изнасил/i

export function isForbidden(texts) {
    return (texts || []).some(text => LATIN.test(text || '') || OTHER.test(text || ''))
}
