/*
 * One entry per menu item. Ids are never shared between the three TMDB entity types:
 *   providers - watch provider ids (region dependent), `names` is the fallback when an id is gone
 *   networks  - TV network ids (series only)
 *   companies - production company ids (movies; series too when kind is 'studio')
 * kind: 'service' has a regional catalogue; 'network' and 'studio' only have the "origin" one.
 * Networks and companies were checked against the TMDB daily id exports of 2026-12-28.
 */
export const PLATFORMS = [
    { id: 'netflix', title: 'Netflix', kind: 'service', badge: 'N', enabled: true, providers: [8], names: ['netflix'], networks: [213], companies: [178464, 185004, 145174, 171251],
        rows: ['netflix_originals', 'korean', 'crime_docs', 'reality', 'anime', 'standup'] },
    { id: 'disney', title: 'Disney+', kind: 'service', badge: 'D+', enabled: true, providers: [337], names: ['disney plus', 'disney+'], networks: [2739], companies: [2, 3, 6125, 420, 1],
        rows: ['disney_animation', 'pixar', 'marvel', 'lucasfilm', 'natgeo', 'disney_junior', 'disney_classic'] },
    { id: 'hbomax', title: 'HBO Max', kind: 'service', badge: 'MAX', enabled: true, providers: [1899], names: ['hbo max', 'max'], networks: [49, 3186], companies: [7429, 3268, 14914, 158691],
        rows: ['hbo_series', 'dc', 'warner', 'cartoon_network', 'adult_swim', 'crime_drama', 'miniseries'] },
    { id: 'apple', title: 'Apple TV+', kind: 'service', badge: 'tv+', enabled: true, providers: [350], names: ['apple tv plus', 'apple tv+'], networks: [2552], companies: [194232],
        rows: ['apple_series', 'apple_movies'] },
    { id: 'prime', title: 'Prime Video', kind: 'service', badge: 'PV', enabled: true, providers: [119, 9], names: ['amazon prime video'], networks: [1024], companies: [20580, 210099],
        rows: ['amazon_originals', 'superheroes', 'fantasy'] },
    { id: 'paramount', title: 'Paramount+', kind: 'service', badge: 'P+', enabled: true, providers: [531, 2303, 2616], names: ['paramount plus', 'paramount+', 'paramount plus premium', 'paramount plus essential'], networks: [4330, 1709], companies: [4, 314668],
        rows: ['nickelodeon', 'nick_jr', 'showtime'] },
    { id: 'hulu', title: 'Hulu', kind: 'service', badge: 'h', providers: [15], names: ['hulu'], networks: [453], companies: [] },
    { id: 'peacock', title: 'Peacock', kind: 'service', badge: 'P', providers: [386, 387], names: ['peacock premium', 'peacock premium plus', 'peacock'], networks: [3353], companies: [] },
    { id: 'skyshowtime', title: 'SkyShowtime', kind: 'service', badge: 'SKY', providers: [1773], names: ['skyshowtime'], networks: [5944], companies: [] },
    { id: 'discovery', title: 'Discovery+', kind: 'service', badge: 'd+', providers: [520, 524], names: ['discovery+', 'discovery plus'], networks: [4353, 64], companies: [] },
    { id: 'crunchyroll', title: 'Crunchyroll', kind: 'service', badge: 'CR', providers: [283], names: ['crunchyroll'], networks: [1112], companies: [], rows: ['anime'] },
    { id: 'mubi', title: 'MUBI', kind: 'service', badge: 'MU', providers: [11], names: ['mubi'], networks: [8303], companies: [204957], rows: ['european'] },

    { id: 'megogo', title: 'MEGOGO', kind: 'service', badge: 'MG', providers: [], names: ['megogo'], networks: [4136, 8715], companies: [124488], limited: true },
    { id: 'sweettv', title: 'SWEET.TV', kind: 'service', badge: 'SW', providers: [], names: ['sweet.tv', 'sweet tv'], networks: [8681], companies: [], limited: true },
    { id: 'kyivstar', title: 'Київстар ТБ', kind: 'service', badge: 'КС', providers: [], names: ['kyivstar tv', 'kyivstar', 'київстар тб'], networks: [8582, 9444, 8745], companies: [], limited: true },
    { id: 'takflix', title: 'Takflix', kind: 'service', badge: 'TF', providers: [], names: ['takflix'], networks: [5856], companies: [211083], limited: true },
    { id: 'netflix_ua', title: 'NETFLIX Україна', kind: 'service', badge: 'N', providers: [8], names: ['netflix'], networks: [213], companies: [178464, 185004, 145174, 171251], region: 'UA', rows: ['ukrainian', 'netflix_originals'] },

    { id: 'bbc', title: 'BBC', kind: 'network', badge: 'BBC', networks: [4, 332, 3, 100, 1155], companies: [288, 3324, 80893], rows: ['british'] },
    { id: 'natgeo', title: 'National Geographic', kind: 'network', badge: 'NG', networks: [43, 1043], companies: [7521, 114038, 189457], rows: ['nature'] },
    { id: 'cartoonnetwork', title: 'Cartoon Network', kind: 'network', badge: 'CN', networks: [56], companies: [7899] },
    { id: 'nickelodeon', title: 'Nickelodeon', kind: 'network', badge: 'NI', networks: [13, 35], companies: [2348, 4859], rows: ['nick_jr'] },
    { id: 'adultswim', title: 'Adult Swim', kind: 'network', badge: 'AS', networks: [80], companies: [], rows: ['adult_animation'], nokids: true },
    { id: 'dreamworks', title: 'DreamWorks', kind: 'studio', badge: 'DW', networks: [], companies: [521, 42141] },
    { id: 'pixar', title: 'Pixar', kind: 'studio', badge: 'PX', networks: [], companies: [3] },
    { id: 'marvel', title: 'Marvel', kind: 'studio', badge: 'MV', networks: [], companies: [420, 7505, 38679, 13252] },
    { id: 'dc', title: 'DC', kind: 'studio', badge: 'DC', networks: [], companies: [9993, 128064, 184898] },
    { id: 'hbo', title: 'HBO (мережа)', kind: 'network', badge: 'HBO', networks: [49], companies: [7429, 3268, 14914], nokids: true },
    { id: 'amc', title: 'AMC', kind: 'network', badge: 'AMC', networks: [174], companies: [], nokids: true },
    { id: 'fx', title: 'FX', kind: 'network', badge: 'FX', networks: [88, 1035], companies: [15990], nokids: true },
    { id: 'showtime', title: 'Showtime (мережа)', kind: 'network', badge: 'SHO', networks: [67], companies: [4343], nokids: true }
]

export function platformById(id) {
    return PLATFORMS.filter(p => p.id === id)[0]
}
