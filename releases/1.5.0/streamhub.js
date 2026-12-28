/*! Lampa StreamHub v1.5.0 (stable) | MIT | https://github.com/3lhub/3lhub.github.io */
(function () {
    'use strict';

    // Lampa 3.0 introduced Lampa.Maker, which the plugin's screens are built on.
    var MIN_LAMPA = 300;
    function supported() {
      return Boolean(Lampa.Manifest && Lampa.Manifest.app_digital >= MIN_LAMPA && Lampa.Maker && Lampa.SettingsApi && Lampa.Router);
    }
    function permit() {
      return Lampa.Account && Lampa.Account.Permit || {};
    }
    function isChild() {
      return Boolean(permit().child);
    }

    // Lampa limits profiles up to 14 years to the animation genre (core/api/sources/tmdb.js), so do we.
    function isSmallChild() {
      return Boolean(permit().child_small);
    }

    // Keeps the last messages for the diagnostics screen. Never pass urls with keys here.
    var LIMIT = 30;
    var _entries = [];
    function write$1(level, args) {
      var text = Array.prototype.map.call(args, function (a) {
        return a && a.message || String(a);
      }).join(' ');
      _entries.push({
        time: Date.now(),
        level: level,
        text: text
      });
      if (_entries.length > LIMIT) _entries.shift();
      console[level]('StreamHub', text);
    }
    var logger = {
      info: function info() {
        write$1('log', arguments);
      },
      warn: function warn() {
        write$1('warn', arguments);
      },
      entries: function entries() {
        return _entries.slice();
      }
    };

    // Only streamhub- classes; Lampa's own rules are never overridden globally.
    var CSS = "\n.streamhub-toolbar{display:flex;flex-wrap:wrap;padding:1em 1.5em .4em}\n.streamhub-toolbar .simple-button{margin:0 .7em .5em 0;font-size:1.1em;white-space:nowrap}\n.streamhub-toolbar__label{opacity:.6;margin-right:.4em}\n.streamhub-row .items-line__head{justify-content:flex-start}\n.streamhub-row .items-line__more{margin-left:1.2em}\n.streamhub-no-votes .card__vote{display:none}\n.streamhub-text{font-size:1.2em;line-height:1.5}\n.streamhub-text p{margin:0 0 .7em}\n.streamhub-json{word-break:break-all;font-family:monospace;font-size:.9em;line-height:1.4;max-height:20em;overflow:hidden}\n.streamhub-ico text{font-family:Arial,Helvetica,sans-serif;font-weight:700}\n";

    // Placeholders are filled in by rollup.config.js.
    var VERSION = '1.5.0';
    var CHANNEL = 'stable';
    var DATE$1 = '2026-12-28';
    var REPO = 'https://github.com/3lhub/3lhub.github.io';

    var uk = {
      streams: 'Стрімінги',
      kids: 'Дітям',
      choose_platform: 'Оберіть платформу',
      picks: 'Добірки',
      section: 'Розділ',
      best_year: 'Найкраще {year}',
      best_decade: 'Найкраще {year}-х',
      s_picks_menu: 'Показувати розділ «Добірки»',
      s_picks_d: 'Тренди, найкраще за роками, франшизи й теми незалежно від платформ',
      show_all: 'Показати всі',
      settings: 'Налаштування',
      save: 'Зберегти',
      remove: 'Видалити',
      yes: 'Так',
      no: 'Ні',
      any: 'Будь-який',
      any_f: 'Будь-яка',
      close: 'Закрити',
      enabled: 'Увімкнено',
      disabled: 'Вимкнено',
      up: 'Перемістити вище',
      down: 'Перемістити нижче',
      turn_on: 'Увімкнути',
      turn_off: 'Вимкнути',
      as_general: 'Як у загальних налаштуваннях',
      other_regions: 'Інші регіони…',
      region: 'Регіон',
      mode: 'Каталог',
      sort: 'Сортування',
      filter: 'Фільтри',
      platform: 'Платформа',
      age: 'Вік',
      all_platforms: 'Усі',
      mode_provider: 'Доступно на платформі',
      mode_origin: 'Оригінальні проєкти та мережі',
      mode_provider_descr: 'Фільми й серіали, доступні у вибраній країні за даними JustWatch',
      mode_origin_descr: 'Контент, пов’язаний із телемережею чи студією; доступність у країні не перевіряється',
      origin_short: 'Мережа та студії',
      f_type: 'Тип контенту',
      f_genre: 'Жанр',
      f_year: 'Рік випуску',
      f_year_from: 'Рік: від',
      f_year_to: 'Рік: до',
      f_rating: 'Мінімальний рейтинг',
      f_country: 'Країна виробництва',
      f_lang: 'Мова оригіналу',
      f_runtime: 'Тривалість',
      f_reset: 'Скинути фільтри',
      f_apply: 'Застосувати',
      movies: 'Фільми',
      series: 'Серіали',
      both: 'Фільми та серіали',
      minutes: 'хв',
      upto: 'до',
      from: 'від',
      no_region_title: '{platform}: немає каталогу в регіоні «{region}»',
      no_region_descr: 'За даними TMDB та JustWatch ця платформа тут недоступна. Оберіть інший регіон або перегляньте проєкти її мережі та студій.',
      no_provider_title: '{platform}: немає даних про каталог',
      no_provider_descr: 'TMDB не має списку контенту цієї платформи в жодному регіоні.',
      open_region: 'Каталог: {region}',
      change_region: 'Змінити регіон',
      open_origin: 'Каталог мережі та студій',
      open_provider: 'Каталог платформи',
      empty_title: 'Нічого не знайдено',
      empty_descr: 'За цими умовами TMDB не має результатів. Змініть фільтри, регіон або тип каталогу.',
      error_title: 'Не вдалося отримати дані TMDB',
      error_descr: 'Перевірте з’єднання або проксі TMDB у налаштуваннях Lampa та спробуйте ще раз.',
      kids_empty: 'Немає активних платформ для дитячого розділу. Увімкніть їх у налаштуваннях StreamHub.',
      stale: 'TMDB недоступний: показано збережені дані',
      old_lampa: 'StreamHub потребує Lampa 3.0 або новішої',
      x_title: 'Контент 18+',
      x_switch: 'Показувати розділ «18+»',
      x_switch_d: 'Лише картки фільмів для дорослих із TMDB. Потрібен PIN-код Lampa',
      x_confirm: 'Вам виповнилося 18 років?',
      x_yes: 'Мені 18 років або більше',
      x_yes_d: 'Далі введіть або створіть PIN-код',
      x_no: 'Ні',
      x_ready: 'Розділ «18+» додано в меню. Щоб PIN-код питали щоразу, оберіть це в налаштуваннях батьківського контролю Lampa',
      x_locked: 'Розділ захищено PIN-кодом.',
      x_pin: 'Ввести PIN-код',
      x_off: 'Розділ вимкнено.',
      s_general: 'Загальні',
      s_platforms: 'Платформи',
      s_rows: 'Добірки',
      s_kids: 'Дитячий контент',
      s_perf: 'Продуктивність',
      s_about: 'Про плагін',
      s_enabled: 'Увімкнути плагін',
      s_enabled_d: 'Показувати пункти StreamHub у боковому меню',
      s_lang: 'Мова назв і постерів',
      s_lang_d: 'Інтерфейс перемикається разом із мовою Lampa',
      lang_auto: 'Як інтерфейс',
      lang_uk: 'Українська',
      lang_en: 'Англійська',
      lang_lampa: 'Як у Lampa (мова TMDB)',
      s_region: 'Основний регіон',
      s_region_d: '«Максимум країн» об’єднує каталоги: {list}. Доступність в Україні не враховується',
      s_mode: 'Тип каталогу',
      s_money: 'Тип доступності',
      money_flat: 'За підпискою',
      money_free: 'За підпискою, безкоштовно або з рекламою',
      s_compact: 'Компактне меню',
      s_compact_d: 'Один пункт «Стрімінги» замість окремих платформ',
      s_icons: 'Показувати іконки платформ',
      s_votes: 'Показувати рейтинги',
      s_watched: 'Приховувати переглянуте',
      s_watched_d: 'Позначене в Lampa як «Переглянуто» та фільми, переглянуті на 90% і більше',
      s_russian: 'Приховувати російський контент',
      s_russian_d: 'Назви, вироблені в Росії чи СРСР, і російськомовні, крім українських',
      s_cards: 'Кількість карток у рядку',
      s_first: 'Кількість добірок при першому завантаженні',
      s_votes_min: 'Мінімум оцінок для рейтингових добірок',
      s_platforms_btn: 'Платформи та порядок',
      s_platforms_d: 'Увімкнення, порядок, окремий регіон і тип каталогу',
      s_rows_btn: 'Добірки платформ',
      s_rows_d: 'Увімкнення, порядок і відновлення стандартного набору',
      s_custom_btn: 'Власні добірки',
      s_custom_d: 'Створити, змінити, перемістити або винести в меню',
      s_kids_menu: 'Показувати розділ «Дітям»',
      s_kids_platforms: 'Платформи розділу «Дітям»',
      s_age: 'Вікова категорія',
      s_unknown: 'Приховувати контент з невідомим віковим рейтингом',
      s_unknown_d: 'Добірки для найменших і дошкільнят не показують його ніколи',
      s_kids_runtime: 'Максимальна тривалість епізоду',
      no_limit: 'Без обмежень',
      s_light: 'Режим для слабких телевізорів',
      s_light_d: 'Менше карток, запитів і постери низької якості',
      s_cache: 'Час кешування',
      cache_short: 'Коротший',
      cache_normal: 'Звичайний',
      cache_long: 'Довший',
      s_poster: 'Якість постерів',
      poster_lampa: 'Як у Lampa',
      poster_low: 'Низька',
      poster_mid: 'Середня',
      poster_high: 'Висока',
      s_clear: 'Очистити кеш StreamHub',
      s_clear_d: 'Налаштування та дані інших плагінів залишаться',
      cleared: 'Кеш StreamHub очищено',
      s_diag: 'Діагностика',
      s_export: 'Експорт налаштувань',
      s_import: 'Імпорт налаштувань',
      s_import_d: 'Вставте текст JSON, отриманий під час експорту',
      copied: 'Скопійовано в буфер обміну',
      imported: 'Налаштування імпортовано',
      import_invalid: 'Некоректний файл налаштувань StreamHub',
      about_text: 'Каталоги стрімінгових платформ у меню Lampa',
      about_changes: 'Журнал змін',
      about_version: 'Версія {version} від {date}',
      about_beta: 'Тестова версія {version} від {date}',
      tmdb_credit: 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
      tmdb_uk: 'Метадані та зображення: TMDB (themoviedb.org).',
      justwatch: 'Дані про доступність на платформах: JustWatch.',
      g_ok: 'доступний',
      g_fail: 'не відповідає',
      g_tmdb: 'TMDB: {state}, {ms} мс; проксі Lampa: {proxy}',
      g_cache: 'Записів у кеші: {count}',
      g_none: 'немає каталогу',
      g_regions: 'регіонів: {count}',
      c_new: 'Створити добірку',
      c_name: 'Назва',
      c_platform: 'Платформа',
      c_menu: 'Показувати в боковому меню',
      c_enabled: 'Показувати на сторінці платформи',
      c_need_name: 'Вкажіть назву добірки',
      c_saved: 'Добірку збережено',
      c_edit: 'Змінити',
      c_genres: 'Жанри',
      r_all: 'Увімкнути всі добірки',
      r_reset: 'Відновити стандартні добірки',
      r_reset_done: 'Стандартний набір відновлено',
      region_locked: 'завжди Україна',
      only_origin: 'лише мережа та студії',
      limited: 'дані в TMDB обмежені',
      d_yes: 'так',
      d_no: 'ні'
    };

    var en = {
      streams: 'Streaming',
      kids: 'Kids',
      choose_platform: 'Choose a platform',
      picks: 'Collections',
      section: 'Section',
      best_year: 'Best of {year}',
      best_decade: 'Best of the {year}s',
      s_picks_menu: 'Show the Collections section',
      s_picks_d: 'Trends, best by year, franchises and topics on any platform',
      show_all: 'Show all',
      settings: 'Settings',
      save: 'Save',
      remove: 'Delete',
      yes: 'Yes',
      no: 'No',
      any: 'Any',
      any_f: 'Any',
      close: 'Close',
      enabled: 'On',
      disabled: 'Off',
      up: 'Move up',
      down: 'Move down',
      turn_on: 'Turn on',
      turn_off: 'Turn off',
      as_general: 'Same as in general settings',
      other_regions: 'Other regions…',
      region: 'Region',
      mode: 'Catalogue',
      sort: 'Sort',
      filter: 'Filters',
      platform: 'Platform',
      age: 'Age',
      all_platforms: 'All',
      mode_provider: 'Available on the platform',
      mode_origin: 'Originals and networks',
      mode_provider_descr: 'Films and series available in the chosen country according to JustWatch',
      mode_origin_descr: 'Titles linked to a TV network or a studio; availability in the country is not checked',
      origin_short: 'Network and studios',
      f_type: 'Content type',
      f_genre: 'Genre',
      f_year: 'Year',
      f_year_from: 'Year from',
      f_year_to: 'Year to',
      f_rating: 'Minimum rating',
      f_country: 'Country',
      f_lang: 'Original language',
      f_runtime: 'Length',
      f_reset: 'Reset filters',
      f_apply: 'Apply',
      movies: 'Films',
      series: 'Series',
      both: 'Films and series',
      minutes: 'min',
      upto: 'up to',
      from: 'from',
      no_region_title: '{platform}: no catalogue in {region}',
      no_region_descr: 'According to TMDB and JustWatch the platform does not work here. Choose another region or browse the titles of its network and studios.',
      no_provider_title: '{platform}: no catalogue data',
      no_provider_descr: 'TMDB has no list of titles for this platform in any region.',
      open_region: 'Catalogue: {region}',
      change_region: 'Change region',
      open_origin: 'Network and studios',
      open_provider: 'Platform catalogue',
      empty_title: 'Nothing found',
      empty_descr: 'TMDB has no results for these conditions. Change the filters, the region or the catalogue type.',
      error_title: 'Could not get data from TMDB',
      error_descr: 'Check the connection or the TMDB proxy in Lampa settings and try again.',
      kids_empty: 'No active platforms for the kids section. Turn them on in the StreamHub settings.',
      stale: 'TMDB is unavailable: saved data is shown',
      old_lampa: 'StreamHub needs Lampa 3.0 or newer',
      x_title: '18+ content',
      x_switch: 'Show the 18+ section',
      x_switch_d: 'Only cards of films for adults from TMDB. Lampa’s PIN is required',
      x_confirm: 'Are you 18 or older?',
      x_yes: 'I am 18 or older',
      x_yes_d: 'Next, enter or create a PIN',
      x_no: 'No',
      x_ready: 'The 18+ section is in the menu. To be asked for the PIN every time, change it in Lampa’s parental control settings',
      x_locked: 'The section is protected by a PIN.',
      x_pin: 'Enter PIN',
      x_off: 'The section is off.',
      s_general: 'General',
      s_platforms: 'Platforms',
      s_rows: 'Collections',
      s_kids: 'Kids content',
      s_perf: 'Performance',
      s_about: 'About',
      s_enabled: 'Turn the plugin on',
      s_enabled_d: 'Show StreamHub items in the side menu',
      s_lang: 'Language of titles and posters',
      s_lang_d: 'The interface follows the language of Lampa',
      lang_auto: 'Same as the interface',
      lang_uk: 'Ukrainian',
      lang_en: 'English',
      lang_lampa: 'Same as in Lampa (TMDB language)',
      s_region: 'Main region',
      s_region_d: '“Most countries” merges the catalogues of: {list}. Availability in Ukraine is not taken into account',
      s_mode: 'Catalogue type',
      s_money: 'Availability type',
      money_flat: 'By subscription',
      money_free: 'By subscription, free or with ads',
      s_compact: 'Compact menu',
      s_compact_d: 'One “Streaming” item instead of separate platforms',
      s_icons: 'Show platform icons',
      s_votes: 'Show ratings',
      s_watched: 'Hide watched',
      s_watched_d: 'Titles marked as viewed in Lampa and films watched to 90% or more',
      s_russian: 'Hide Russian content',
      s_russian_d: 'Titles made in Russia or the USSR and Russian-language ones, except Ukrainian',
      s_cards: 'Cards in a row',
      s_first: 'Rows loaded at first',
      s_votes_min: 'Minimum votes for rating collections',
      s_platforms_btn: 'Platforms and order',
      s_platforms_d: 'On or off, order, own region and catalogue type',
      s_rows_btn: 'Platform collections',
      s_rows_d: 'On or off, order, back to the standard set',
      s_custom_btn: 'My collections',
      s_custom_d: 'Create, change, move or add to the menu',
      s_kids_menu: 'Show the Kids section',
      s_kids_platforms: 'Platforms of the Kids section',
      s_age: 'Age group',
      s_unknown: 'Hide titles without a known age rating',
      s_unknown_d: 'Collections for toddlers and preschoolers never show them',
      s_kids_runtime: 'Maximum episode length',
      no_limit: 'No limit',
      s_light: 'Mode for weak TVs',
      s_light_d: 'Fewer cards and requests, low quality posters',
      s_cache: 'Cache time',
      cache_short: 'Shorter',
      cache_normal: 'Normal',
      cache_long: 'Longer',
      s_poster: 'Poster quality',
      poster_lampa: 'Same as in Lampa',
      poster_low: 'Low',
      poster_mid: 'Medium',
      poster_high: 'High',
      s_clear: 'Clear StreamHub cache',
      s_clear_d: 'Settings and data of other plugins stay',
      cleared: 'StreamHub cache is cleared',
      s_diag: 'Diagnostics',
      s_export: 'Export settings',
      s_import: 'Import settings',
      s_import_d: 'Paste the JSON text you got from the export',
      copied: 'Copied to the clipboard',
      imported: 'Settings are imported',
      import_invalid: 'Invalid StreamHub settings file',
      about_text: 'Streaming catalogues in the menu of Lampa',
      about_changes: 'Changelog',
      about_version: 'Version {version} of {date}',
      about_beta: 'Test version {version} of {date}',
      tmdb_credit: 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
      tmdb_uk: 'Metadata and images: TMDB (themoviedb.org).',
      justwatch: 'Availability data: JustWatch.',
      g_ok: 'available',
      g_fail: 'not responding',
      g_tmdb: 'TMDB: {state}, {ms} ms; Lampa proxy: {proxy}',
      g_cache: 'Records in cache: {count}',
      g_none: 'no catalogue',
      g_regions: 'regions: {count}',
      c_new: 'Create a collection',
      c_name: 'Name',
      c_platform: 'Platform',
      c_menu: 'Show in the side menu',
      c_enabled: 'Show on the platform page',
      c_need_name: 'Enter a name for the collection',
      c_saved: 'The collection is saved',
      c_edit: 'Change',
      c_genres: 'Genres',
      r_all: 'Turn on all collections',
      r_reset: 'Restore standard collections',
      r_reset_done: 'The standard set is restored',
      region_locked: 'always Ukraine',
      only_origin: 'network and studios only',
      limited: 'little data in TMDB',
      d_yes: 'yes',
      d_no: 'no',
      platforms: {
        kyivstar: 'Kyivstar TV',
        netflix_ua: 'NETFLIX Ukraine',
        hbo: 'HBO (network)',
        showtime: 'Showtime (network)'
      },
      groups: {
        main: 'Main',
        genre: 'Genres',
        theme: 'Themes',
        brand: 'Platform rows',
        kids: 'Kids',
        adult: '18+',
        trend: 'Trending',
        mood: 'By mood',
        best: 'Best by year',
        franchise: 'Franchises',
        topic: 'Topics',
        ua: 'Ukrainian'
      },
      ages: {
        toddler: 'Under 3',
        preschool: 'Ages 3–6',
        school: 'Ages 7–12'
      },
      sorts: {
        popular: 'By popularity',
        rating: 'By rating',
        new: 'Newest first',
        old: 'Oldest first',
        votes: 'By number of votes',
        title: 'By title'
      },
      genres: {
        animation: 'Animation',
        kids: 'Kids',
        family: 'Family',
        scifi: 'Sci-fi',
        fantasy: 'Fantasy',
        adventure: 'Adventure',
        action: 'Action',
        comedy: 'Comedy',
        drama: 'Drama',
        thriller: 'Thriller',
        mystery: 'Mystery',
        crime: 'Crime',
        horror: 'Horror',
        romance: 'Romance',
        history: 'History',
        war: 'War',
        documentary: 'Documentary',
        music: 'Music',
        western: 'Western',
        reality: 'Reality'
      },
      regions: {
        ALL: 'Most countries',
        UA: 'Ukraine',
        US: 'USA',
        GB: 'United Kingdom',
        PL: 'Poland',
        DE: 'Germany',
        ES: 'Spain',
        FR: 'France',
        AR: 'Argentina',
        AT: 'Austria',
        AU: 'Australia',
        BE: 'Belgium',
        BG: 'Bulgaria',
        BR: 'Brazil',
        CA: 'Canada',
        CH: 'Switzerland',
        CZ: 'Czechia',
        DK: 'Denmark',
        EE: 'Estonia',
        FI: 'Finland',
        GR: 'Greece',
        HR: 'Croatia',
        HU: 'Hungary',
        IE: 'Ireland',
        IN: 'India',
        IT: 'Italy',
        JP: 'Japan',
        KR: 'South Korea',
        LT: 'Lithuania',
        LV: 'Latvia',
        MD: 'Moldova',
        MX: 'Mexico',
        NL: 'Netherlands',
        NO: 'Norway',
        NZ: 'New Zealand',
        PT: 'Portugal',
        RO: 'Romania',
        RS: 'Serbia',
        SE: 'Sweden',
        SI: 'Slovenia',
        SK: 'Slovakia',
        TR: 'Türkiye'
      },
      languages: {
        uk: 'Ukrainian',
        en: 'English',
        ko: 'Korean',
        ja: 'Japanese',
        fr: 'French',
        de: 'German',
        es: 'Spanish',
        it: 'Italian',
        pl: 'Polish',
        da: 'Danish',
        sv: 'Swedish',
        no: 'Norwegian',
        tr: 'Turkish',
        pt: 'Portuguese',
        hi: 'Hindi',
        zh: 'Chinese'
      },
      collections: {
        popular: 'Popular now',
        popular_tv: 'Popular series',
        popular_movie: 'Popular films',
        new_tv: 'New series',
        new_movie: 'New films',
        top_tv: 'Top series',
        top_movie: 'Top films',
        cartoon_tv: 'Animated series',
        kids_tv: 'Kids animated series',
        cartoon_movie: 'Animated films',
        family: 'Family',
        all_tv: 'All series',
        all_movie: 'All films',
        scifi: 'Sci-fi',
        fantasy: 'Fantasy',
        adventure: 'Adventure',
        action: 'Action',
        comedy: 'Comedy',
        drama: 'Drama',
        thriller: 'Thriller',
        mystery: 'Mystery',
        crime: 'Crime',
        horror: 'Horror',
        romance: 'Romance',
        history: 'History',
        war: 'War',
        doc_movie: 'Documentary films',
        doc_tv: 'Documentary series',
        reality: 'Reality',
        anime: 'Anime',
        adult_animation: 'Adult animation',
        miniseries: 'Miniseries',
        one_season: 'Series with one season',
        ended: 'Ended series',
        movie_8: 'Films rated 8 and above',
        tv_8: 'Series rated 8 and above',
        movie_90: 'Films under 90 minutes',
        tv_short: 'Series with short episodes',
        korean: 'Korean series',
        british: 'British series',
        european: 'European cinema',
        ukrainian: 'Ukrainian films and series',
        christmas: 'Christmas and New Year films',
        nature: 'Nature and animals',
        space: 'Space',
        dinosaurs: 'Dinosaurs',
        science: 'Technology and science',
        superheroes: 'Superheroes',
        hidden_gems: 'Hidden gems',
        classics: 'Classics of the platform',
        netflix_originals: 'Netflix network series',
        crime_docs: 'True crime series',
        standup: 'Stand-up',
        disney_animation: 'Disney Animation',
        pixar: 'Pixar',
        marvel: 'Marvel',
        lucasfilm: 'Star Wars and Lucasfilm',
        natgeo: 'National Geographic',
        disney_junior: 'Disney Junior',
        disney_classic: 'Classic Disney animated films',
        hbo_series: 'HBO series',
        dc: 'DC',
        warner: 'Warner Bros.',
        cartoon_network: 'Cartoon Network',
        adult_swim: 'Adult Swim',
        crime_drama: 'Crime dramas',
        apple_series: 'Apple TV+ series',
        apple_movies: 'Apple Studios films',
        amazon_originals: 'Prime Video series',
        nickelodeon: 'Nickelodeon',
        nick_jr: 'Nick Jr.',
        star_trek: 'Star Trek',
        showtime: 'Showtime',
        k_series: 'Kids animated series',
        k_age3: 'Series for age 3',
        k_age4: 'Series for age 4',
        k_age5: 'Series for age 5',
        k_age6: 'Series for age 6',
        k_new: 'New animated series',
        k_top: 'Top animated series',
        k_classic: 'Classic animated series',
        k_disney_junior: 'Disney Junior series',
        k_nick_jr: 'Nick Jr. series',
        k_pbs: 'PBS Kids series',
        k_cbeebies: 'CBeebies series',
        k_movies: 'Animated films',
        k_toddler: 'For toddlers',
        k_preschool: 'For preschoolers',
        k_education: 'Learning',
        k_animals: 'Animals',
        k_cars: 'Cars',
        k_trains: 'Trains',
        k_dinosaurs: 'Dinosaurs',
        k_music: 'Music',
        k_short: 'Under 15 minutes',
        k_family: 'For the whole family',
        x_popular: 'Popular 18+',
        x_new: 'New 18+',
        x_top: 'Top rated 18+',
        x_parody: 'Parodies 18+',
        x_classic: 'Classics 18+',
        x_all: 'Everything 18+',
        f_potter: 'Harry Potter and Fantastic Beasts',
        f_rings: 'The Lord of the Rings and The Hobbit',
        f_starwars: 'Star Wars',
        f_avengers: 'The Avengers and their heroes',
        f_spider: 'Spider-Man',
        f_batman: 'Batman',
        f_xmen: 'X-Men',
        f_bond: 'James Bond',
        f_mission: 'Mission: Impossible',
        f_fast: 'Fast & Furious',
        f_jurassic: 'Jurassic Park',
        f_pirates: 'Pirates of the Caribbean',
        f_indiana: 'Indiana Jones',
        f_future: 'Back to the Future',
        f_matrix: 'The Matrix',
        f_godfather: 'The Godfather',
        f_terminator: 'The Terminator',
        f_alien: 'Alien',
        f_rocky: 'Rocky and Creed',
        f_wick: 'John Wick',
        f_hunger: 'The Hunger Games',
        f_dune: 'Dune',
        f_knives: 'Knives Out',
        f_homealone: 'Home Alone',
        f_toystory: 'Toy Story',
        f_shrek: 'Shrek and Puss in Boots',
        f_iceage: 'Ice Age',
        f_madagascar: 'Madagascar',
        f_cars: 'Cars',
        f_panda: 'Kung Fu Panda',
        f_minions: 'Despicable Me and Minions',
        f_dragon: 'How to Train Your Dragon',
        f_frozen: 'Frozen',
        f_lionking: 'The Lion King',
        f_moana: 'Moana',
        f_zootopia: 'Zootopia',
        f_paddington: 'Paddington',
        t_true: 'Based on true events',
        t_books: 'Based on books',
        t_games: 'Based on video games',
        t_timetravel: 'Time travel',
        t_heist: 'Heists',
        t_mafia: 'Mafia and gangsters',
        t_spies: 'Spies',
        t_apocalypse: 'Post-apocalypse and dystopia',
        t_survival: 'Survival',
        t_ww2: 'World War II',
        t_biography: 'Biographies',
        t_whodunit: 'Whodunits',
        t_twist: 'With a plot twist',
        t_sport: 'Sports',
        t_cooking: 'Cooking and chefs',
        t_medical: 'Doctors and hospitals',
        t_martial: 'Martial arts',
        t_vampires: 'Vampires',
        t_road: 'Road trips',
        t_growing: 'Coming of age',
        p_trend_day: 'Trending today',
        p_trend_week: 'Trending this week',
        p_evening: 'For one evening',
        p_weekend: 'A miniseries for the weekend',
        p_mood: 'For a good mood',
        p_family: 'The whole family together',
        p_best_all: 'Best of all time',
        p_ua_new: 'New Ukrainian films',
        p_ua_tv: 'Ukrainian series',
        p_ua_top: 'Best Ukrainian films',
        p_ua_doc: 'Ukrainian documentaries',
        p_ua_about: 'Ukraine on screen',
        k_tales: 'Fairy tales',
        k_dragons: 'Dragons',
        k_pirates: 'Pirates',
        k_robots: 'Robots',
        k_friends: 'Friendship'
      }
    };

    var ru = {
      streams: 'Стриминги',
      kids: 'Детям',
      choose_platform: 'Выберите платформу',
      picks: 'Подборки',
      section: 'Раздел',
      best_year: 'Лучшее {year}',
      best_decade: 'Лучшее {year}-х',
      s_picks_menu: 'Показывать раздел «Подборки»',
      s_picks_d: 'Тренды, лучшее по годам, франшизы и темы независимо от платформ',
      show_all: 'Показать все',
      settings: 'Настройки',
      save: 'Сохранить',
      remove: 'Удалить',
      yes: 'Да',
      no: 'Нет',
      any: 'Любой',
      any_f: 'Любая',
      close: 'Закрыть',
      enabled: 'Включено',
      disabled: 'Выключено',
      up: 'Переместить выше',
      down: 'Переместить ниже',
      turn_on: 'Включить',
      turn_off: 'Выключить',
      as_general: 'Как в общих настройках',
      other_regions: 'Другие регионы…',
      region: 'Регион',
      mode: 'Каталог',
      sort: 'Сортировка',
      filter: 'Фильтры',
      platform: 'Платформа',
      age: 'Возраст',
      all_platforms: 'Все',
      mode_provider: 'Доступно на платформе',
      mode_origin: 'Оригинальные проекты и сети',
      mode_provider_descr: 'Фильмы и сериалы, доступные в выбранной стране по данным JustWatch',
      mode_origin_descr: 'Контент, связанный с телесетью или студией; доступность в стране не проверяется',
      origin_short: 'Сеть и студии',
      f_type: 'Тип контента',
      f_genre: 'Жанр',
      f_year: 'Год выпуска',
      f_year_from: 'Год: от',
      f_year_to: 'Год: до',
      f_rating: 'Минимальный рейтинг',
      f_country: 'Страна производства',
      f_lang: 'Язык оригинала',
      f_runtime: 'Длительность',
      f_reset: 'Сбросить фильтры',
      f_apply: 'Применить',
      movies: 'Фильмы',
      series: 'Сериалы',
      both: 'Фильмы и сериалы',
      minutes: 'мин',
      upto: 'до',
      from: 'от',
      no_region_title: '{platform}: нет каталога в регионе «{region}»',
      no_region_descr: 'По данным TMDB и JustWatch эта платформа здесь недоступна. Выберите другой регион или посмотрите проекты её сети и студий.',
      no_provider_title: '{platform}: нет данных о каталоге',
      no_provider_descr: 'У TMDB нет списка контента этой платформы ни в одном регионе.',
      open_region: 'Каталог: {region}',
      change_region: 'Изменить регион',
      open_origin: 'Каталог сети и студий',
      open_provider: 'Каталог платформы',
      empty_title: 'Ничего не найдено',
      empty_descr: 'По этим условиям у TMDB нет результатов. Измените фильтры, регион или тип каталога.',
      error_title: 'Не удалось получить данные TMDB',
      error_descr: 'Проверьте соединение или прокси TMDB в настройках Lampa и попробуйте ещё раз.',
      kids_empty: 'Нет активных платформ для детского раздела. Включите их в настройках StreamHub.',
      stale: 'TMDB недоступен: показаны сохранённые данные',
      old_lampa: 'StreamHub требует Lampa 3.0 или новее',
      x_title: 'Контент 18+',
      x_switch: 'Показывать раздел «18+»',
      x_switch_d: 'Только карточки фильмов для взрослых из TMDB. Нужен PIN-код Lampa',
      x_confirm: 'Вам исполнилось 18 лет?',
      x_yes: 'Мне 18 лет или больше',
      x_yes_d: 'Далее введите или создайте PIN-код',
      x_no: 'Нет',
      x_ready: 'Раздел «18+» добавлен в меню. Чтобы PIN-код спрашивали каждый раз, выберите это в настройках родительского контроля Lampa',
      x_locked: 'Раздел защищён PIN-кодом.',
      x_pin: 'Ввести PIN-код',
      x_off: 'Раздел выключен.',
      s_general: 'Общие',
      s_platforms: 'Платформы',
      s_rows: 'Подборки',
      s_kids: 'Детский контент',
      s_perf: 'Производительность',
      s_about: 'О плагине',
      s_enabled: 'Включить плагин',
      s_enabled_d: 'Показывать пункты StreamHub в боковом меню',
      s_lang: 'Язык названий и постеров',
      s_lang_d: 'Интерфейс следует за языком Lampa',
      lang_auto: 'Как интерфейс',
      lang_uk: 'Украинский',
      lang_en: 'Английский',
      lang_lampa: 'Как в Lampa (язык TMDB)',
      s_region: 'Основной регион',
      s_region_d: '«Максимум стран» объединяет каталоги: {list}. Доступность в Украине не учитывается',
      s_mode: 'Тип каталога',
      s_money: 'Тип доступности',
      money_flat: 'По подписке',
      money_free: 'По подписке, бесплатно или с рекламой',
      s_compact: 'Компактное меню',
      s_compact_d: 'Один пункт «Стриминги» вместо отдельных платформ',
      s_icons: 'Показывать иконки платформ',
      s_votes: 'Показывать рейтинги',
      s_watched: 'Скрывать просмотренное',
      s_watched_d: 'Отмеченное в Lampa как «Просмотрено» и фильмы, просмотренные на 90% и больше',
      s_russian: 'Скрывать российский контент',
      s_russian_d: 'Названия, произведённые в России или СССР, и русскоязычные, кроме украинских',
      s_cards: 'Количество карточек в ряду',
      s_first: 'Количество подборок при первой загрузке',
      s_votes_min: 'Минимум оценок для рейтинговых подборок',
      s_platforms_btn: 'Платформы и порядок',
      s_platforms_d: 'Включение, порядок, отдельный регион и тип каталога',
      s_rows_btn: 'Подборки платформ',
      s_rows_d: 'Включение, порядок и возврат стандартного набора',
      s_custom_btn: 'Свои подборки',
      s_custom_d: 'Создать, изменить, переместить или вынести в меню',
      s_kids_menu: 'Показывать раздел «Детям»',
      s_kids_platforms: 'Платформы раздела «Детям»',
      s_age: 'Возрастная категория',
      s_unknown: 'Скрывать контент с неизвестным возрастным рейтингом',
      s_unknown_d: 'Подборки для самых маленьких и дошкольников не показывают его никогда',
      s_kids_runtime: 'Максимальная длительность эпизода',
      no_limit: 'Без ограничений',
      s_light: 'Режим для слабых телевизоров',
      s_light_d: 'Меньше карточек и запросов, постеры низкого качества',
      s_cache: 'Время кеширования',
      cache_short: 'Короче',
      cache_normal: 'Обычное',
      cache_long: 'Дольше',
      s_poster: 'Качество постеров',
      poster_lampa: 'Как в Lampa',
      poster_low: 'Низкое',
      poster_mid: 'Среднее',
      poster_high: 'Высокое',
      s_clear: 'Очистить кеш StreamHub',
      s_clear_d: 'Настройки и данные других плагинов останутся',
      cleared: 'Кеш StreamHub очищен',
      s_diag: 'Диагностика',
      s_export: 'Экспорт настроек',
      s_import: 'Импорт настроек',
      s_import_d: 'Вставьте текст JSON, полученный при экспорте',
      copied: 'Скопировано в буфер обмена',
      imported: 'Настройки импортированы',
      import_invalid: 'Некорректный файл настроек StreamHub',
      about_text: 'Каталоги стриминговых платформ в меню Lampa',
      about_changes: 'Журнал изменений',
      about_version: 'Версия {version} от {date}',
      about_beta: 'Тестовая версия {version} от {date}',
      tmdb_credit: 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
      tmdb_uk: 'Метаданные и изображения: TMDB (themoviedb.org).',
      justwatch: 'Данные о доступности на платформах: JustWatch.',
      g_ok: 'доступен',
      g_fail: 'не отвечает',
      g_tmdb: 'TMDB: {state}, {ms} мс; прокси Lampa: {proxy}',
      g_cache: 'Записей в кеше: {count}',
      g_none: 'нет каталога',
      g_regions: 'регионов: {count}',
      c_new: 'Создать подборку',
      c_name: 'Название',
      c_platform: 'Платформа',
      c_menu: 'Показывать в боковом меню',
      c_enabled: 'Показывать на странице платформы',
      c_need_name: 'Укажите название подборки',
      c_saved: 'Подборка сохранена',
      c_edit: 'Изменить',
      c_genres: 'Жанры',
      r_all: 'Включить все подборки',
      r_reset: 'Вернуть стандартные подборки',
      r_reset_done: 'Стандартный набор восстановлен',
      region_locked: 'всегда Украина',
      only_origin: 'только сеть и студии',
      limited: 'мало данных в TMDB',
      d_yes: 'да',
      d_no: 'нет',
      platforms: {
        kyivstar: 'Киевстар ТВ',
        netflix_ua: 'NETFLIX Украина',
        hbo: 'HBO (сеть)',
        showtime: 'Showtime (сеть)'
      },
      groups: {
        main: 'Основные',
        genre: 'Жанры',
        theme: 'Тематические',
        brand: 'Подборки платформы',
        kids: 'Детям',
        adult: '18+',
        trend: 'В тренде',
        mood: 'По настроению',
        best: 'Лучшее по годам',
        franchise: 'Франшизы',
        topic: 'Темы',
        ua: 'Украинское'
      },
      ages: {
        toddler: 'До 3 лет',
        preschool: '3–6 лет',
        school: '7–12 лет'
      },
      sorts: {
        popular: 'По популярности',
        rating: 'По рейтингу',
        new: 'Сначала новые',
        old: 'Сначала старые',
        votes: 'По количеству оценок',
        title: 'По названию'
      },
      genres: {
        animation: 'Анимация',
        kids: 'Детские',
        family: 'Семейные',
        scifi: 'Фантастика',
        fantasy: 'Фэнтези',
        adventure: 'Приключения',
        action: 'Боевики',
        comedy: 'Комедии',
        drama: 'Драмы',
        thriller: 'Триллеры',
        mystery: 'Детективы',
        crime: 'Криминал',
        horror: 'Ужасы',
        romance: 'Романтика',
        history: 'Исторические',
        war: 'Военные',
        documentary: 'Документальные',
        music: 'Музыка',
        western: 'Вестерны',
        reality: 'Реалити-шоу'
      },
      regions: {
        ALL: 'Максимум стран',
        UA: 'Украина',
        US: 'США',
        GB: 'Великобритания',
        PL: 'Польша',
        DE: 'Германия',
        ES: 'Испания',
        FR: 'Франция',
        AR: 'Аргентина',
        AT: 'Австрия',
        AU: 'Австралия',
        BE: 'Бельгия',
        BG: 'Болгария',
        BR: 'Бразилия',
        CA: 'Канада',
        CH: 'Швейцария',
        CZ: 'Чехия',
        DK: 'Дания',
        EE: 'Эстония',
        FI: 'Финляндия',
        GR: 'Греция',
        HR: 'Хорватия',
        HU: 'Венгрия',
        IE: 'Ирландия',
        IN: 'Индия',
        IT: 'Италия',
        JP: 'Япония',
        KR: 'Южная Корея',
        LT: 'Литва',
        LV: 'Латвия',
        MD: 'Молдова',
        MX: 'Мексика',
        NL: 'Нидерланды',
        NO: 'Норвегия',
        NZ: 'Новая Зеландия',
        PT: 'Португалия',
        RO: 'Румыния',
        RS: 'Сербия',
        SE: 'Швеция',
        SI: 'Словения',
        SK: 'Словакия',
        TR: 'Турция'
      },
      languages: {
        uk: 'Украинский',
        en: 'Английский',
        ko: 'Корейский',
        ja: 'Японский',
        fr: 'Французский',
        de: 'Немецкий',
        es: 'Испанский',
        it: 'Итальянский',
        pl: 'Польский',
        da: 'Датский',
        sv: 'Шведский',
        no: 'Норвежский',
        tr: 'Турецкий',
        pt: 'Португальский',
        hi: 'Хинди',
        zh: 'Китайский'
      },
      collections: {
        popular: 'Популярное сейчас',
        popular_tv: 'Популярные сериалы',
        popular_movie: 'Популярные фильмы',
        new_tv: 'Новые сериалы',
        new_movie: 'Новые фильмы',
        top_tv: 'Лучшие сериалы',
        top_movie: 'Лучшие фильмы',
        cartoon_tv: 'Мультсериалы',
        kids_tv: 'Детские мультсериалы',
        cartoon_movie: 'Полнометражные мультфильмы',
        family: 'Семейный просмотр',
        all_tv: 'Все сериалы',
        all_movie: 'Все фильмы',
        scifi: 'Фантастика',
        fantasy: 'Фэнтези',
        adventure: 'Приключения',
        action: 'Боевики',
        comedy: 'Комедии',
        drama: 'Драмы',
        thriller: 'Триллеры',
        mystery: 'Детективы',
        crime: 'Криминал',
        horror: 'Ужасы',
        romance: 'Романтические фильмы',
        history: 'Исторические фильмы',
        war: 'Военные фильмы',
        doc_movie: 'Документальные фильмы',
        doc_tv: 'Документальные сериалы',
        reality: 'Реалити-шоу',
        anime: 'Аниме',
        adult_animation: 'Анимация для взрослых',
        miniseries: 'Мини-сериалы',
        one_season: 'Сериалы с одним сезоном',
        ended: 'Завершённые сериалы',
        movie_8: 'Фильмы с рейтингом от 8',
        tv_8: 'Сериалы с рейтингом от 8',
        movie_90: 'Фильмы до 90 минут',
        tv_short: 'Сериалы с короткими эпизодами',
        korean: 'Корейские сериалы',
        british: 'Британские сериалы',
        european: 'Европейское кино',
        ukrainian: 'Украинские фильмы и сериалы',
        christmas: 'Рождественские и новогодние фильмы',
        nature: 'О природе и животных',
        space: 'О космосе',
        dinosaurs: 'О динозаврах',
        science: 'О технологиях и науке',
        superheroes: 'Супергерои',
        hidden_gems: 'Скрытые жемчужины',
        classics: 'Классика платформы',
        netflix_originals: 'Сериалы сети Netflix',
        crime_docs: 'Криминальные документальные сериалы',
        standup: 'Стендап',
        disney_animation: 'Disney Animation',
        pixar: 'Pixar',
        marvel: 'Marvel',
        lucasfilm: 'Star Wars и Lucasfilm',
        natgeo: 'National Geographic',
        disney_junior: 'Disney Junior',
        disney_classic: 'Классические мультфильмы Disney',
        hbo_series: 'Сериалы HBO',
        dc: 'DC',
        warner: 'Warner Bros.',
        cartoon_network: 'Cartoon Network',
        adult_swim: 'Adult Swim',
        crime_drama: 'Криминальные драмы',
        apple_series: 'Сериалы Apple TV+',
        apple_movies: 'Фильмы Apple Studios',
        amazon_originals: 'Сериалы Prime Video',
        nickelodeon: 'Nickelodeon',
        nick_jr: 'Nick Jr.',
        star_trek: 'Star Trek',
        showtime: 'Showtime',
        k_series: 'Детские мультсериалы',
        k_age3: 'Мультсериалы для 3 лет',
        k_age4: 'Мультсериалы для 4 лет',
        k_age5: 'Мультсериалы для 5 лет',
        k_age6: 'Мультсериалы для 6 лет',
        k_new: 'Новые мультсериалы',
        k_top: 'Лучшие мультсериалы',
        k_classic: 'Классика мультсериалов',
        k_disney_junior: 'Мультсериалы Disney Junior',
        k_nick_jr: 'Мультсериалы Nick Jr.',
        k_pbs: 'Мультсериалы PBS Kids',
        k_cbeebies: 'Мультсериалы CBeebies',
        k_movies: 'Полнометражные мультфильмы',
        k_toddler: 'Для самых маленьких',
        k_preschool: 'Для дошкольников',
        k_education: 'Развивающие мультсериалы',
        k_animals: 'О животных',
        k_cars: 'О машинках',
        k_trains: 'О поездах',
        k_dinosaurs: 'О динозаврах',
        k_music: 'Музыкальные мультфильмы',
        k_short: 'Короткие мультики до 15 минут',
        k_family: 'Для всей семьи',
        x_popular: 'Популярное 18+',
        x_new: 'Новое 18+',
        x_top: 'Лучшее по оценкам 18+',
        x_parody: 'Пародии 18+',
        x_classic: 'Классика 18+',
        x_all: 'Всё 18+',
        f_potter: 'Гарри Поттер и Фантастические твари',
        f_rings: 'Властелин колец и Хоббит',
        f_starwars: 'Звёздные войны',
        f_avengers: 'Мстители и их герои',
        f_spider: 'Человек-паук',
        f_batman: 'Бэтмен',
        f_xmen: 'Люди Икс',
        f_bond: 'Джеймс Бонд',
        f_mission: 'Миссия невыполнима',
        f_fast: 'Форсаж',
        f_jurassic: 'Парк Юрского периода',
        f_pirates: 'Пираты Карибского моря',
        f_indiana: 'Индиана Джонс',
        f_future: 'Назад в будущее',
        f_matrix: 'Матрица',
        f_godfather: 'Крёстный отец',
        f_terminator: 'Терминатор',
        f_alien: 'Чужой',
        f_rocky: 'Рокки и Крид',
        f_wick: 'Джон Уик',
        f_hunger: 'Голодные игры',
        f_dune: 'Дюна',
        f_knives: 'Достать ножи',
        f_homealone: 'Один дома',
        f_toystory: 'История игрушек',
        f_shrek: 'Шрек и Кот в сапогах',
        f_iceage: 'Ледниковый период',
        f_madagascar: 'Мадагаскар',
        f_cars: 'Тачки',
        f_panda: 'Кунг-фу Панда',
        f_minions: 'Гадкий я и Миньоны',
        f_dragon: 'Как приручить дракона',
        f_frozen: 'Холодное сердце',
        f_lionking: 'Король Лев',
        f_moana: 'Моана',
        f_zootopia: 'Зверополис',
        f_paddington: 'Приключения Паддингтона',
        t_true: 'Основано на реальных событиях',
        t_books: 'По книгам',
        t_games: 'По видеоиграм',
        t_timetravel: 'Путешествия во времени',
        t_heist: 'Ограбления',
        t_mafia: 'Мафия и гангстеры',
        t_spies: 'Шпионы',
        t_apocalypse: 'Постапокалипсис и антиутопии',
        t_survival: 'Выживание',
        t_ww2: 'Вторая мировая война',
        t_biography: 'Биографии',
        t_whodunit: 'Кто убийца?',
        t_twist: 'С неожиданным финалом',
        t_sport: 'О спорте',
        t_cooking: 'О кухне и поварах',
        t_medical: 'О врачах',
        t_martial: 'Боевые искусства',
        t_vampires: 'Вампиры',
        t_road: 'Дорожные приключения',
        t_growing: 'О взрослении',
        p_trend_day: 'В тренде сегодня',
        p_trend_week: 'В тренде на этой неделе',
        p_evening: 'Посмотреть за вечер',
        p_weekend: 'Мини-сериал на выходные',
        p_mood: 'Для хорошего настроения',
        p_family: 'Вся семья у экрана',
        p_best_all: 'Лучшее за всё время',
        p_ua_new: 'Новое украинское кино',
        p_ua_tv: 'Украинские сериалы',
        p_ua_top: 'Лучшее украинское кино',
        p_ua_doc: 'Украинское документальное',
        p_ua_about: 'Украина на экране',
        k_tales: 'Сказки',
        k_dragons: 'О драконах',
        k_pirates: 'О пиратах',
        k_robots: 'О роботах',
        k_friends: 'О дружбе'
      }
    };

    /*
     * The interface follows Lampa's language: Ukrainian, English or Russian, English for any other.
     * Names of platforms, collections, genres and so on are written in Ukrainian in src/config; other languages
     * translate them by id in the nested dictionaries.
     */
    var DICTIONARIES = {
      uk: uk,
      en: en,
      ru: ru
    };
    function language() {
      // Very old builds may lack the storage; they only get the "update Lampa" message.
      var ready = typeof Lampa !== 'undefined' && Lampa.Storage;
      var code = String(ready && Lampa.Storage.get('language', 'uk') || 'uk');
      return DICTIONARIES[code] ? code : 'en';
    }
    function t(key, values) {
      var own = DICTIONARIES[language()][key];
      var text = own === undefined ? uk[key] === undefined ? key : uk[key] : own;
      for (var name in values || {}) text = text.replace('{' + name + '}', values[name]);
      return text;
    }

    /** Name of a configuration item, e.g. label('genres', 'comedy', 'Комедії'). The last argument is the Ukrainian name. */
    function label(kind, id, fallback) {
      var names = DICTIONARIES[language()][kind];
      return names && names[id] || fallback;
    }
    var platformName = function platformName(p) {
      return label('platforms', p.id, p.title);
    };
    // Years are generated, so their names are templates; kids copies of a franchise share its name.
    var collectionName = function collectionName(c) {
      return c.template ? t(c.template[0], {
        year: c.template[1]
      }) : label('collections', c.nameId || c.id, c.title);
    };
    var genreName = function genreName(g) {
      return label('genres', g.key, g.title);
    };

    // All settings live under this prefix; nothing else in Lampa's storage is written except menu order (components/menu.js).
    var PREFIX = 'streamhub_';
    var DEFAULTS = {
      enabled: true,
      content_lang: 'auto',
      region: 'ALL',
      mode: 'provider',
      monetization: 'flatrate|free|ads',
      compact_menu: false,
      menu_icons: true,
      show_votes: true,
      hide_watched: false,
      hide_russian: true,
      cards: '20',
      first_rows: '4',
      min_votes: '200',
      picks_menu: true,
      kids_menu: true,
      kids_age: 'preschool',
      kids_hide_unknown: true,
      kids_runtime: '0',
      adult_menu: false,
      light: false,
      cache_time: 'normal',
      poster: 'lampa'
    };
    function get(name) {
      var fallback = DEFAULTS[name];
      var value = Lampa.Storage.get(PREFIX + name, fallback === undefined ? '' : String(fallback));
      return typeof fallback === 'string' ? String(value) : value;
    }
    function set(name, value) {
      Lampa.Storage.set(PREFIX + name, value);
    }

    // Objects are cloned: Lampa returns the same instance it keeps in memory.
    function getObject(name, fallback) {
      var value = Lampa.Storage.get(PREFIX + name, JSON.stringify(fallback));
      if (!value || typeof value !== 'object' || Array.isArray(value) !== Array.isArray(fallback)) return clone(fallback);
      return clone(value);
    }
    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }

    /*
     * One entry per menu item. Ids are never shared between the three TMDB entity types:
     *   providers - watch provider ids (region dependent), `names` is the fallback when an id is gone
     *   networks  - TV network ids (series only)
     *   companies - production company ids (movies; series too when kind is 'studio')
     * kind: 'service' has a regional catalogue; 'network' and 'studio' only have the "origin" one.
     * Networks and companies were checked against the TMDB daily id exports of 2026-12-28.
     */
    var PLATFORMS = [{
      id: 'netflix',
      title: 'Netflix',
      kind: 'service',
      badge: 'N',
      enabled: true,
      providers: [8],
      names: ['netflix'],
      networks: [213],
      companies: [178464, 185004, 145174, 171251],
      rows: ['netflix_originals', 'korean', 'crime_docs', 'reality', 'anime', 'standup']
    }, {
      id: 'disney',
      title: 'Disney+',
      kind: 'service',
      badge: 'D+',
      enabled: true,
      providers: [337],
      names: ['disney plus', 'disney+'],
      networks: [2739],
      companies: [2, 3, 6125, 420, 1],
      rows: ['disney_animation', 'pixar', 'marvel', 'lucasfilm', 'natgeo', 'disney_junior', 'disney_classic']
    }, {
      id: 'hbomax',
      title: 'HBO Max',
      kind: 'service',
      badge: 'MAX',
      enabled: true,
      providers: [1899],
      names: ['hbo max', 'max'],
      networks: [49, 3186],
      companies: [7429, 3268, 14914, 158691],
      rows: ['hbo_series', 'dc', 'warner', 'cartoon_network', 'adult_swim', 'crime_drama', 'miniseries']
    }, {
      id: 'apple',
      title: 'Apple TV+',
      kind: 'service',
      badge: 'tv+',
      enabled: true,
      providers: [350],
      names: ['apple tv plus', 'apple tv+'],
      networks: [2552],
      companies: [194232],
      rows: ['apple_series', 'apple_movies']
    }, {
      id: 'prime',
      title: 'Prime Video',
      kind: 'service',
      badge: 'PV',
      enabled: true,
      providers: [119, 9],
      names: ['amazon prime video'],
      networks: [1024],
      companies: [20580, 210099],
      rows: ['amazon_originals', 'superheroes', 'fantasy']
    }, {
      id: 'paramount',
      title: 'Paramount+',
      kind: 'service',
      badge: 'P+',
      enabled: true,
      providers: [531, 2303, 2616],
      names: ['paramount plus', 'paramount+', 'paramount plus premium', 'paramount plus essential'],
      networks: [4330, 1709],
      companies: [4, 314668],
      rows: ['nickelodeon', 'nick_jr', 'showtime']
    }, {
      id: 'hulu',
      title: 'Hulu',
      kind: 'service',
      badge: 'h',
      providers: [15],
      names: ['hulu'],
      networks: [453],
      companies: []
    }, {
      id: 'peacock',
      title: 'Peacock',
      kind: 'service',
      badge: 'P',
      providers: [386, 387],
      names: ['peacock premium', 'peacock premium plus', 'peacock'],
      networks: [3353],
      companies: []
    }, {
      id: 'skyshowtime',
      title: 'SkyShowtime',
      kind: 'service',
      badge: 'SKY',
      providers: [1773],
      names: ['skyshowtime'],
      networks: [5944],
      companies: []
    }, {
      id: 'discovery',
      title: 'Discovery+',
      kind: 'service',
      badge: 'd+',
      providers: [520, 524],
      names: ['discovery+', 'discovery plus'],
      networks: [4353, 64],
      companies: []
    }, {
      id: 'crunchyroll',
      title: 'Crunchyroll',
      kind: 'service',
      badge: 'CR',
      providers: [283],
      names: ['crunchyroll'],
      networks: [1112],
      companies: [],
      rows: ['anime']
    }, {
      id: 'mubi',
      title: 'MUBI',
      kind: 'service',
      badge: 'MU',
      providers: [11],
      names: ['mubi'],
      networks: [8303],
      companies: [204957],
      rows: ['european']
    }, {
      id: 'megogo',
      title: 'MEGOGO',
      kind: 'service',
      badge: 'MG',
      providers: [],
      names: ['megogo'],
      networks: [4136, 8715],
      companies: [124488],
      limited: true
    }, {
      id: 'sweettv',
      title: 'SWEET.TV',
      kind: 'service',
      badge: 'SW',
      providers: [],
      names: ['sweet.tv', 'sweet tv'],
      networks: [8681],
      companies: [],
      limited: true
    }, {
      id: 'kyivstar',
      title: 'Київстар ТБ',
      kind: 'service',
      badge: 'КС',
      providers: [],
      names: ['kyivstar tv', 'kyivstar', 'київстар тб'],
      networks: [8582, 9444, 8745],
      companies: [],
      limited: true
    }, {
      id: 'takflix',
      title: 'Takflix',
      kind: 'service',
      badge: 'TF',
      providers: [],
      names: ['takflix'],
      networks: [5856],
      companies: [211083],
      limited: true
    }, {
      id: 'netflix_ua',
      title: 'NETFLIX Україна',
      kind: 'service',
      badge: 'N',
      providers: [8],
      names: ['netflix'],
      networks: [213],
      companies: [178464, 185004, 145174, 171251],
      region: 'UA',
      rows: ['ukrainian', 'netflix_originals']
    }, {
      id: 'bbc',
      title: 'BBC',
      kind: 'network',
      badge: 'BBC',
      networks: [4, 332, 3, 100, 1155],
      companies: [288, 3324, 80893],
      rows: ['british']
    }, {
      id: 'natgeo',
      title: 'National Geographic',
      kind: 'network',
      badge: 'NG',
      networks: [43, 1043],
      companies: [7521, 114038, 189457],
      rows: ['nature']
    }, {
      id: 'cartoonnetwork',
      title: 'Cartoon Network',
      kind: 'network',
      badge: 'CN',
      networks: [56],
      companies: [7899]
    }, {
      id: 'nickelodeon',
      title: 'Nickelodeon',
      kind: 'network',
      badge: 'NI',
      networks: [13, 35],
      companies: [2348, 4859],
      rows: ['nick_jr']
    }, {
      id: 'adultswim',
      title: 'Adult Swim',
      kind: 'network',
      badge: 'AS',
      networks: [80],
      companies: [],
      rows: ['adult_animation'],
      nokids: true
    }, {
      id: 'dreamworks',
      title: 'DreamWorks',
      kind: 'studio',
      badge: 'DW',
      networks: [],
      companies: [521, 42141]
    }, {
      id: 'pixar',
      title: 'Pixar',
      kind: 'studio',
      badge: 'PX',
      networks: [],
      companies: [3]
    }, {
      id: 'marvel',
      title: 'Marvel',
      kind: 'studio',
      badge: 'MV',
      networks: [],
      companies: [420, 7505, 38679, 13252]
    }, {
      id: 'dc',
      title: 'DC',
      kind: 'studio',
      badge: 'DC',
      networks: [],
      companies: [9993, 128064, 184898]
    }, {
      id: 'hbo',
      title: 'HBO (мережа)',
      kind: 'network',
      badge: 'HBO',
      networks: [49],
      companies: [7429, 3268, 14914],
      nokids: true
    }, {
      id: 'amc',
      title: 'AMC',
      kind: 'network',
      badge: 'AMC',
      networks: [174],
      companies: [],
      nokids: true
    }, {
      id: 'fx',
      title: 'FX',
      kind: 'network',
      badge: 'FX',
      networks: [88, 1035],
      companies: [15990],
      nokids: true
    }, {
      id: 'showtime',
      title: 'Showtime (мережа)',
      kind: 'network',
      badge: 'SHO',
      networks: [67],
      companies: [4343],
      nokids: true
    }];
    function platformById(id) {
      return PLATFORMS.filter(function (p) {
        return p.id === id;
      })[0];
    }

    // Regions offered in every picker. The full list comes from TMDB at runtime (services/providers.js).
    var MAIN_REGIONS = ['UA', 'US', 'GB', 'PL', 'DE', 'ES', 'FR'];

    /*
     * The widest catalogue: TMDB ignores the provider filter without a country, so several countries are read and merged.
     * Chosen for size and variety; weak TVs use the first three.
     */
    var WIDE = 'ALL';
    var WIDE_REGIONS = ['US', 'GB', 'DE', 'PL', 'UA', 'FR', 'JP'];
    var REGION_NAMES = {
      ALL: 'Максимум країн',
      UA: 'Україна',
      US: 'США',
      GB: 'Велика Британія',
      PL: 'Польща',
      DE: 'Німеччина',
      ES: 'Іспанія',
      FR: 'Франція',
      AR: 'Аргентина',
      AT: 'Австрія',
      AU: 'Австралія',
      BE: 'Бельгія',
      BG: 'Болгарія',
      BR: 'Бразилія',
      CA: 'Канада',
      CH: 'Швейцарія',
      CZ: 'Чехія',
      DK: 'Данія',
      EE: 'Естонія',
      FI: 'Фінляндія',
      GR: 'Греція',
      HR: 'Хорватія',
      HU: 'Угорщина',
      IE: 'Ірландія',
      IN: 'Індія',
      IT: 'Італія',
      JP: 'Японія',
      KR: 'Південна Корея',
      LT: 'Литва',
      LV: 'Латвія',
      MD: 'Молдова',
      MX: 'Мексика',
      NL: 'Нідерланди',
      NO: 'Норвегія',
      NZ: 'Нова Зеландія',
      PT: 'Португалія',
      RO: 'Румунія',
      RS: 'Сербія',
      SE: 'Швеція',
      SI: 'Словенія',
      SK: 'Словаччина',
      TR: 'Туреччина'
    };
    function regionName(code) {
      return label('regions', code, REGION_NAMES[code] || code);
    }
    var COUNTRIES = ['UA', 'US', 'GB', 'KR', 'JP', 'FR', 'DE', 'ES', 'IT', 'PL', 'CA', 'AU', 'DK', 'SE', 'NO', 'TR', 'IN', 'BR', 'MX'];
    var LANGUAGES = {
      uk: 'Українська',
      en: 'Англійська',
      ko: 'Корейська',
      ja: 'Японська',
      fr: 'Французька',
      de: 'Німецька',
      es: 'Іспанська',
      it: 'Італійська',
      pl: 'Польська',
      da: 'Данська',
      sv: 'Шведська',
      no: 'Норвезька',
      tr: 'Турецька',
      pt: 'Португальська',
      hi: 'Гінді',
      zh: 'Китайська'
    };

    // Countries counted as European in the "Європейське кіно" collection.
    var EUROPE = 'FR|DE|IT|ES|PL|DK|SE|NO|FI|NL|BE|AT|CH|CZ|PT|GR|IE|IS|HU|RO|UA|EE|LV|LT';

    /*
     * Hand-picked animated series by age. TMDB certificates cannot tell a series for three-year-olds from one for six,
     * so the split is editorial: simple short stories first, longer plots and learning topics later.
     * Ids and original names were checked against the TMDB daily export of 2026-12-28. Age ratings are still verified on load.
     */
    var BY_AGE = {
      3: [12225, 69501, 40050, 2437, 74280, 69926, 65047, 46866, 81240, 3048, 1682, 2304, 138523, 10938, 10821, 92885, 114718, 112442, 67059, 3934, 117162, 45039, 25985, 44095, 19889, 108269, 102562, 139282, 87334, 204087, 76663, 46410],
      4: [57532, 82728, 32388, 79, 1647, 71026, 111474, 39107, 31623, 64198, 106009, 32037, 1458, 9834, 1588, 20407, 19845, 46262, 70823, 127633, 72089, 91433, 10219, 73574, 11982, 10867, 214875, 74495, 73275, 213573, 96650, 8379, 111834, 9262, 3527, 85422, 82279, 69869],
      5: [37472, 132983, 30778, 656, 65417, 46928, 34891, 127635, 74323, 64752, 67098, 76605, 73541, 14766, 7744, 14298, 124747, 135926, 1812, 115895, 88910, 61330, 100975, 80056, 154820, 70437, 113098, 2005, 3902, 89504, 63893, 89387, 110948, 209131, 219056],
      6: [7248, 73472, 35094, 2153, 2979, 96504, 93548, 129604, 33765, 67175, 62181, 82456, 68268, 29452, 10620, 5687, 123591, 38881, 63350, 127289, 133620, 74415, 39952, 7011, 70047, 113378, 1877, 720, 71655, 218576, 66222, 15767]
    };

    /*
     * The "Добірки" section: collections that do not depend on a platform. Names of other languages are in src/locales.
     * Franchises are TMDB collections (films only); ids were checked against the collection_ids export of 2026-12-28.
     */
    var FRANCHISES = [{
      id: 'potter',
      title: 'Гаррі Поттер і Фантастичні звірі',
      collections: [1241, 435259]
    }, {
      id: 'rings',
      title: 'Володар перснів і Гобіт',
      collections: [119, 121938]
    }, {
      id: 'starwars',
      title: 'Зоряні війни',
      collections: [10]
    }, {
      id: 'avengers',
      title: 'Месники та їхні герої',
      collections: [86311, 131292, 131295, 131296, 284433]
    }, {
      id: 'spider',
      title: 'Людина-павук',
      collections: [556, 125574, 531241, 573436]
    }, {
      id: 'batman',
      title: 'Бетмен',
      collections: [120794, 263]
    }, {
      id: 'xmen',
      title: 'Люди Ікс',
      collections: [748]
    }, {
      id: 'bond',
      title: 'Джеймс Бонд',
      collections: [645]
    }, {
      id: 'mission',
      title: 'Місія неможлива',
      collections: [87359]
    }, {
      id: 'fast',
      title: 'Форсаж',
      collections: [9485]
    }, {
      id: 'jurassic',
      title: 'Парк Юрського періоду',
      collections: [328]
    }, {
      id: 'pirates',
      title: 'Пірати Карибського моря',
      collections: [295]
    }, {
      id: 'indiana',
      title: 'Індіана Джонс',
      collections: [84]
    }, {
      id: 'future',
      title: 'Назад у майбутнє',
      collections: [264]
    }, {
      id: 'matrix',
      title: 'Матриця',
      collections: [2344]
    }, {
      id: 'godfather',
      title: 'Хрещений батько',
      collections: [230]
    }, {
      id: 'terminator',
      title: 'Термінатор',
      collections: [528]
    }, {
      id: 'alien',
      title: 'Чужий',
      collections: [8091]
    }, {
      id: 'rocky',
      title: 'Роккі та Крід',
      collections: [1575, 553717]
    }, {
      id: 'wick',
      title: 'Джон Уік',
      collections: [404609]
    }, {
      id: 'hunger',
      title: 'Голодні ігри',
      collections: [131635, 1701563]
    }, {
      id: 'dune',
      title: 'Дюна',
      collections: [726871]
    }, {
      id: 'knives',
      title: 'Ножі наголо',
      collections: [722971]
    }, {
      id: 'homealone',
      title: 'Сам удома',
      collections: [9888]
    }, {
      id: 'toystory',
      title: 'Історія іграшок',
      collections: [10194],
      kids: true
    }, {
      id: 'shrek',
      title: 'Шрек і Кіт у чоботях',
      collections: [2150, 94602],
      kids: true
    }, {
      id: 'iceage',
      title: 'Льодовиковий період',
      collections: [8354],
      kids: true
    }, {
      id: 'madagascar',
      title: 'Мадагаскар',
      collections: [14740],
      kids: true
    }, {
      id: 'cars',
      title: 'Тачки',
      collections: [87118],
      kids: true
    }, {
      id: 'panda',
      title: 'Кунг-фу Панда',
      collections: [77816],
      kids: true
    }, {
      id: 'minions',
      title: 'Нікчемний я та Посіпаки',
      collections: [86066, 544669],
      kids: true
    }, {
      id: 'dragon',
      title: 'Як приборкати дракона',
      collections: [89137],
      kids: true
    }, {
      id: 'frozen',
      title: 'Крижане серце',
      collections: [386382],
      kids: true
    }, {
      id: 'lionking',
      title: 'Король Лев',
      collections: [94032],
      kids: true
    }, {
      id: 'moana',
      title: 'Ваяна',
      collections: [1241984],
      kids: true
    }, {
      id: 'zootopia',
      title: 'Зоотрополіс',
      collections: [1084247],
      kids: true
    }, {
      id: 'paddington',
      title: 'Пригоди Паддінгтона',
      collections: [488924],
      kids: true
    }];
    var TOPICS = [{
      id: 'true',
      title: 'На реальних подіях',
      keywords: '9672',
      votes: 150
    }, {
      id: 'books',
      title: 'За книгами',
      keywords: '818|246466',
      votes: 150
    }, {
      id: 'games',
      title: 'За відеоіграми',
      keywords: '41645',
      votes: 50
    }, {
      id: 'timetravel',
      title: 'Подорожі в часі',
      keywords: '4379',
      votes: 150
    }, {
      id: 'heist',
      title: 'Пограбування',
      keywords: '10051',
      votes: 150
    }, {
      id: 'mafia',
      title: 'Мафія та гангстери',
      keywords: '10391|3149',
      votes: 150
    }, {
      id: 'spies',
      title: 'Шпигуни',
      keywords: '470',
      votes: 150
    }, {
      id: 'apocalypse',
      title: 'Постапокаліпсис і антиутопії',
      keywords: '4458|4565',
      votes: 150
    }, {
      id: 'survival',
      title: 'Виживання',
      keywords: '10349',
      votes: 150
    }, {
      id: 'ww2',
      title: 'Друга світова війна',
      keywords: '1956',
      votes: 150
    }, {
      id: 'biography',
      title: 'Біографії',
      keywords: '5565',
      votes: 150
    }, {
      id: 'whodunit',
      title: 'Хто вбивця?',
      keywords: '12570',
      votes: 50
    }, {
      id: 'twist',
      title: 'З несподіваним фіналом',
      keywords: '275311',
      votes: 50
    }, {
      id: 'sport',
      title: 'Про спорт',
      keywords: '6075',
      votes: 150
    }, {
      id: 'cooking',
      title: 'Про кухню та кухарів',
      keywords: '1918|18293',
      votes: 50
    }, {
      id: 'medical',
      title: 'Про лікарів',
      keywords: '208788|11612',
      votes: 50
    }, {
      id: 'martial',
      title: 'Бойові мистецтва',
      keywords: '779',
      votes: 150
    }, {
      id: 'vampires',
      title: 'Вампіри',
      keywords: '3133',
      votes: 150
    }, {
      id: 'road',
      title: 'Дорожні пригоди',
      keywords: '7312',
      votes: 150
    }, {
      id: 'growing',
      title: 'Про дорослішання',
      keywords: '10683',
      votes: 150
    }];
    var DECADES = [2010, 2000, 1990, 1980, 1970];

    var ADULT$1 = '445|284535|301766|345933|372918|378243|378244|377541|375524|343572|190370|155139|345881|375625';

    /*
     * A collection is data only. Fields:
     *   ttl    - 'popular' (3 h), 'new' (6 h) or 'genre' (24 h), see core/cache.js
     *   specs  - one TMDB discover request per entry: { media, sort, params, votes, days, older, verify }
     *            votes  - 'min' uses the user's threshold, a number is used as is
     *            days   - released within the last N days
     *            older  - released more than N years ago
     *            ids    - a fixed list of titles instead of a discover request
     *            verify - per-title check that discover cannot do: 'age:<group>', 'one_season'
     *            path        - another TMDB list instead of discover, e.g. 'trending/movie/day'
     *            collections - TMDB collection ids: all films of a franchise in the order of release
     *   section - 'picks' for the rows of "Добірки", which do not depend on a platform
     *   brand  - the networks/companies of `params` name a sub-brand and replace the platform's own in origin mode
     *   adult  - belongs to the 18+ section, the only place that asks TMDB for adult titles
     *   only   - platform ids the collection makes sense for
     */
    var ANIMALS = '18165|361118|267848|15162|977|9902';
    var NATURE = '18330|9902|18165|361118|221355';
    var TRAINS = '13008|256087|1544|163671|234673|282843|238738';
    var CARS = '310324|286354|156546|9276|293629|191279';
    var DINOSAURS = '12616|383768';
    var SPACE = '9882|252634|3801|14626|191132';
    var SCIENCE = '1576|287067|14760';
    var EDUCATION = '18257|254384|357892|378932|378923|378931|294318';
    var MUSIC = '4344|283297|12990|248301|155467';
    var CHRISTMAS = '207317|613|252123|336526';
    var ADULT_ANIMATION = '161919|315444';
    var tv = function tv(params, extra) {
      return spec('tv', params, extra);
    };
    var movie = function movie(params, extra) {
      return spec('movie', params, extra);
    };
    function spec(media, params, extra) {
      var result = {
        media: media,
        params: params || {}
      };
      for (var key in extra || {}) result[key] = extra[key];
      return result;
    }
    var RATING = {
      sort: 'rating',
      votes: 'min'
    };

    // An exact certificate: "certification.lte" also lets unrated films through. Every film is checked again by `verify`.
    var G = {
      certification_country: 'US',
      certification: 'G'
    };
    var G_PG = {
      certification_country: 'US',
      certification: 'G|PG'
    };
    function merge(a, b) {
      var result = {};
      for (var key in a) result[key] = a[key];
      for (var _key in b || {}) result[_key] = b[_key];
      return result;
    }
    function kidsTv(params, group, extra) {
      return tv(merge({
        with_genres: '16'
      }, params), merge({
        verify: 'age:' + (group || 'preschool')
      }, extra));
    }
    function byAge(age) {
      return {
        id: 'k_age' + age,
        title: 'Мультсеріали для ' + age + ' років',
        group: 'kids',
        ttl: 'genre',
        kids: true,
        specs: [tv({}, {
          ids: BY_AGE[age],
          verify: 'age:list'
        })]
      };
    }
    function kidsMovie(params) {
      return movie(merge(merge({
        with_genres: '16'
      }, G), params), {
        verify: 'age:preschool'
      });
    }
    function familyMovie() {
      return movie(merge({
        with_genres: '10751'
      }, G_PG), {
        verify: 'age:family'
      });
    }
    function kidsTopic(id, title, keywords) {
      return {
        id: id,
        title: title,
        group: 'kids',
        ttl: 'genre',
        kids: true,
        specs: [kidsTv({
          with_keywords: keywords
        }), kidsMovie({
          with_keywords: keywords
        })]
      };
    }
    function pick(id, title, group, ttl, specs, extra) {
      return merge({
        id: id,
        title: title,
        group: group,
        ttl: ttl,
        section: 'picks',
        specs: specs
      }, extra);
    }
    var trending = function trending(media, period) {
      return spec(media, {}, {
        path: 'trending/' + media + '/' + period
      });
    };

    // Films need more votes than series; the current year has not had time to collect them.
    function bestOf(from, to, votes) {
      var range = function range(date, params) {
        var _merge;
        return merge((_merge = {}, _merge[date + '.gte'] = from + '-01-01', _merge[date + '.lte'] = to + '-12-31', _merge), params);
      };
      return [movie(range('primary_release_date'), {
        sort: 'rating',
        votes: votes[0]
      }), tv(range('first_air_date'), {
        sort: 'rating',
        votes: votes[1]
      })];
    }
    var YEAR = new Date().getFullYear();
    var BEST = [0, 1, 2, 3, 4, 5].map(function (ago) {
      return pick('best_' + (YEAR - ago), 'Найкраще ' + (YEAR - ago), 'best', 'genre', bestOf(YEAR - ago, YEAR - ago, ago ? [800, 250] : [200, 80]), {
        template: ['best_year', YEAR - ago]
      });
    }).concat(DECADES.map(function (year) {
      return pick('best_' + year + 's', 'Найкраще ' + year + '-х', 'best', 'genre', bestOf(year, year + 9, [1500, 400]), {
        template: ['best_decade', year]
      });
    }));
    var franchise = function franchise(f) {
      return pick('f_' + f.id, f.title, 'franchise', 'genre', [movie({}, {
        collections: f.collections
      })]);
    };
    var kidsFranchise = function kidsFranchise(f) {
      return {
        id: 'kf_' + f.id,
        title: f.title,
        nameId: 'f_' + f.id,
        group: 'kids',
        ttl: 'genre',
        kids: true,
        specs: [movie({}, {
          collections: f.collections,
          verify: 'age:family'
        })]
      };
    };
    var topic = function topic(x) {
      return pick('t_' + x.id, x.title, 'topic', 'genre', [movie({
        with_keywords: x.keywords
      }, {
        votes: x.votes
      }), tv({
        with_keywords: x.keywords
      }, {
        votes: Math.round(x.votes / 3)
      })]);
    };
    var PICKS$2 = [pick('p_trend_day', 'У тренді сьогодні', 'trend', 'popular', [trending('movie', 'day'), trending('tv', 'day')]), pick('p_trend_week', 'У тренді цього тижня', 'trend', 'popular', [trending('movie', 'week'), trending('tv', 'week')]), pick('p_evening', 'Подивитися за вечір', 'mood', 'genre', [movie({
      'with_runtime.gte': 60,
      'with_runtime.lte': 100,
      'vote_average.gte': 6.8
    }, {
      votes: 300
    })]), pick('p_weekend', 'Мінісеріал на вихідні', 'mood', 'genre', [tv({
      with_type: '2',
      'vote_average.gte': 7.5
    }, {
      votes: 100
    })]), pick('p_mood', 'Для гарного настрою', 'mood', 'genre', [movie({
      with_genres: '35',
      without_genres: '27,53,80',
      'vote_average.gte': 7
    }, {
      votes: 500
    })]), pick('p_family', 'Уся родина біля екрана', 'mood', 'genre', [familyMovie()], {
      kids: true
    }), pick('p_best_all', 'Найкраще за весь час', 'best', 'genre', [movie({}, {
      sort: 'rating',
      votes: 5000
    }), tv({}, {
      sort: 'rating',
      votes: 1000
    })])].concat(BEST, FRANCHISES.map(franchise), TOPICS.map(topic), [pick('p_ua_new', 'Нове українське кіно', 'ua', 'new', [movie({
      with_origin_country: 'UA'
    }, {
      sort: 'new',
      days: 1500
    })]), pick('p_ua_tv', 'Українські серіали', 'ua', 'genre', [tv({
      with_origin_country: 'UA'
    })]), pick('p_ua_top', 'Найкраще українське кіно', 'ua', 'genre', [movie({
      with_origin_country: 'UA'
    }, {
      sort: 'rating',
      votes: 20
    })]), pick('p_ua_doc', 'Українське документальне', 'ua', 'genre', [movie({
      with_origin_country: 'UA',
      with_genres: '99'
    }), tv({
      with_origin_country: 'UA',
      with_genres: '99'
    })]), pick('p_ua_about', 'Україна на екрані', 'ua', 'genre', [movie({
      with_keywords: '272265'
    }), tv({
      with_keywords: '272265'
    })])]);
    function adultMovie(params, extra) {
      return movie(merge({
        with_keywords: ADULT$1,
        without_genres: '16'
      }, params), merge({
        adult: true,
        verify: 'adult'
      }, extra));
    }
    var COLLECTIONS = [
    // Main
    {
      id: 'popular',
      title: 'Популярне зараз',
      group: 'main',
      ttl: 'popular',
      on: true,
      specs: [tv(), movie()]
    }, {
      id: 'popular_tv',
      title: 'Популярні серіали',
      group: 'main',
      ttl: 'popular',
      specs: [tv({
        without_genres: '16,10764,10767'
      })]
    }, {
      id: 'popular_movie',
      title: 'Популярні фільми',
      group: 'main',
      ttl: 'popular',
      specs: [movie({
        without_genres: '16'
      })]
    }, {
      id: 'new_tv',
      title: 'Нові серіали',
      group: 'main',
      ttl: 'new',
      on: true,
      specs: [tv({}, {
        sort: 'new',
        days: 540,
        votes: 3
      })]
    }, {
      id: 'new_movie',
      title: 'Нові фільми',
      group: 'main',
      ttl: 'new',
      on: true,
      specs: [movie({}, {
        sort: 'new',
        days: 540,
        votes: 3
      })]
    }, {
      id: 'top_tv',
      title: 'Найкращі серіали',
      group: 'main',
      ttl: 'genre',
      on: true,
      specs: [tv({}, RATING)]
    }, {
      id: 'top_movie',
      title: 'Найкращі фільми',
      group: 'main',
      ttl: 'genre',
      on: true,
      specs: [movie({}, RATING)]
    }, {
      id: 'cartoon_tv',
      title: 'Мультсеріали',
      group: 'main',
      ttl: 'popular',
      on: true,
      specs: [tv({
        with_genres: '16'
      })]
    }, {
      id: 'kids_tv',
      title: 'Дитячі мультсеріали',
      group: 'main',
      ttl: 'popular',
      on: true,
      kids: true,
      specs: [tv({
        with_genres: '16,10762'
      })]
    }, {
      id: 'cartoon_movie',
      title: 'Повнометражні мультфільми',
      group: 'main',
      ttl: 'popular',
      on: true,
      specs: [movie({
        with_genres: '16',
        'with_runtime.gte': 60
      })]
    }, {
      id: 'family',
      title: 'Сімейний перегляд',
      group: 'main',
      ttl: 'genre',
      on: true,
      kids: true,
      specs: [familyMovie()]
    }, {
      id: 'all_tv',
      title: 'Усі серіали',
      group: 'main',
      ttl: 'genre',
      on: true,
      last: true,
      specs: [tv()]
    }, {
      id: 'all_movie',
      title: 'Усі фільми',
      group: 'main',
      ttl: 'genre',
      on: true,
      last: true,
      specs: [movie()]
    },
    // Genres
    {
      id: 'scifi',
      title: 'Фантастика',
      group: 'genre',
      ttl: 'genre',
      on: true,
      specs: [tv({
        with_genres: '10765'
      }), movie({
        with_genres: '878'
      })]
    }, {
      id: 'fantasy',
      title: 'Фентезі',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '14'
      })]
    }, {
      id: 'adventure',
      title: 'Пригоди',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '12'
      }), tv({
        with_genres: '10759'
      })]
    }, {
      id: 'action',
      title: 'Бойовики',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '28'
      })]
    }, {
      id: 'comedy',
      title: 'Комедії',
      group: 'genre',
      ttl: 'genre',
      on: true,
      specs: [movie({
        with_genres: '35'
      }), tv({
        with_genres: '35'
      })]
    }, {
      id: 'drama',
      title: 'Драми',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '18'
      }), movie({
        with_genres: '18'
      })]
    }, {
      id: 'thriller',
      title: 'Трилери',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '53'
      })]
    }, {
      id: 'mystery',
      title: 'Детективи',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '9648'
      }), movie({
        with_genres: '9648'
      })]
    }, {
      id: 'crime',
      title: 'Кримінал',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '80'
      }), movie({
        with_genres: '80'
      })]
    }, {
      id: 'horror',
      title: 'Жахи',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '27'
      })]
    }, {
      id: 'romance',
      title: 'Романтичні фільми',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '10749'
      })]
    }, {
      id: 'history',
      title: 'Історичні фільми',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '36'
      })]
    }, {
      id: 'war',
      title: 'Воєнні фільми',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '10752'
      })]
    }, {
      id: 'doc_movie',
      title: 'Документальні фільми',
      group: 'genre',
      ttl: 'genre',
      specs: [movie({
        with_genres: '99'
      })]
    }, {
      id: 'doc_tv',
      title: 'Документальні серіали',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '99'
      })]
    }, {
      id: 'reality',
      title: 'Реаліті-шоу',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '10764'
      })]
    }, {
      id: 'anime',
      title: 'Аніме',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '16',
        with_original_language: 'ja'
      }), movie({
        with_genres: '16',
        with_original_language: 'ja'
      })]
    }, {
      id: 'adult_animation',
      title: 'Анімація для дорослих',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_genres: '16',
        with_keywords: ADULT_ANIMATION
      }), movie({
        with_genres: '16',
        with_keywords: ADULT_ANIMATION
      })]
    }, {
      id: 'miniseries',
      title: 'Мінісеріали',
      group: 'genre',
      ttl: 'genre',
      specs: [tv({
        with_type: '2'
      })]
    },
    // Themes
    {
      id: 'one_season',
      title: 'Серіали з одним сезоном',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_status: '3|4'
      }, {
        verify: 'one_season'
      })]
    }, {
      id: 'ended',
      title: 'Завершені серіали',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_status: '3'
      })]
    }, {
      id: 'movie_8',
      title: 'Фільми з рейтингом від 8',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        'vote_average.gte': 8
      }, RATING)]
    }, {
      id: 'tv_8',
      title: 'Серіали з рейтингом від 8',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        'vote_average.gte': 8
      }, RATING)]
    }, {
      id: 'movie_90',
      title: 'Фільми до 90 хвилин',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        'with_runtime.gte': 40,
        'with_runtime.lte': 90
      })]
    }, {
      id: 'tv_short',
      title: 'Серіали з короткими епізодами',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        'with_runtime.gte': 1,
        'with_runtime.lte': 30,
        without_genres: '10762'
      })]
    }, {
      id: 'korean',
      title: 'Корейські серіали',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_original_language: 'ko'
      })]
    }, {
      id: 'british',
      title: 'Британські серіали',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_origin_country: 'GB'
      })]
    }, {
      id: 'european',
      title: 'Європейське кіно',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_origin_country: EUROPE
      })]
    }, {
      id: 'ukrainian',
      title: 'Українські фільми та серіали',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_origin_country: 'UA'
      }), tv({
        with_origin_country: 'UA'
      })]
    }, {
      id: 'christmas',
      title: 'Різдвяні та новорічні фільми',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_keywords: CHRISTMAS
      })]
    }, {
      id: 'nature',
      title: 'Про природу та тварин',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_genres: '99',
        with_keywords: NATURE
      }), movie({
        with_genres: '99',
        with_keywords: NATURE
      })]
    }, {
      id: 'space',
      title: 'Про космос',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_keywords: SPACE
      }), tv({
        with_keywords: SPACE
      })]
    }, {
      id: 'dinosaurs',
      title: 'Про динозаврів',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_keywords: DINOSAURS
      }), tv({
        with_keywords: DINOSAURS
      })]
    }, {
      id: 'science',
      title: 'Про технології та науку',
      group: 'theme',
      ttl: 'genre',
      specs: [tv({
        with_genres: '99',
        with_keywords: SCIENCE
      }), movie({
        with_genres: '99',
        with_keywords: SCIENCE
      })]
    }, {
      id: 'superheroes',
      title: 'Супергерої',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        with_keywords: '9715'
      }), tv({
        with_keywords: '9715'
      })]
    }, {
      id: 'hidden_gems',
      title: 'Приховані перлини',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        'vote_average.gte': 7.2,
        'vote_count.lte': 600
      }, {
        sort: 'rating',
        votes: 60
      }), tv({
        'vote_average.gte': 7.6,
        'vote_count.lte': 300
      }, {
        sort: 'rating',
        votes: 30
      })]
    }, {
      id: 'classics',
      title: 'Класика платформи',
      group: 'theme',
      ttl: 'genre',
      specs: [movie({
        'vote_average.gte': 7
      }, {
        sort: 'votes',
        older: 20,
        votes: 'min'
      }), tv({
        'vote_average.gte': 7
      }, {
        sort: 'votes',
        older: 15,
        votes: 50
      })]
    },
    // Platform specific
    {
      id: 'netflix_originals',
      title: 'Серіали мережі Netflix',
      group: 'brand',
      ttl: 'popular',
      brand: true,
      only: ['netflix', 'netflix_ua'],
      specs: [tv({
        with_networks: '213'
      })]
    }, {
      id: 'crime_docs',
      title: 'Кримінальні документальні серіали',
      group: 'brand',
      ttl: 'genre',
      specs: [tv({
        with_genres: '99,80'
      })]
    }, {
      id: 'standup',
      title: 'Стендап',
      group: 'brand',
      ttl: 'genre',
      specs: [movie({
        with_keywords: '9716|276162'
      })]
    }, {
      id: 'disney_animation',
      title: 'Disney Animation',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [movie({
        with_companies: '6125|171656'
      })]
    }, {
      id: 'pixar',
      title: 'Pixar',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [movie({
        with_companies: '3'
      }), tv({
        with_companies: '3'
      })]
    }, {
      id: 'marvel',
      title: 'Marvel',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [movie({
        with_companies: '420|7505'
      }), tv({
        with_companies: '420|7505|38679|13252'
      })]
    }, {
      id: 'lucasfilm',
      title: 'Star Wars та Lucasfilm',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [tv({
        with_companies: '1|108270'
      }), movie({
        with_companies: '1|108270'
      })]
    }, {
      id: 'natgeo',
      title: 'National Geographic',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [tv({
        with_networks: '43|1043'
      }), movie({
        with_companies: '7521|114038|189457'
      })]
    }, {
      id: 'disney_junior',
      title: 'Disney Junior',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      kids: true,
      specs: [tv({
        with_networks: '281'
      })]
    }, {
      id: 'disney_classic',
      title: 'Класичні мультфільми Disney',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['disney'],
      specs: [movie({
        with_companies: '2|3166|6125|171656',
        with_genres: '16'
      }, {
        sort: 'votes',
        older: 25
      })]
    }, {
      id: 'hbo_series',
      title: 'Серіали HBO',
      group: 'brand',
      ttl: 'popular',
      brand: true,
      only: ['hbomax'],
      specs: [tv({
        with_networks: '49'
      })]
    }, {
      id: 'dc',
      title: 'DC',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['hbomax'],
      specs: [movie({
        with_companies: '9993|128064|184898'
      }), tv({
        with_companies: '9993|128064|184898'
      })]
    }, {
      id: 'warner',
      title: 'Warner Bros.',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['hbomax'],
      specs: [movie({
        with_companies: '174'
      }), tv({
        with_companies: '1957'
      })]
    }, {
      id: 'cartoon_network',
      title: 'Cartoon Network',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['hbomax'],
      specs: [tv({
        with_networks: '56'
      })]
    }, {
      id: 'adult_swim',
      title: 'Adult Swim',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['hbomax'],
      specs: [tv({
        with_networks: '80'
      })]
    }, {
      id: 'crime_drama',
      title: 'Кримінальні драми',
      group: 'brand',
      ttl: 'genre',
      specs: [tv({
        with_genres: '80,18'
      })]
    }, {
      id: 'apple_series',
      title: 'Серіали Apple TV+',
      group: 'brand',
      ttl: 'popular',
      brand: true,
      only: ['apple'],
      specs: [tv({
        with_networks: '2552'
      })]
    }, {
      id: 'apple_movies',
      title: 'Фільми Apple Studios',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['apple'],
      specs: [movie({
        with_companies: '194232'
      })]
    }, {
      id: 'amazon_originals',
      title: 'Серіали Prime Video',
      group: 'brand',
      ttl: 'popular',
      brand: true,
      only: ['prime'],
      specs: [tv({
        with_networks: '1024'
      })]
    }, {
      id: 'nickelodeon',
      title: 'Nickelodeon',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['paramount'],
      specs: [tv({
        with_networks: '13'
      })]
    }, {
      id: 'nick_jr',
      title: 'Nick Jr.',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['paramount', 'nickelodeon'],
      kids: true,
      specs: [tv({
        with_networks: '35'
      })]
    }, {
      id: 'star_trek',
      title: 'Star Trek',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['paramount'],
      specs: [tv({
        with_keywords: '327763'
      }), movie({
        with_keywords: '327763'
      })]
    }, {
      id: 'showtime',
      title: 'Showtime',
      group: 'brand',
      ttl: 'genre',
      brand: true,
      only: ['paramount'],
      specs: [tv({
        with_networks: '67'
      })]
    },
    // Kids. Every title is checked by its own age ratings; discover/tv has no certification filter at all.
    {
      id: 'k_series',
      title: 'Дитячі мультсеріали',
      group: 'kids',
      ttl: 'popular',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762'
      }, 'user')]
    }, byAge(3), byAge(4), byAge(5), byAge(6), {
      id: 'k_new',
      title: 'Нові мультсеріали',
      group: 'kids',
      ttl: 'new',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762'
      }, 'user', {
        sort: 'new',
        days: 1100
      })]
    }, {
      id: 'k_top',
      title: 'Найкращі мультсеріали',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762'
      }, 'user', {
        sort: 'rating',
        votes: 30
      })]
    }, {
      id: 'k_classic',
      title: 'Класика мультсеріалів',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762'
      }, 'user', {
        sort: 'votes',
        older: 15
      })]
    }, {
      id: 'k_disney_junior',
      title: 'Мультсеріали Disney Junior',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      brand: true,
      specs: [kidsTv({
        with_networks: '281|2991'
      }, 'user')]
    }, {
      id: 'k_nick_jr',
      title: 'Мультсеріали Nick Jr.',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      brand: true,
      specs: [kidsTv({
        with_networks: '35'
      }, 'user')]
    }, {
      id: 'k_pbs',
      title: 'Мультсеріали PBS Kids',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      brand: true,
      specs: [kidsTv({
        with_networks: '122'
      }, 'user')]
    }, {
      id: 'k_cbeebies',
      title: 'Мультсеріали CBeebies',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      brand: true,
      specs: [kidsTv({
        with_networks: '166'
      }, 'user')]
    }, {
      id: 'k_movies',
      title: 'Повнометражні мультфільми',
      group: 'kids',
      ttl: 'popular',
      kids: true,
      specs: [kidsMovie({
        'with_runtime.gte': 60
      })]
    }, {
      id: 'k_toddler',
      title: 'Для найменших',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762',
        'with_runtime.gte': 1,
        'with_runtime.lte': 15
      }, 'toddler')]
    }, {
      id: 'k_preschool',
      title: 'Для дошкільнят',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_genres: '16,10762'
      }, 'preschool')]
    }, {
      id: 'k_education',
      title: 'Розвивальні мультсеріали',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: EDUCATION
      })]
    }, {
      id: 'k_animals',
      title: 'Про тварин',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: ANIMALS
      }), kidsMovie({
        with_keywords: ANIMALS
      })]
    }, {
      id: 'k_cars',
      title: 'Про машинки',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: CARS
      }), kidsMovie({
        with_keywords: CARS
      })]
    }, {
      id: 'k_trains',
      title: 'Про потяги',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: TRAINS
      }), kidsMovie({
        with_keywords: TRAINS
      })]
    }, {
      id: 'k_dinosaurs',
      title: 'Про динозаврів',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: DINOSAURS
      }), kidsMovie({
        with_keywords: DINOSAURS
      })]
    }, {
      id: 'k_music',
      title: 'Музичні мультфільми',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        with_keywords: MUSIC
      }), kidsMovie({
        with_keywords: MUSIC
      })]
    }, {
      id: 'k_short',
      title: 'Короткі мультики до 15 хвилин',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [kidsTv({
        'with_runtime.gte': 1,
        'with_runtime.lte': 15
      }, 'user')]
    }, {
      id: 'k_family',
      title: 'Для всієї родини',
      group: 'kids',
      ttl: 'genre',
      kids: true,
      specs: [familyMovie()]
    }, kidsTopic('k_tales', 'Казки', '3205'), kidsTopic('k_dragons', 'Про драконів', '12554'), kidsTopic('k_pirates', 'Про піратів', '12988'), kidsTopic('k_robots', 'Про роботів', '14544'), kidsTopic('k_friends', 'Про дружбу', '6054'),
    // 18+
    {
      id: 'x_popular',
      title: 'Популярне 18+',
      group: 'adult',
      ttl: 'popular',
      adult: true,
      specs: [adultMovie()]
    }, {
      id: 'x_new',
      title: 'Нове 18+',
      group: 'adult',
      ttl: 'new',
      adult: true,
      specs: [adultMovie({}, {
        sort: 'new',
        days: 1100
      })]
    }, {
      id: 'x_top',
      title: 'Найкраще за оцінками 18+',
      group: 'adult',
      ttl: 'genre',
      adult: true,
      specs: [adultMovie({}, {
        sort: 'rating',
        votes: 10
      })]
    }, {
      id: 'x_parody',
      title: 'Пародії 18+',
      group: 'adult',
      ttl: 'genre',
      adult: true,
      specs: [adultMovie({
        with_keywords: '155139'
      })]
    }, {
      id: 'x_classic',
      title: 'Класика 18+',
      group: 'adult',
      ttl: 'genre',
      adult: true,
      specs: [adultMovie({}, {
        sort: 'votes',
        older: 25
      })]
    }, {
      id: 'x_all',
      title: 'Усе 18+',
      group: 'adult',
      ttl: 'genre',
      adult: true,
      specs: [adultMovie({}, {
        sort: 'votes'
      })]
    }].concat(FRANCHISES.filter(function (f) {
      return f.kids;
    }).map(kidsFranchise), PICKS$2);
    var GROUPS = {
      main: 'Основні',
      genre: 'Жанри',
      theme: 'Тематичні',
      brand: 'Добірки платформи',
      kids: 'Дітям',
      adult: '18+',
      trend: 'У тренді',
      mood: 'За настроєм',
      best: 'Найкраще за роками',
      franchise: 'Франшизи',
      topic: 'Теми',
      ua: 'Українське'
    };

    // Blocks of the "Добірки" page, in the order of its rows.
    var PICK_GROUPS = ['trend', 'mood', 'best', 'franchise', 'topic', 'ua'];
    var index = {};
    COLLECTIONS.forEach(function (c) {
      index[c.id] = c;
    });
    function collectionById(id) {
      return index[id];
    }

    // TMDB uses different genre ids for movies and series, so filters work with these keys.
    var GENRES = [{
      key: 'animation',
      title: 'Анімація',
      movie: 16,
      tv: 16
    }, {
      key: 'kids',
      title: 'Дитячі',
      movie: null,
      tv: 10762
    }, {
      key: 'family',
      title: 'Сімейні',
      movie: 10751,
      tv: 10751
    }, {
      key: 'scifi',
      title: 'Фантастика',
      movie: 878,
      tv: 10765
    }, {
      key: 'fantasy',
      title: 'Фентезі',
      movie: 14,
      tv: 10765
    }, {
      key: 'adventure',
      title: 'Пригоди',
      movie: 12,
      tv: 10759
    }, {
      key: 'action',
      title: 'Бойовики',
      movie: 28,
      tv: 10759
    }, {
      key: 'comedy',
      title: 'Комедії',
      movie: 35,
      tv: 35
    }, {
      key: 'drama',
      title: 'Драми',
      movie: 18,
      tv: 18
    }, {
      key: 'thriller',
      title: 'Трилери',
      movie: 53,
      tv: null
    }, {
      key: 'mystery',
      title: 'Детективи',
      movie: 9648,
      tv: 9648
    }, {
      key: 'crime',
      title: 'Кримінал',
      movie: 80,
      tv: 80
    }, {
      key: 'horror',
      title: 'Жахи',
      movie: 27,
      tv: null
    }, {
      key: 'romance',
      title: 'Романтика',
      movie: 10749,
      tv: null
    }, {
      key: 'history',
      title: 'Історичні',
      movie: 36,
      tv: null
    }, {
      key: 'war',
      title: 'Воєнні',
      movie: 10752,
      tv: 10768
    }, {
      key: 'documentary',
      title: 'Документальні',
      movie: 99,
      tv: 99
    }, {
      key: 'music',
      title: 'Музика',
      movie: 10402,
      tv: null
    }, {
      key: 'western',
      title: 'Вестерни',
      movie: 37,
      tv: 37
    }, {
      key: 'reality',
      title: 'Реаліті-шоу',
      movie: null,
      tv: 10764
    }];
    function genreByKey(key) {
      return GENRES.filter(function (g) {
        return g.key === key;
      })[0];
    }

    /*
     * Rules of the 18+ section. It lists TMDB records of films made for adults; nothing here plays or links to video.
     * Anything that hints at minors, incest, violence or animals is excluded twice: by keyword ids in the request and by words
     * in the titles, description and keywords of every single film. Animation is excluded as a whole.
     */
    var EXCLUDED_KEYWORDS = [2337, 2087, 6270, 516, 704, 570, 11161, 10809, 18068, 33841, 33910, 41172, 156777, 159818, 160089, 169618, 171341, 180487, 222303, 295124, 296608, 330893, 332173, 342470, 350689, 351386, 354897, 355253, 361959, 390054, 198385, 210024, 161919, 272027];
    var WORDS = ['teen\\w*', 'minors?', 'under ?age\\w*', 'child\\w*', 'kids?', 'school\\w*', 'high ?school\\w*', 'students?', 'pupils?', 'loli\\w*', 'shota\\w*', 'jail ?bait', 'barely legal', 'young (?:girl|boy)s?', 'little (?:girl|boy)s?', 'pre-?teen\\w*', 'adolesc\\w*', 'incest\\w*', 'step ?(?:daughter|son|sister|brother)s?', 'rape\\w*', 'raping', 'forced', 'non-?consen\\w*', 'pa?edo\\w*', 'bestial\\w*', 'zoophil\\w*', 'coleg\\w*', 'escolar\\w*', 'ecoli[eè]re\\w*', 'lyc[eé]e\\w*', 'sch[uü]l\\w*', 'babysitters?'];
    var LATIN = new RegExp('(?:^|[^a-z])(?:' + WORDS.join('|') + ')(?:[^a-z]|$)', 'i');
    var OTHER = /女子校生|女子高生|女学生|少女|制服|школ|неповноліт|несовершеннолет|підліт|подрост|дитяч|детск|дитин|дочк|інцест|инцест|зґвалт|изнасил/i;
    function isForbidden(texts) {
      return (texts || []).some(function (text) {
        return LATIN.test(text || '') || OTHER.test(text || '');
      });
    }

    /*
     * Builds TMDB discover requests. Pure functions: everything user dependent comes in arguments.
     * In TMDB filters "," means AND and "|" means OR; one filter cannot mix them.
     */
    var SORTS = {
      popular: {
        title: 'За популярністю',
        movie: 'popularity.desc',
        tv: 'popularity.desc'
      },
      rating: {
        title: 'За рейтингом',
        movie: 'vote_average.desc',
        tv: 'vote_average.desc'
      },
      new: {
        title: 'Спочатку нові',
        movie: 'primary_release_date.desc',
        tv: 'first_air_date.desc'
      },
      old: {
        title: 'Спочатку старі',
        movie: 'primary_release_date.asc',
        tv: 'first_air_date.asc'
      },
      votes: {
        title: 'За кількістю оцінок',
        movie: 'vote_count.desc',
        tv: 'vote_count.desc'
      },
      title: {
        title: 'За назвою',
        movie: 'title.asc',
        tv: 'name.asc'
      }
    };
    var DATE = {
      movie: 'primary_release_date',
      tv: 'first_air_date'
    };
    function copy(object) {
      var result = {};
      for (var key in object) result[key] = object[key];
      return result;
    }
    function tighten(params, name, value) {
      if (value === undefined || value === null || value === '') return;
      var current = params[name];
      if (current === undefined) params[name] = value;else if (/\.gte$/.test(name)) params[name] = value > current ? value : current;else params[name] = value < current ? value : current;
    }

    // Sets a single-value filter; false when the collection already demands something else.
    function narrow(params, name, value) {
      var current = params[name];
      if (current !== undefined && String(current).split('|').indexOf(value) < 0) return false;
      params[name] = value;
      return true;
    }

    /**
     * Adds user filters to a collection spec. Returns null when they contradict the spec,
     * e.g. "Корейська" inside "Британські серіали" would otherwise silently leave the collection.
     */
    function applyFilters(spec, filters) {
      var result = copy(spec);
      var params = result.params = copy(spec.params);
      var date = DATE[spec.media];
      var f = filters || {};
      if (f.type && f.type !== spec.media) return null;
      var keys = f.genres || (f.genre ? [f.genre] : []);
      var _loop = function _loop() {
          var genre = genreByKey(keys[i]);
          var other = spec.media === 'tv' ? 'movie' : 'tv';

          // "Анімація" + "Дитячі" for movies: movies have no kids genre, family is the closest one.
          var id = genre && (genre[spec.media] || (genre.key === 'kids' ? 10751 : null));
          if (!id) return {
            v: null
          };
          var present = params.with_genres ? String(params.with_genres).split(',') : [];
          if (present.indexOf(String(id)) < 0) present.push(String(id));
          params.with_genres = present.join(',');
          if (params.without_genres && genre[other] !== undefined) {
            params.without_genres = String(params.without_genres).split(',').filter(function (g) {
              return g !== String(id);
            }).join(',') || undefined;
          }
        },
        _ret;
      for (var i = 0; i < keys.length; i++) {
        _ret = _loop();
        if (_ret) return _ret.v;
      }
      if (f.year_from) tighten(params, date + '.gte', f.year_from + '-01-01');
      if (f.year_to) tighten(params, date + '.lte', f.year_to + '-12-31');
      if (f.min_rating) tighten(params, 'vote_average.gte', Number(f.min_rating));
      if (f.min_runtime) tighten(params, 'with_runtime.gte', Number(f.min_runtime));
      if (f.max_runtime) {
        tighten(params, 'with_runtime.lte', Number(f.max_runtime));
        tighten(params, 'with_runtime.gte', 1); // titles without a known runtime are stored as 0
      }
      if (f.country && !narrow(params, 'with_origin_country', f.country)) return null;
      if (f.lang && !narrow(params, 'with_original_language', f.lang)) return null;

      // A rating filter without enough votes only finds noise.
      if (f.min_rating && !result.votes) result.votes = 'min';
      if (f.sort && SORTS[f.sort]) {
        result.sort = f.sort;
        if (f.sort === 'rating' && !result.votes) result.votes = 'min';

        // "Нові" are limited to recent months; another order means the user wants the whole list.
        if (f.sort !== 'new') delete result.days;
      }
      return result;
    }
    function isoDate(time) {
      return new Date(time).toISOString().slice(0, 10);
    }
    function yearsAgo(now, years) {
      var date = new Date(now);
      date.setUTCFullYear(date.getUTCFullYear() - years);
      return isoDate(date.getTime());
    }

    // The same filters for titles that come from a list and not from discover.
    function matches(card, params, runtime) {
      var values = {
        first_air_date: card.first_air_date || '',
        primary_release_date: card.release_date || '',
        vote_average: card.vote_average || 0,
        vote_count: card.vote_count || 0,
        with_runtime: runtime || 0
      };
      var has = function has(list, wanted) {
        return String(wanted).split('|').some(function (v) {
          return (list || []).map(String).indexOf(v) >= 0;
        });
      };
      return Object.keys(params).every(function (name) {
        var wanted = params[name];
        var range = name.match(/^(.+)\.(gte|lte)$/);
        if (wanted === undefined) return true;
        if (range) return range[2] === 'gte' ? values[range[1]] >= wanted : values[range[1]] && values[range[1]] <= wanted;
        if (name === 'with_genres') return String(wanted).split(',').every(function (id) {
          return has(card.genre_ids, id);
        });
        if (name === 'with_origin_country') return has(card.origin_country, wanted);
        if (name === 'with_original_language') return has([card.original_language], wanted);
        return true;
      });
    }

    /** Order of two cards under a sort key, the same one TMDB applies. */
    function compare(sort, a, b) {
      var date = function date(c) {
        return c.release_date || c.first_air_date || '';
      };
      var name = function name(c) {
        return c.title || c.name || '';
      };
      if (sort === 'rating') return b.vote_average - a.vote_average;
      if (sort === 'votes') return b.vote_count - a.vote_count;
      if (sort === 'new') return date(b) < date(a) ? -1 : date(b) > date(a) ? 1 : 0;
      if (sort === 'old') return date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : 0;
      if (sort === 'title') return name(a).localeCompare(name(b));
      return b.popularity - a.popularity;
    }

    /**
     * source: { mode, region, monetization, providers, networks, companies, studio }
     * settings: { language, min_votes, now, only_released, small_child }
     * Returns { path, params } or null when TMDB has no way to answer (e.g. movies of a TV network without a studio).
     */
    function buildQuery(spec, source, settings, page, brand) {
      // Trending lists take no conditions.
      if (spec.path) return {
        path: spec.path,
        params: {
          language: settings.language,
          page: page
        }
      };
      var params = copy(spec.params);
      var date = DATE[spec.media];
      var now = settings.now || Date.now();
      var sort = SORTS[spec.sort || 'popular'];
      if (source.mode === 'provider') {
        if (!source.providers.length) return null;
        params.with_watch_providers = source.providers.join('|');
        params.watch_region = source.region;
        params.with_watch_monetization_types = source.monetization || 'flatrate';
      } else if (source.mode === 'origin' && !(brand && (params.with_networks || params.with_companies || params.with_keywords))) {
        if (spec.media === 'tv' && !source.studio) {
          if (!source.networks.length) return null;
          params.with_networks = source.networks.join('|');
        } else {
          if (!source.companies.length) return null;
          params.with_companies = source.companies.join('|');
        }
      }
      if (spec.days) tighten(params, date + '.gte', isoDate(now - spec.days * 86400000));
      if (spec.older) tighten(params, date + '.lte', yearsAgo(now, spec.older));

      // Announced titles have no place in date-sorted lists.
      if (spec.sort === 'new' || spec.sort === 'old' || settings.only_released) tighten(params, date + '.lte', isoDate(now));
      var votes = spec.votes === 'min' ? Number(settings.min_votes) : spec.votes;
      if (votes) tighten(params, 'vote_count.gte', votes);
      if (settings.small_child) {
        var genres = params.with_genres ? String(params.with_genres).split(',') : [];
        if (genres.indexOf('16') < 0) genres.push('16');
        params.with_genres = genres.join(',');
      }
      params.sort_by = sort[spec.media];
      params.include_adult = spec.adult ? 'true' : 'false';
      if (spec.adult) params.without_keywords = EXCLUDED_KEYWORDS.join(',');
      params.language = settings.language;
      params.page = page;
      return {
        path: 'discover/' + spec.media,
        params: params
      };
    }

    /*
     * User collections and settings import. Everything that comes from outside is rebuilt field by field,
     * so unknown keys never reach the storage and names cannot carry markup.
     */
    var MAX_CUSTOM = 50;
    var MAX_IMPORT = 200000;
    var CODE = /^[A-Za-z]{2}$/;
    var CHOICES = {
      content_lang: ['auto', 'uk', 'en', 'lampa'],
      mode: ['provider', 'origin'],
      monetization: ['flatrate', 'flatrate|free|ads'],
      cards: ['10', '15', '20'],
      first_rows: ['3', '4', '5'],
      min_votes: ['20', '50', '100', '200', '500'],
      kids_age: ['toddler', 'preschool', 'school'],
      kids_runtime: ['0', '10', '15', '30'],
      cache_time: ['short', 'normal', 'long'],
      poster: ['lampa', 'w200', 'w300', 'w500']
    };
    function number(value, min, max) {
      var n = parseFloat(value);
      return isNaN(n) ? 0 : Math.min(max, Math.max(min, n));
    }
    function cleanName(value) {
      return String(value === undefined || value === null ? '' : value).replace(/[<>&"'`{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    }
    function code(value) {
      return CODE.test(value || '') ? String(value) : '';
    }

    // A country or the merged catalogue.
    function region(value) {
      return value === WIDE ? WIDE : code(value).toUpperCase();
    }
    function newCustomId() {
      return 'custom_' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    }
    function validateCustom(item) {
      if (!item || typeof item !== 'object') return null;
      var title = cleanName(item.title);
      if (!title || !platformById(item.platform) || !/^custom_[a-z0-9]{1,20}$/.test(item.id)) return null;
      return {
        id: item.id,
        title: title,
        platform: item.platform,
        media: ['tv', 'movie', 'both'].indexOf(item.media) >= 0 ? item.media : 'both',
        genres: (Array.isArray(item.genres) ? item.genres : []).filter(function (key) {
          return genreByKey(key);
        }).slice(0, 5),
        max_runtime: number(item.max_runtime, 0, 400),
        min_rating: number(item.min_rating, 0, 9.5),
        year_from: number(item.year_from, 0, 2100),
        year_to: number(item.year_to, 0, 2100),
        country: code(item.country).toUpperCase(),
        lang: code(item.lang).toLowerCase(),
        sort: SORTS[item.sort] ? item.sort : 'popular',
        enabled: item.enabled !== false,
        menu: item.menu === true
      };
    }
    function customToCollection(item) {
      var medias = item.media === 'both' ? ['tv', 'movie'] : [item.media];
      var specs = medias.map(function (media) {
        return applyFilters({
          media: media,
          params: {},
          sort: item.sort,
          votes: item.sort === 'rating' ? 'min' : 0
        }, item);
      }).filter(Boolean);
      return {
        id: item.id,
        title: item.title,
        group: 'custom',
        ttl: item.sort === 'new' ? 'new' : 'genre',
        custom: true,
        specs: specs
      };
    }
    function fail() {
      throw new Error(t('import_invalid'));
    }
    function plain(value) {
      if (value === undefined) return {};
      if (!value || typeof value !== 'object' || Array.isArray(value)) fail();
      return value;
    }
    function list(value) {
      if (value === undefined) return [];
      if (!Array.isArray(value)) fail();
      return value;
    }
    function validateExport(text) {
      if (typeof text !== 'string' || text.length > MAX_IMPORT) fail();
      var source;
      try {
        source = JSON.parse(text);
      } catch (e) {
        fail();
      }
      if (!source || source.app !== 'lampa-streamhub' || source.format !== 1) fail();
      var result = {
        general: {},
        platforms: {
          order: [],
          enabled: {},
          region: {},
          mode: {}
        },
        rows: {},
        custom: [],
        kids_excluded: []
      };
      var general = plain(source.general);
      var saved = plain(source.platforms);
      var isPlatform = function isPlatform(id) {
        return typeof id === 'string' && Boolean(platformById(id));
      };
      for (var name in DEFAULTS) {
        var value = general[name];
        if (value === undefined || name === 'adult_menu') continue;
        if (typeof DEFAULTS[name] === 'boolean') {
          if (typeof value !== 'boolean') fail();
        } else if (name === 'region') {
          if (!region(value)) fail();
        } else if (CHOICES[name].indexOf(String(value)) < 0) fail();
        result.general[name] = name === 'region' ? region(value) : value;
      }
      result.platforms.order = list(saved.order).filter(isPlatform);
      result.kids_excluded = list(source.kids_excluded).filter(isPlatform);
      var enabled = plain(saved.enabled);
      var regions = plain(saved.region);
      var mode = plain(saved.mode);
      PLATFORMS.forEach(function (p) {
        if (typeof enabled[p.id] === 'boolean') result.platforms.enabled[p.id] = enabled[p.id];
        if (region(regions[p.id])) result.platforms.region[p.id] = region(regions[p.id]);
        if (CHOICES.mode.indexOf(mode[p.id]) >= 0) result.platforms.mode[p.id] = mode[p.id];
      });
      result.custom = list(source.custom).slice(0, MAX_CUSTOM).map(function (item) {
        return validateCustom(item) || fail();
      });
      var rows = plain(source.rows);
      var isRow = function isRow(id) {
        return Boolean(collectionById(id)) || result.custom.some(function (c) {
          return c.id === id;
        });
      };
      PLATFORMS.map(function (p) {
        return p.id;
      }).concat('kids', 'picks').forEach(function (id) {
        if (rows[id] === undefined) return;
        var states = plain(plain(rows[id]).enabled);
        var clean = {
          order: list(rows[id].order).filter(isRow),
          enabled: {}
        };
        Object.keys(states).filter(isRow).forEach(function (row) {
          clean.enabled[row] = states[row] === true;
        });
        result.rows[id] = clean;
      });
      return result;
    }

    /*
     * The user's choices on top of the built-in configuration. Only differences are stored,
     * so platforms and collections added by an update appear with their own defaults.
     *   streamhub_platforms: { order: [id], enabled: {id: bool}, region: {id: code}, mode: {id: mode} }
     *   streamhub_rows:      { platformId: { order: [id], enabled: {id: bool} } }
     *   streamhub_custom:    [custom collection]
     */
    var EMPTY_PLATFORMS = {
      order: [],
      enabled: {},
      region: {},
      mode: {}
    };
    var KIDS$1 = 'kids';
    var ADULT = 'adult';
    var PICKS$1 = 'picks';
    function state() {
      var value = getObject('platforms', EMPTY_PLATFORMS);
      for (var key in EMPTY_PLATFORMS) if (!value[key]) value[key] = clone(EMPTY_PLATFORMS[key]);
      return value;
    }

    // Saved order first, then new ids in their default place at the end.
    function ordered(ids, saved) {
      var known = (saved || []).filter(function (id) {
        return ids.indexOf(id) >= 0;
      });
      return known.concat(ids.filter(function (id) {
        return known.indexOf(id) < 0;
      }));
    }
    function swap(ids, id, step) {
      var from = ids.indexOf(id);
      var to = from + step;
      if (from < 0 || to < 0 || to >= ids.length) return ids;
      ids.splice(to, 0, ids.splice(from, 1)[0]);
      return ids;
    }

    /* Platforms */

    function platforms() {
      var saved = state();
      return ordered(PLATFORMS.map(function (p) {
        return p.id;
      }), saved.order).map(function (id) {
        var platform = platformById(id);
        return {
          platform: platform,
          enabled: saved.enabled.hasOwnProperty(id) ? Boolean(saved.enabled[id]) : Boolean(platform.enabled)
        };
      });
    }
    function enabledPlatforms() {
      return platforms().filter(function (p) {
        return p.enabled;
      }).map(function (p) {
        return p.platform;
      });
    }
    function setPlatformEnabled(id, enabled) {
      var saved = state();
      saved.enabled[id] = enabled;
      set('platforms', saved);
    }
    function movePlatform(id, step) {
      var saved = state();
      saved.order = swap(platforms().map(function (p) {
        return p.platform.id;
      }), id, step);
      set('platforms', saved);
    }
    function platformRegion(id) {
      var platform = platformById(id);
      return platform && platform.region || state().region[id] || get('region');
    }
    function platformMode(id) {
      var platform = platformById(id);
      if (platform && platform.kind !== 'service') return 'origin';
      return state().mode[id] || get('mode');
    }

    // An empty value returns the platform to the general setting.
    function setPlatformOption(id, option, value) {
      var saved = state();
      if (value) saved[option][id] = value;else delete saved[option][id];
      set('platforms', saved);
    }
    function platformOption(id, option) {
      return state()[option][id] || '';
    }

    /* Custom collections */

    function customList() {
      return getObject('custom', []).map(validateCustom).filter(Boolean);
    }
    function saveCustom(item) {
      var clean = validateCustom(item);
      if (!clean) return null;
      var list = customList();
      var at = list.map(function (c) {
        return c.id;
      }).indexOf(clean.id);
      if (at >= 0) list[at] = clean;else list.push(clean);
      set('custom', list);
      return clean;
    }
    function removeCustom(id) {
      set('custom', customList().filter(function (c) {
        return c.id !== id;
      }));
    }
    function moveCustom(id, step) {
      var list = customList();
      var ids = swap(list.map(function (c) {
        return c.id;
      }), id, step);
      set('custom', ids.map(function (i) {
        return list.filter(function (c) {
          return c.id === i;
        })[0];
      }));
    }
    function findCollection(id) {
      var builtin = collectionById(id);
      if (builtin) return builtin;
      var custom = customList().filter(function (c) {
        return c.id === id;
      })[0];
      return custom && customToCollection(custom);
    }

    /* Rows of a platform page */

    function defaultRows(platformId) {
      if (platformId === KIDS$1 || platformId === ADULT) return COLLECTIONS.filter(function (c) {
        return c.group === platformId;
      }).map(function (c) {
        return {
          id: c.id,
          on: true
        };
      });
      if (platformId === PICKS$1) return COLLECTIONS.filter(function (c) {
        return c.section === PICKS$1;
      }).map(function (c) {
        return {
          id: c.id,
          on: true
        };
      });
      var platform = platformById(platformId) || {};
      var own = platform.rows || [];
      var allowed = function allowed(c) {
        return c.group !== 'kids' && !c.adult && !c.section && (!c.only || c.only.indexOf(platformId) >= 0) && !(platform.nokids && c.kids);
      };
      var common = COLLECTIONS.filter(function (c) {
        return allowed(c) && own.indexOf(c.id) < 0;
      });
      var row = function row(on) {
        return function (c) {
          return {
            id: c.id,
            on: on || Boolean(c.on)
          };
        };
      };
      var custom = customList().filter(function (c) {
        return c.platform === platformId;
      }).map(function (c) {
        return {
          id: c.id,
          on: c.enabled
        };
      });
      var middle = common.filter(function (c) {
        return c.on && !c.last;
      });

      // Own collections of the platform go right after the three "now" rows, "all titles" rows close the page.
      return middle.slice(0, 3).map(row(true)).concat(custom).concat(own.map(collectionById).filter(function (c) {
        return c && allowed(c);
      }).map(row(true))).concat(middle.slice(3).map(row(true))).concat(common.filter(function (c) {
        return c.on && c.last;
      }).map(row(true))).concat(common.filter(function (c) {
        return !c.on;
      }).map(row(false)));
    }
    function rows(platformId) {
      var saved = getObject('rows', {})[platformId] || {};
      var enabled = saved.enabled || {};
      var defaults = {};
      var ids = defaultRows(platformId).map(function (r) {
        defaults[r.id] = r.on;
        return r.id;
      });
      return ordered(ids, saved.order).map(function (id) {
        return {
          collection: findCollection(id),
          enabled: enabled.hasOwnProperty(id) ? Boolean(enabled[id]) : defaults[id]
        };
      }).filter(function (r) {
        return r.collection;
      });
    }
    function setRowEnabled(platformId, id, enabled) {
      changeRows(platformId, function (saved) {
        saved.enabled[id] = enabled;
      });
    }
    function enableAllRows(platformId) {
      var ids = rows(platformId).map(function (r) {
        return r.collection.id;
      });
      changeRows(platformId, function (saved) {
        return ids.forEach(function (id) {
          saved.enabled[id] = true;
        });
      });
    }
    function moveRow(platformId, id, step) {
      var ids = swap(rows(platformId).map(function (r) {
        return r.collection.id;
      }), id, step);
      changeRows(platformId, function (saved) {
        saved.order = ids;
      });
    }
    function resetRows(platformId) {
      var all = getObject('rows', {});
      delete all[platformId];
      set('rows', all);
    }
    function changeRows(platformId, change) {
      var all = getObject('rows', {});
      var saved = all[platformId] || {};
      saved.order = saved.order || [];
      saved.enabled = saved.enabled || {};
      change(saved);
      all[platformId] = saved;
      set('rows', all);
    }

    /* Kids section */

    // Platforms whose titles are merged into "Дітям": the chosen ones among those enabled in the menu.
    function kidsPlatforms() {
      var excluded = getObject('kids_excluded', []);
      return enabledPlatforms().filter(function (p) {
        return !p.nokids && excluded.indexOf(p.id) < 0;
      });
    }
    function setKidsPlatform(id, included) {
      var excluded = getObject('kids_excluded', []).filter(function (i) {
        return i !== id;
      });
      if (!included) excluded.push(id);
      set('kids_excluded', excluded);
    }

    /* Export and import */

    function exportSettings() {
      var general = {};

      // The 18+ section is switched on by hand on every device.
      for (var name in DEFAULTS) if (name !== 'adult_menu') general[name] = get(name);
      return {
        app: 'lampa-streamhub',
        format: 1,
        general: general,
        platforms: state(),
        rows: getObject('rows', {}),
        custom: customList(),
        kids_excluded: getObject('kids_excluded', [])
      };
    }

    // Throws an Error with a readable message; nothing is written unless the whole document is valid.
    function importSettings(text) {
      var data = validateExport(text);
      for (var name in data.general) set(name, data.general[name]);
      set('platforms', data.platforms);
      set('rows', data.rows);
      set('custom', data.custom);
      set('kids_excluded', data.kids_excluded);
    }

    // Neutral letter badges drawn with currentColor, so they follow the menu theme and use no trademarked artwork.
    function badge(text) {
      var size = text.length > 2 ? 11 : text.length > 1 ? 15 : 20;
      return '<svg class="streamhub-ico" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<rect x="2" y="5" width="32" height="26" rx="6" stroke="currentColor" stroke-width="3"/>' + '<text x="18" y="' + (18 + size * 0.36) + '" font-size="' + size + '" text-anchor="middle" fill="currentColor">' + text + '</text></svg>';
    }
    var STREAMS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<rect x="2" y="9" width="32" height="22" rx="5" stroke="currentColor" stroke-width="3"/><path d="M15 15v10l8-5-8-5Z" fill="currentColor"/><path d="M9 4h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
    var KIDS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<circle cx="18" cy="19" r="13" stroke="currentColor" stroke-width="3"/><circle cx="13" cy="17" r="2" fill="currentColor"/><circle cx="23" cy="17" r="2" fill="currentColor"/>' + '<path d="M12 23c3.5 4 8.500 4 12 0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 6c0-3 3-4 5-3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
    var STAR = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<path d="m18 4 4.300 9 9.700 1.300-7 6.900 1.700 9.800L18 26.300 9.300 31 11 21.200l-7-6.900L13.700 13 18 4Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>';
    var PICKS = '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<rect x="3" y="4" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/><rect x="20" y="4" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/>' + '<rect x="3" y="21" width="13" height="13" rx="3" stroke="currentColor" stroke-width="3"/><path d="m26.500 20 2 4.500 4.500.500-3.300 3.200.900 4.800-4.100-2.400-4.100 2.400.900-4.800L20 25l4.500-.500 2-4.500Z" fill="currentColor"/></svg>';

    /*
     * Response cache in a separate IndexedDB database, so clearing it cannot touch Lampa or other plugins.
     * Falls back to memory when IndexedDB is unavailable. Entries: { k, t: saved at, v: value }.
     */
    var DB_NAME = 'streamhub_cache';
    var STORE = 'responses';
    var HOUR = 60 * 60 * 1000;
    var TTL = {
      popular: 3 * HOUR,
      new: 6 * HOUR,
      genre: 24 * HOUR,
      providers: 7 * 24 * HOUR,
      details: 30 * 24 * HOUR
    };
    var FACTORS = {
      short: 0.5,
      normal: 1,
      long: 3
    };
    function lifetime(kind, setting) {
      return (TTL[kind] || TTL.genre) * (FACTORS[setting] || 1);
    }
    var limit = 2500;
    var memory = {};
    var order = [];
    var db = null;
    var opening = null;
    var writes = 0;
    function setLimit(value) {
      limit = value;
    }
    function open(done) {
      if (db || typeof indexedDB === 'undefined') return done(db);
      if (opening) return opening.push(done);
      opening = [done];
      var finish = function finish(result) {
        var waiting = opening || [];
        db = result;
        opening = null;
        waiting.forEach(function (call) {
          return call(db);
        });
      };
      try {
        var request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = function () {
          request.result.createObjectStore(STORE, {
            keyPath: 'k'
          }).createIndex('t', 't');
        };
        request.onsuccess = function () {
          return finish(request.result);
        };
        request.onerror = function () {
          return finish(null);
        };
        request.onblocked = function () {
          return finish(null);
        };
      } catch (e) {
        finish(null);
      }
    }
    function store(mode) {
      return db.transaction(STORE, mode).objectStore(STORE);
    }
    function remember(entry) {
      var at = order.indexOf(entry.k);
      if (at >= 0) order.splice(at, 1);
      order.push(entry.k);
      memory[entry.k] = entry;

      // Memory holds a quarter of the limit when the database keeps the rest.
      var max = db ? Math.ceil(limit / 4) : limit;
      while (order.length > max) delete memory[order.shift()];
    }
    function read(key, done) {
      if (memory[key]) return done(memory[key]);
      open(function (ready) {
        if (!ready) return done(null);
        try {
          var request = store('readonly').get(key);
          request.onsuccess = function () {
            if (request.result) remember(request.result);
            done(request.result || null);
          };
          request.onerror = function () {
            return done(null);
          };
        } catch (e) {
          done(null);
        }
      });
    }
    function write(key, value) {
      var entry = {
        k: key,
        t: Date.now(),
        v: value
      };
      remember(entry);
      open(function (ready) {
        if (!ready) return;
        try {
          store('readwrite').put(entry);
          if (++writes % 20 === 0) prune();
        } catch (e) {
          logger.warn('cache write failed', e);
        }
      });
    }

    // Removes the oldest entries above the limit.
    function prune() {
      var target = store('readwrite');
      var counter = target.count();
      counter.onsuccess = function () {
        var extra = counter.result - limit;
        if (extra <= 0) return;
        target.index('t').openCursor().onsuccess = function (event) {
          var cursor = event.target.result;
          if (!cursor || extra-- <= 0) return;
          cursor.delete();
          cursor.continue();
        };
      };
    }
    function clear(done) {
      memory = {};
      order = [];
      open(function (ready) {
        if (!ready) return done && done();
        var request = store('readwrite').clear();
        request.onsuccess = request.onerror = function () {
          return done && done();
        };
      });
    }
    function size(done) {
      open(function (ready) {
        if (!ready) return done(order.length);
        var request = store('readonly').count();
        request.onsuccess = function () {
          return done(request.result);
        };
        request.onerror = function () {
          return done(order.length);
        };
      });
    }

    /*
     * TMDB access through Lampa: its address or proxy, its key, its network class.
     * Adds what Lampa's own source does not report: a queue, request sharing, 429 handling, retries and stale answers.
     */
    var TIMEOUT = 12000;
    var RETRIES = 2;
    var options$1 = {
      parallel: 6,
      delay: 1000
    };
    var queue = [];
    var active = 0;
    var pausedUntil = 0;
    var resumeTimer = null;
    var inflight = {};
    function queryString(params) {
      return Object.keys(params).filter(function (name) {
        return params[name] !== undefined && params[name] !== null && params[name] !== '';
      }).map(function (name) {
        return name + '=' + encodeURIComponent(params[name]).replace(/%2C/g, ',');
      }).join('&');
    }

    /**
     * done(error, json, info) - error is { status }, info is { stale }.
     * pick(json) reduces an answer to the needed fields before it is cached.
     * Returns { cancel } that drops the callback and, when nobody else waits, the queued request.
     */
    function request(path, params, kind, done, pick) {
      var key = path + '?' + queryString(params);
      var waiter = {
        done: done
      };
      var handle = {
        cancel: function cancel() {
          waiter.done = null;
          var job = inflight[key];
          if (job && !job.started && !job.waiters.some(function (w) {
            return w.done;
          })) {
            queue = queue.filter(function (j) {
              return j !== job;
            });
            delete inflight[key];
          }
        }
      };
      if (inflight[key]) {
        inflight[key].waiters.push(waiter);
        return handle;
      }
      var job = inflight[key] = {
        key: key,
        waiters: [waiter],
        attempt: 0,
        started: false,
        old: null,
        pick: pick
      };
      read(key, function (entry) {
        if (inflight[key] !== job) return;
        if (entry && Date.now() - entry.t < lifetime(kind, get('cache_time'))) return finish(job, null, entry.v);
        job.old = entry;
        queue.push(job);
        next();
      });
      return handle;
    }
    function finish(job, error, json, info) {
      if (inflight[job.key] === job) delete inflight[job.key];
      job.waiters.forEach(function (waiter) {
        if (!waiter.done) return;
        try {
          waiter.done(error, json, info || {});
        } catch (e) {
          logger.warn('callback failed:', e);
        }
      });
    }
    function next() {
      var wait = pausedUntil - Date.now();
      if (wait > 0) {
        if (!resumeTimer) resumeTimer = setTimeout(function () {
          resumeTimer = null;
          next();
        }, wait);
        return;
      }
      while (active < options$1.parallel && queue.length) run(queue.shift());
    }
    function run(job) {
      active++;
      job.started = true;
      var separator = job.key.charAt(job.key.length - 1) === '?' ? '' : '&';
      var url = Lampa.TMDB.api(job.key + separator + 'api_key=' + Lampa.TMDB.key());
      var network = new Lampa.Reguest();
      network.timeout(TIMEOUT);
      network.silent(url, function (json) {
        active--;
        var value = job.pick ? job.pick(json) : json;
        write(job.key, value);
        finish(job, null, value);
        next();
      }, function (xhr) {
        active--;
        failed(job, xhr || {});
        next();
      });
    }
    function failed(job, xhr) {
      var status = xhr.status || 0;
      var temporary = status === 0 || status === 429 || status >= 500;
      if (status === 429) {
        var seconds = 0;
        try {
          seconds = parseInt(xhr.getResponseHeader('Retry-After'), 10);
        } catch (e) {}
        pausedUntil = Date.now() + Math.min(30, seconds || 5) * options$1.delay;
      }
      if (temporary && job.attempt < RETRIES) {
        job.attempt++;
        return setTimeout(function () {
          queue.push(job);
          next();
        }, options$1.delay * job.attempt * job.attempt);
      }
      logger.warn('TMDB error', status, job.key.split('?')[0]);
      if (job.old) finish(job, null, job.old.v, {
        stale: true
      });else finish(job, {
        status: status
      });
    }

    /*
     * Watch providers known to TMDB, with the countries each one works in.
     * Used to confirm provider ids and to tell "no such service here" from "nothing found".
     */
    var table = null;
    function parse(json) {
      var result = {};
      (json && json.results || []).forEach(function (p) {
        result[p.provider_id] = {
          name: String(p.provider_name || '').toLowerCase().trim(),
          regions: Object.keys(p.display_priorities || {})
        };
      });
      return result;
    }

    // done(ok): on failure the built-in ids are trusted and every region is considered possible.
    function load(done) {
      if (table) return done(true);
      var loaded = {};
      var wait = 2;
      ['tv', 'movie'].forEach(function (media) {
        request('watch/providers/' + media, {
          language: 'en-US'
        }, 'providers', function (error, json) {
          if (!error) loaded[media] = parse(json);
          if (--wait === 0) {
            if (loaded.tv && loaded.movie) table = loaded;
            done(Boolean(table));
          }
        });
      });
    }
    function reset(value) {
      table = null;
    }

    /** Provider ids of a platform, limited to a region when it is given. */
    function resolve(platform, region) {
      var known = platform.providers || [];
      if (!table) return known;
      var all = {};
      ['tv', 'movie'].forEach(function (media) {
        for (var id in table[media]) {
          var entry = all[id] || (all[id] = {
            name: table[media][id].name,
            regions: []
          });
          entry.regions = entry.regions.concat(table[media][id].regions);
        }
      });
      var ids = known.filter(function (id) {
        return all[id];
      });

      // Names only help when TMDB replaced an id: "Apple TV" the shop must not be mixed with the service.
      if (!ids.length) ids = Object.keys(all).filter(function (id) {
        return (platform.names || []).indexOf(all[id].name) >= 0;
      }).map(Number);
      return region && region !== WIDE ? ids.filter(function (id) {
        return all[id].regions.indexOf(region) >= 0;
      }) : ids;
    }
    function regionsOf(platform) {
      if (!table) return [];
      var found = {};
      resolve(platform).forEach(function (id) {
        ['tv', 'movie'].forEach(function (media) {
          var entry = table[media][id];
          if (entry) entry.regions.forEach(function (code) {
            found[code] = true;
          });
        });
      });
      return Object.keys(found).sort();
    }
    function allRegions() {
      var found = {};
      if (table) ['tv', 'movie'].forEach(function (media) {
        for (var id in table[media]) table[media][id].regions.forEach(function (code) {
          found[code] = true;
        });
      });
      return Object.keys(found).sort();
    }

    /**
     * A list to pick from. items: { title, subtitle, value, selected, run }.
     * `back` restores focus where the dialog was opened; `select` gets the chosen value.
     */
    function choose(title, items, select, back) {
      Lampa.Select.show({
        title: title,
        items: items,
        onSelect: function onSelect(item) {
          return item.run ? item.run() : select(item.value);
        },
        onBack: back
      });
    }

    // Returns a function that gives focus back to the current controller.
    function keepFocus() {
      var name = Lampa.Controller.enabled().name;
      return function () {
        return Lampa.Controller.toggle(name);
      };
    }

    /** Region picker. `available` limits and marks the regions where a platform works. */
    function chooseRegion(current, available, select, back, extra) {
      var known = available && available.length ? available : null;
      var item = function item(code) {
        return {
          title: regionName(code),
          subtitle: known && known.indexOf(code) < 0 ? '—' : code,
          ghost: Boolean(known && known.indexOf(code) < 0),
          value: code,
          selected: code === current
        };
      };
      var others = (known || allRegions()).filter(function (code) {
        return MAIN_REGIONS.indexOf(code) < 0;
      });
      var wide = {
        title: regionName(WIDE),
        subtitle: WIDE_REGIONS.map(regionName).join(', '),
        value: WIDE,
        selected: current === WIDE
      };
      var items = (extra || []).concat(wide, MAIN_REGIONS.map(item));
      if (others.length) items.push({
        title: t('other_regions'),
        run: function run() {
          return choose(t('region'), others.map(item).sort(function (a, b) {
            return a.title.localeCompare(b.title);
          }), select, function () {
            return chooseRegion(current, available, select, back, extra);
          });
        }
      });
      choose(t('region'), items, select, back);
    }
    function chooseMode(current, select, back, extra) {
      choose(t('mode'), (extra || []).concat(['provider', 'origin'].map(function (mode) {
        return {
          title: t('mode_' + mode),
          subtitle: t('mode_' + mode + '_descr'),
          value: mode,
          selected: mode === current
        };
      })), select, back);
    }
    function message(title, html, back, buttons) {
      Lampa.Modal.open({
        title: title,
        html: $('<div class="about streamhub-text"></div>').append(html),
        size: 'medium',
        buttons: [],
        onBack: function onBack() {
          Lampa.Modal.close();
          back();
        }
      });
    }

    // Age limits used by the kids collections. A value is the youngest age a certificate allows.
    var BY_COUNTRY = {
      US: {
        'TV-Y': 0,
        'TV-G': 0,
        'TV-Y7': 7,
        'TV-Y7-FV': 7,
        'TV-PG': 10,
        'TV-14': 14,
        'TV-MA': 17,
        G: 0,
        PG: 8,
        'PG-13': 13,
        R: 17,
        'NC-17': 18
      },
      GB: {
        U: 0,
        UC: 0,
        PG: 8,
        '12A': 12
      },
      CA: {
        C: 0,
        C8: 8,
        G: 0,
        PG: 10
      },
      AU: {
        P: 0,
        C: 5,
        G: 0,
        PG: 10,
        M: 15,
        MA15: 15
      },
      FR: {
        TP: 0,
        NR: null
      },
      BR: {
        L: 0,
        AL: 0
      },
      NL: {
        AL: 0
      },
      ES: {
        TP: 0,
        INFANTIL: 0,
        ALTA: 0
      },
      IT: {
        T: 0
      },
      KR: {
        ALL: 0
      }
    };

    // 'TV-Y' -> 0, '12+' -> 12, unknown -> null
    function certificateAge(country, certificate) {
      var value = String(certificate || '').trim().toUpperCase();
      var map = BY_COUNTRY[country];
      if (!value) return null;
      if (map && map.hasOwnProperty(value)) return map[value];
      var number = value.match(/^(?:FSK|VM|K|T|R)?[-\s]?(\d{1,2})\+?$/);
      return number ? parseInt(number[1], 10) : null;
    }

    // The US certificate wins because it separates toddlers from older kids; otherwise the strictest known one.
    function minimalAge(ratings) {
      var us = null;
      var strictest = null;
      (ratings || []).forEach(function (r) {
        var age = certificateAge(r.iso_3166_1, r.rating);
        if (age === null) return;
        if (r.iso_3166_1 === 'US' && (us === null || age > us)) us = age;
        if (strictest === null || age > strictest) strictest = age;
      });
      return us !== null ? us : strictest;
    }

    // Film answers keep certificates one level deeper than series do.
    function flattenReleases(countries) {
      var result = [];
      (countries || []).forEach(function (c) {
        return (c.release_dates || []).forEach(function (r) {
          return result.push({
            iso_3166_1: c.iso_3166_1,
            rating: r.certification
          });
        });
      });
      return result;
    }

    // Hand-picked lists: a known rating above this still removes a title, a missing one does not.
    var LIST_AGE = 6;

    // PG films are fine for watching together with parents.
    var FAMILY_AGE = 8;
    var AGE_GROUPS = {
      toddler: {
        title: 'До 3 років',
        max: 0
      },
      preschool: {
        title: '3–6 років',
        max: 5
      },
      school: {
        title: '7–12 років',
        max: 10
      }
    };

    /*
     * Turns a collection and one or more platforms into pages of cards.
     */
    var PORTION = 20;
    var TITLES = {
      uk: 'uk-UA',
      en: 'en-US',
      ru: 'ru-RU'
    };
    var KEEP = ['id', 'title', 'name', 'original_title', 'original_name', 'poster_path', 'backdrop_path', 'overview', 'vote_average', 'vote_count', 'release_date', 'first_air_date', 'genre_ids', 'origin_country', 'original_language', 'popularity', 'adult'];

    // Hebrew, Arabic, Indic, Thai, Hangul, kana and CJK: unreadable without a translation.
    var FOREIGN = /[\u0590-\u109f\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
    function settings() {
      return {
        language: contentLanguage(),
        min_votes: get('min_votes'),
        only_released: Boolean(Lampa.Storage.field('tmdb_only_released')),
        small_child: isSmallChild(),
        kids_age: get('kids_age'),
        kids_hide_unknown: get('kids_hide_unknown'),
        kids_runtime: parseInt(get('kids_runtime'), 10) || 0,
        hide_watched: get('hide_watched'),
        hide_russian: get('hide_russian')
      };
    }
    function contentLanguage() {
      var choice = get('content_lang');
      var own = Lampa.Storage.field('tmdb_lang') || 'en';
      if (choice === 'lampa') return own;

      // Lampa in Polish, say: the interface is English, but the titles can still be Polish.
      return TITLES[choice === 'auto' ? Lampa.Storage.get('language', 'uk') : choice] || own;
    }

    /**
     * target: { platform, region, mode } -> sources of queries. The widest catalogue is several countries plus the platform's
     * own networks, whose series are often missing from JustWatch.
     */
    function sourcesOf(target) {
      var p = target.platform;
      var build = function build(mode, region) {
        return {
          mode: mode,
          region: region,
          monetization: get('monetization'),
          providers: mode === 'provider' ? resolve(p, region) : [],
          networks: p.networks || [],
          companies: p.companies || [],
          studio: p.kind === 'studio'
        };
      };
      if (target.mode === 'any') return [build('any', '')];
      if (target.mode !== 'provider' || target.region !== WIDE) return [build(target.mode, target.region)];
      var countries = WIDE_REGIONS.slice(0, get('light') ? 3 : WIDE_REGIONS.length).map(function (region) {
        return build('provider', region);
      }).filter(function (source) {
        return source.providers.length;
      });
      var own = build('origin', '');

      // Films of a studio are not necessarily on its service, so companies are only used when there is nothing else.
      if (countries.length) own.companies = [];
      return countries.concat(own);
    }

    // Platforms of one region share a request: with_watch_providers=8|350. The same goes for networks and studios.
    function mergeSources(sources) {
      var groups = {};
      sources.forEach(function (source) {
        var key = source.mode === 'provider' ? 'p:' + source.region : source.studio ? 's' : 'o';
        var group = groups[key];
        if (!group) return void (groups[key] = clone(source));
        ['providers', 'networks', 'companies'].forEach(function (name) {
          source[name].forEach(function (id) {
            if (group[name].indexOf(id) < 0) group[name].push(id);
          });
        });
      });
      return Object.keys(groups).map(function (key) {
        return groups[key];
      });
    }
    function cardKey(card) {
      return (card.name || card.original_name ? 'tv' : 'movie') + ':' + card.id;
    }
    function slim(card) {
      var result = {};
      KEEP.forEach(function (name) {
        if (card[name] !== undefined) result[name] = card[name];
      });
      result.source = 'tmdb';
      return result;
    }

    // The 18+ section keeps only what TMDB marks as adult.
    function pickAdultPage(json) {
      return {
        total_pages: json.total_pages || 0,
        results: (json.results || []).filter(function (c) {
          return c.adult === true;
        }).map(slim)
      };
    }
    function pickAdultCheck(json) {
      var keywords = (json.keywords && (json.keywords.keywords || json.keywords.results) || []).map(function (k) {
        return k.name;
      });
      return {
        allowed: !isForbidden(keywords.concat(json.title, json.original_title, json.overview, json.tagline))
      };
    }
    function pickPage(json) {
      return {
        total_pages: json.total_pages || 0,
        results: (json.results || []).filter(function (c) {
          return !c.adult;
        }).map(slim)
      };
    }
    function pickDetails(json) {
      var ratings = json.release_dates ? flattenReleases(json.release_dates.results) : json.content_ratings && json.content_ratings.results;
      return {
        seasons: json.number_of_seasons || 0,
        age: minimalAge(ratings)
      };
    }

    // A title of a fixed list: the card itself, its rating and where it can be watched.
    function pickListed(json) {
      var regions = json['watch/providers'] && json['watch/providers'].results || {};
      var watch = {};
      Object.keys(regions).forEach(function (code) {
        ['flatrate', 'free', 'ads'].forEach(function (type) {
          return (regions[code][type] || []).forEach(function (p) {
            watch[code] = watch[code] || [];
            if (watch[code].indexOf(p.provider_id) < 0) watch[code].push(p.provider_id);
          });
        });
      });
      json.genre_ids = (json.genres || []).map(function (g) {
        return g.id;
      });
      return {
        card: slim(json),
        age: minimalAge(json.content_ratings && json.content_ratings.results),
        runtime: (json.episode_run_time || [])[0] || (json.last_episode_to_air || {}).runtime || 0,
        networks: (json.networks || []).map(function (n) {
          return n.id;
        }),
        watch: watch
      };
    }

    // Film lists carry no country, so it is asked for Russian-language films only.
    function pickCountries(json) {
      return {
        countries: (json.origin_country || []).concat((json.production_countries || []).map(function (c) {
          return c.iso_3166_1;
        }))
      };
    }

    /** true or false, or null when the country decides and is not known yet. */
    function isRussian(language, countries) {
      var list = countries || [];
      if (list.indexOf('RU') >= 0 || list.indexOf('SU') >= 0) return true;
      if (language !== 'ru') return false;

      // Ukrainian titles shot in Russian are not Russian ones.
      return list.length ? list.indexOf('UA') < 0 : null;
    }
    function pickNames(json) {
      return {
        title: json.title || json.name || '',
        overview: json.overview || '',
        poster_path: json.poster_path || ''
      };
    }
    function pickParts(json) {
      return {
        results: (json.parts || []).filter(function (c) {
          return !c.adult && c.release_date;
        }).map(slim)
      };
    }

    // First of every list, then second of every list, without duplicates.
    function interleave(lists, seen) {
      var result = [];
      var longest = lists.reduce(function (max, l) {
        return Math.max(max, l.length);
      }, 0);
      var _loop = function _loop(i) {
        lists.forEach(function (l) {
          var card = l[i];
          if (!card || seen[cardKey(card)]) return;
          seen[cardKey(card)] = true;
          result.push(card);
        });
      };
      for (var i = 0; i < longest; i++) {
        _loop(i);
      }
      return result;
    }
    function isWatched(card) {
      try {
        if (Lampa.Favorite.check(card).viewed) return true;
        return !card.original_name && Lampa.Timeline.watched(card) >= 90;
      } catch (e) {
        return false;
      }
    }

    /**
     * A reader of one collection. Options: { collection, targets, filters, everywhere }.
     * Every spec is a stream: its sources (countries, networks) are read page by page and merged in the order of the sort key.
     * `everywhere` shows titles of fixed lists on any platform.
     * reader.next(done) -> done(error, { results, stale }); reader.ended says that nothing is left.
     */
    function createReader(options) {
      var handles = [];
      var seen = {};
      var conf = settings();
      var brand = options.collection.brand;
      var sources = mergeSources(options.targets.reduce(function (all, target) {
        return all.concat(sourcesOf(target));
      }, []));
      var destroyed = false;
      var streams = options.collection.specs.map(createStream).filter(Boolean);
      var reader = {
        page: 0,
        ended: !streams.length,
        possible: streams.length > 0,
        next: next,
        cancel: cancel
      };
      function createStream(original) {
        var spec = applyFilters(original, options.filters);
        if (spec && options.collection.group === 'kids' && conf.kids_runtime && spec.media === 'tv') spec = applyFilters(spec, {
          max_runtime: conf.kids_runtime
        });
        if (!spec) return null;
        if (spec.ids) return {
          spec: spec,
          sources: [],
          queue: spec.ids.slice()
        };
        if (spec.collections) return {
          spec: spec,
          sources: [],
          sorted: null
        };
        var readable = sources.filter(function (source) {
          return buildQuery(spec, source, conf, 1, brand);
        });
        return readable.length ? {
          spec: spec,
          sources: readable.map(function (source) {
            return {
              source: source,
              page: 0,
              total: 1,
              cards: []
            };
          })
        } : null;
      }
      function ask(path, params, kind, done, pick) {
        handles.push(request(path, params, kind, function (error, json, info) {
          if (!destroyed) done(error, json, info);
        }, pick));
      }
      function next(done) {
        step(done, [], 0);
      }

      // Per-title checks can empty a portion, so keep reading until there is something to show.
      function step(done, collected, depth) {
        var active = streams.filter(function (s) {
          return !finished(s);
        });
        if (!active.length) {
          reader.ended = true;
          return done(null, {
            results: collected
          });
        }
        parallel(active, take, function (answers) {
          var failed = answers.filter(function (a) {
            return a.error;
          });
          if (failed.length === active.length) return done(collected.length ? null : failed[0].error, {
            results: collected
          });
          var results = collected.concat(interleave(answers.map(function (a) {
            return a.cards;
          }), {}));
          var stale = answers.some(function (a) {
            return a.stale;
          });
          reader.page++;
          reader.ended = streams.every(finished);
          if (results.length < 10 && !reader.ended && depth < 4) step(done, results, depth + 1);else done(null, {
            results: results,
            stale: stale
          });
        });
      }
      function parallel(items, run, done) {
        var answers = [];
        var wait = items.length;
        if (!wait) return done(answers);
        items.forEach(function (item, index) {
          return run(item, function (answer) {
            answers[index] = answer;
            if (--wait === 0) done(answers);
          });
        });
      }
      function finished(stream) {
        if (stream.spec.ids) return !stream.queue.length && !(stream.sorted && stream.sorted.length);
        if (stream.spec.collections) return Boolean(stream.sorted && !stream.sorted.length);
        return stream.sources.every(function (s) {
          return !s.cards.length && s.page >= s.total;
        });
      }

      // The next portion of a stream, checked and ready to show.
      function take(stream, done) {
        var ready = function ready(error, cards, stale) {
          if (error) return done({
            error: error,
            cards: []
          });
          var fresh = conf.hide_watched ? cards.filter(function (c) {
            return !isWatched(c);
          }) : cards;
          dropRussian(fresh, stream.spec.media, function (kept) {
            return verify(kept, stream.spec, function (checked) {
              return translate(checked, stream.spec.media, function (named) {
                return done({
                  cards: named,
                  stale: stale
                });
              });
            });
          });
        };
        if (stream.spec.ids) return takeListed(stream, ready);
        if (stream.spec.collections) return takeFranchise(stream, ready);
        collect(stream, [], false, ready);
      }

      // All films of a franchise in the order of release; announced ones without a date are left out.
      function takeFranchise(stream, done) {
        var cut = function cut(stale) {
          return done(null, stream.sorted.splice(0, PORTION), stale);
        };
        if (stream.sorted) return cut(false);
        parallel(stream.spec.collections, function (id, ready) {
          ask('collection/' + id, {
            language: conf.language
          }, options.collection.ttl, function (error, json, info) {
            return ready({
              error: error,
              json: json,
              stale: info && info.stale
            });
          }, pickParts);
        }, function (answers) {
          var good = answers.filter(function (a) {
            return !a.error;
          });
          if (!good.length) return done(answers[0].error, []);
          stream.sorted = interleave(good.map(function (a) {
            return a.json.results.map(slim);
          }), {}).sort(function (a, b) {
            return compare('old', a, b);
          });
          cut(good.some(function (a) {
            return a.stale;
          }));
        });
      }
      function collect(stream, cards, stale, done) {
        var hungry = stream.sources.filter(function (s) {
          return !s.cards.length && s.page < s.total;
        });
        parallel(hungry, function (item, ready) {
          return loadPage(stream.spec, item, ready);
        }, function (answers) {
          var failed = answers.filter(function (a) {
            return a.error;
          });

          // A country that does not answer after retries is left out; the rest is still worth showing.
          if (failed.length && failed.length === stream.sources.filter(function (s) {
            return s.cards.length || s.page < s.total || s.failed;
          }).length) {
            stream.sources.forEach(function (s) {
              delete s.failed;
            });
            return cards.length ? done(null, cards, stale) : done(failed[0].error, []);
          }
          stream.sources.forEach(function (s) {
            if (s.failed) s.total = s.page;
            delete s.failed;
          });
          var old = stale || answers.some(function (a) {
            return a.stale;
          });

          // Merge while every source that may still have cards shows its next one.
          while (cards.length < PORTION) {
            var open = stream.sources.filter(function (s) {
              return s.cards.length;
            });
            if (!open.length || stream.sources.some(function (s) {
              return !s.cards.length && s.page < s.total;
            })) break;
            var best = open.reduce(function (a, b) {
              return compare(stream.spec.sort, a.cards[0], b.cards[0]) <= 0 ? a : b;
            });
            var card = best.cards.shift();
            if (seen[cardKey(card)]) continue;
            seen[cardKey(card)] = true;
            cards.push(card);
          }
          if (cards.length < PORTION && !finished(stream)) collect(stream, cards, old, done);else done(null, cards, old);
        });
      }
      function loadPage(spec, item, done) {
        var query = buildQuery(spec, item.source, conf, item.page + 1, brand);
        ask(query.path, query.params, options.collection.ttl, function (error, json, info) {
          if (error) {
            item.failed = true;
            return done({
              error: error
            });
          }

          // TMDB answers at most 500 pages whatever total_pages says.
          item.total = Math.min(500, json.total_pages || 0);
          item.page++;

          // Copies: the cached answer must stay as TMDB sent it.
          item.cards = json.results.map(slim);
          done({
            stale: info.stale
          });
        }, spec.adult ? pickAdultPage : pickPage);
      }

      // Titles of a list are read in portions; another order needs all of them at once.
      function takeListed(stream, done) {
        var spec = stream.spec;
        var sort = options.filters && options.filters.sort;
        if (sort && stream.sorted) return done(null, stream.sorted.splice(0, PORTION), false);
        parallel(stream.queue.splice(0, sort ? stream.queue.length : PORTION), function (id, ready) {
          ask('tv/' + id, {
            append_to_response: 'content_ratings,watch/providers',
            language: conf.language
          }, 'details', function (error, json) {
            return ready({
              error: error,
              json: json
            });
          }, pickListed);
        }, function (answers) {
          var good = answers.filter(function (a) {
            return !a.error;
          }).map(function (a) {
            return a.json;
          });
          if (!good.length) return done(answers[0].error, []);
          var cards = good.filter(function (item) {
            return (item.age === null || item.age <= LIST_AGE) && (options.everywhere || onPlatform(item)) && matches(item.card, spec.params, item.runtime);
          }).map(function (item) {
            return slim(item.card);
          });
          if (!sort) return done(null, cards, false);
          stream.sorted = cards.sort(function (a, b) {
            return compare(sort, a, b);
          });
          done(null, stream.sorted.splice(0, PORTION), false);
        });
      }
      function onPlatform(item) {
        return sources.some(function (source) {
          if (source.mode !== 'provider') return source.networks.some(function (id) {
            return item.networks.indexOf(id) >= 0;
          });
          return (item.watch[source.region] || []).some(function (id) {
            return source.providers.indexOf(id) >= 0;
          });
        });
      }

      // Replaces titles in unreadable scripts with English ones; asked per title and kept for a month.
      function translate(cards, media, done) {
        var field = media === 'tv' ? 'name' : 'title';
        parallel(cards.filter(function (c) {
          return !c[field] || FOREIGN.test(c[field]);
        }), function (card, ready) {
          ask(media + '/' + card.id, {
            language: 'en-US'
          }, 'details', function (error, english) {
            if (!error) {
              if (english.title) card[field] = english.title;
              if (!card.poster_path) card.poster_path = english.poster_path;
              if (!card.overview) card.overview = english.overview;
            }
            ready();
          }, pickNames);
        }, function () {
          return done(cards);
        });
      }
      function dropRussian(cards, media, done) {
        if (!conf.hide_russian) return done(cards);
        parallel(cards, function (card, ready) {
          var known = isRussian(card.original_language, card.origin_country);
          if (known !== null) return ready(!known);
          ask(media + '/' + card.id, {}, 'details', function (error, json) {
            // Still unknown means Russian-language with no country at all: hidden.
            ready(!error && isRussian(card.original_language, json.countries) === false);
          }, pickCountries);
        }, function (allowed) {
          return done(cards.filter(function (card, index) {
            return allowed[index];
          }));
        });
      }
      function verify(cards, spec, done) {
        if (!spec.verify || spec.ids) return done(cards);
        if (spec.verify === 'adult') {
          return parallel(cards, function (card, ready) {
            if (isForbidden([card.title, card.original_title, card.overview])) return ready(false);
            ask('movie/' + card.id, {
              append_to_response: 'keywords',
              language: 'en-US'
            }, 'details', function (error, json) {
              return ready(!error && json.allowed);
            }, pickAdultCheck);
          }, function (allowed) {
            return done(cards.filter(function (card, index) {
              return allowed[index];
            }));
          });
        }
        var rule = spec.verify.split(':');
        var group = rule[1] === 'user' ? conf.kids_age : rule[1];
        parallel(cards, function (card, ready) {
          ask(spec.media + '/' + card.id, {
            append_to_response: spec.media === 'tv' ? 'content_ratings' : 'release_dates'
          }, 'details', function (error, json) {
            ready(!error && (rule[0] === 'one_season' ? json.seasons === 1 : fits(json.age, group, rule[1] === 'user')));
          }, pickDetails);
        }, function (allowed) {
          return done(cards.filter(function (card, index) {
            return allowed[index];
          }));
        });
      }
      function fits(age, group, optional) {
        // The preschool collections never show unrated titles; the general one follows the setting.
        if (age === null) return optional && !conf.kids_hide_unknown;
        return age <= (group === 'family' ? FAMILY_AGE : (AGE_GROUPS[group] || AGE_GROUPS.preschool).max);
      }
      function cancel() {
        destroyed = true;
        handles.forEach(function (h) {
          return h.cancel();
        });
      }
      return reader;
    }

    /*
     * A line of buttons above a screen. It has its own controller: "up" from the first row leads here,
     * another "up" goes to Lampa's header.
     */
    function createToolbar(buttons) {
      var html = $('<div class="streamhub-toolbar"></div>');
      var last = null;
      buttons.filter(Boolean).forEach(function (button) {
        var item = $('<div class="simple-button selector"><span class="streamhub-toolbar__label"></span><span class="streamhub-toolbar__value"></span></div>');
        item.find('.streamhub-toolbar__label').text(button.label + (button.value ? ':' : ''));
        item.find('.streamhub-toolbar__value').text(button.value || '');
        item.on('hover:focus hover:hover hover:touch', function () {
          last = item[0];
        });
        item.on('hover:enter', function () {
          last = item[0];
          button.run(function () {
            return toggle();
          });
        });
        html.append(item);
      });
      function toggle() {
        if (!html.children().length) return Lampa.Controller.toggle('head');
        Lampa.Controller.add('streamhub_toolbar', {
          invisible: true,
          toggle: function toggle() {
            Lampa.Controller.collectionSet(html);
            Lampa.Controller.collectionFocus(last || false, html);
          },
          left: function left() {
            return Navigator.canmove('left') ? Navigator.move('left') : Lampa.Controller.toggle('menu');
          },
          right: function right() {
            return Navigator.move('right');
          },
          up: function up() {
            return Navigator.canmove('up') ? Navigator.move('up') : Lampa.Controller.toggle('head');
          },
          down: function down() {
            return Navigator.canmove('down') ? Navigator.move('down') : Lampa.Controller.toggle('content');
          },
          back: function back() {
            return Lampa.Activity.backward();
          }
        });
        Lampa.Controller.toggle('streamhub_toolbar');
      }
      return {
        html: html,
        toggle: toggle
      };
    }

    // The empty state takes the whole height of the screen; leave room for the toolbar.
    function fitEmpty(screen, toolbar) {
      screen.empty_class.html[0].mheight = toolbar.html[0];
      Lampa.Layer.update(screen.html);
    }

    // Behaviour shared by cards of rows and grids: standard Lampa screen on OK, background on focus.
    function bindCard(card, data, _onFocus) {
      var light = get('light');
      var size = light ? 'w200' : get('poster');
      if (size !== 'lampa' && data.poster_path) card.getPosterPath = function () {
        return Lampa.Api.img(data.poster_path, size);
      };
      card.use({
        onEnter: function onEnter() {
          return Lampa.Router.call('full', data);
        },
        onFocus: function onFocus() {
          if (!light && !data.adult) Lampa.Background.change(Lampa.Utils.cardImgBackground(data));
          if (_onFocus) _onFocus();
        }
      });
    }
    function applyVotes(html) {
      $(html).toggleClass('streamhub-no-votes', !get('show_votes'));
    }

    /*
     * Access to the 18+ section: the switch in settings, never in a child profile, and Lampa's own PIN.
     * How often the PIN is asked is set in Lampa: "Батьківський контроль".
     */
    var unlocked = false;
    function allowed() {
      return get('adult_menu') && !isChild() && unlocked;
    }

    /** Asks for the PIN, or makes the user create one. done(ok) */
    function unlock(done) {
      var control = Lampa.ParentalControl;
      var finish = function finish(ok) {
        unlocked = ok;
        done(ok);
      };
      if (isChild()) return finish(false);
      if (control.enabled()) control.query(function () {
        return finish(true);
      }, function () {
        return finish(false);
      }, true);else control.install(finish);
    }

    /*
     * Page of a platform and the "Дітям" section: rows of cards loaded in portions.
     * Activity fields: sh_platform (id or 'kids'), sh_only (kids: one platform), sh_pos { row, card }.
     */
    var COMPONENT$2 = 'streamhub_platform';
    function openPlatform(id) {
      Lampa.Activity.push({
        url: '',
        title: titleOf(id),
        component: COMPONENT$2,
        sh_platform: id,
        page: 1
      });
    }
    function openAdult() {
      unlock(function (ok) {
        if (ok) openPlatform(ADULT);
      });
    }
    function titleOf(id) {
      if (id === PICKS$1) return t('picks');
      if (id === ADULT) return '18+';
      return platformById(id) ? platformName(platformById(id)) : t('kids');
    }

    // What to read from: one platform, or all kids platforms at once.
    function targetsOf(platformId, only) {
      if (platformId === ADULT || platformId === PICKS$1) return [{
        platform: {
          id: platformId,
          kind: 'any'
        },
        region: '',
        mode: 'any'
      }];
      var list = platformId === KIDS$1 ? kidsPlatforms().filter(function (p) {
        return !only || p.id === only;
      }) : [platformById(platformId)];
      return list.filter(Boolean).map(function (platform) {
        return {
          platform: platform,
          region: platformRegion(platform.id),
          mode: platformMode(platform.id)
        };
      });
    }
    function modeTitle(target) {
      return target.mode === 'provider' ? t('mode_provider') : t('origin_short');
    }

    // A page opened without the PIN, e.g. restored as the last one on start.
    function showLocked(showEmpty) {
      var possible = get('adult_menu') && !isChild();
      showEmpty('18+', t(possible ? 'x_locked' : 'x_off'), possible ? [{
        title: t('x_pin'),
        onEnter: function onEnter() {
          return unlock(function (ok) {
            if (ok) reload();
          });
        }
      }] : []);
    }
    function reload(changes) {
      var fields = {
        page: 1,
        sh_pos: null
      };
      for (var key in changes || {}) fields[key] = changes[key];
      Lampa.Activity.replace(fields);
    }
    function component$1(object) {
      var comp = Lampa.Maker.make('Main', object);
      var id = object.sh_platform;
      var kids = id === KIDS$1;
      var adult = id === ADULT;
      var picks = id === PICKS$1;
      var targets = targetsOf(id, object.sh_only);
      var target = targets[0];
      var readers = [];
      var position = object.sh_pos && object.sh_pos.row ? object.sh_pos : null;
      var queue = [];
      var toolbar = null;
      function buildToolbar() {
        if (adult) return createToolbar([]);
        if (picks) return createToolbar([{
          label: t('section'),
          value: object.sh_only ? label('groups', object.sh_only, GROUPS[object.sh_only]) : t('all_platforms'),
          run: chooseBlock
        }]);
        if (kids) return createToolbar([{
          label: t('platform'),
          value: object.sh_only ? titleOf(object.sh_only) : t('all_platforms'),
          run: choosePlatform
        }, {
          label: t('age'),
          value: label('ages', get('kids_age'), AGE_GROUPS[get('kids_age')].title),
          run: chooseAge
        }]);
        return createToolbar([target.mode === 'provider' && {
          label: t('region'),
          value: regionName(target.region),
          run: pickRegion
        }, {
          label: t('mode'),
          value: modeTitle(target),
          run: target.platform.kind === 'service' ? pickMode : function (back) {
            return back();
          }
        }]);
      }
      function chooseBlock(back) {
        var items = [''].concat(PICK_GROUPS).map(function (group) {
          return {
            title: group ? label('groups', group, GROUPS[group]) : t('all_platforms'),
            value: group,
            selected: group === (object.sh_only || '')
          };
        });
        choose(t('section'), items, function (value) {
          return reload({
            sh_only: value
          });
        }, back);
      }
      function choosePlatform(back) {
        var items = [{
          title: t('all_platforms'),
          value: '',
          selected: !object.sh_only
        }].concat(kidsPlatforms().map(function (p) {
          return {
            title: platformName(p),
            value: p.id,
            selected: p.id === object.sh_only
          };
        }));
        choose(t('platform'), items, function (value) {
          return reload({
            sh_only: value
          });
        }, back);
      }
      function chooseAge(back) {
        var items = Object.keys(AGE_GROUPS).map(function (key) {
          return {
            title: label('ages', key, AGE_GROUPS[key].title),
            value: key,
            selected: key === get('kids_age')
          };
        });
        choose(t('age'), items, function (value) {
          set('kids_age', value);
          reload();
        }, back);
      }
      function pickRegion(back) {
        // "Netflix Україна" is a fixed regional view of the same service.
        if (target.platform.region) {
          Lampa.Noty.show(platformName(target.platform) + ': ' + t('region_locked'));
          return back();
        }
        chooseRegion(target.region, regionsOf(target.platform), function (code) {
          setPlatformOption(id, 'region', code);
          reload();
        }, back);
      }
      function pickMode(back) {
        chooseMode(target.mode, function (mode) {
          setPlatformOption(id, 'mode', mode);
          reload();
        }, back);
      }
      function showEmpty(title, descr, buttons) {
        comp.params.empty = {
          title: title,
          descr: descr,
          buttons: buttons || []
        };
        comp.empty();
        fitEmpty(comp, toolbar);

        // Keep the toolbar reachable from the empty state.
        comp.empty_class.use({
          onController: function onController(controller) {
            controller.up = function () {
              return Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle();
            };
          }
        });
        comp.activity.toggle();
      }
      function toContent() {
        Lampa.Controller.toggle('content');
      }
      function unavailable() {
        var regions = regionsOf(target.platform);
        var buttons = [];
        if (regions.length) {
          var near = ['US', 'PL', 'GB', 'DE'].filter(function (code) {
            return regions.indexOf(code) >= 0;
          })[0] || regions[0];
          if (!target.platform.region) {
            buttons.push({
              title: t('open_region', {
                region: regionName(near)
              }),
              onEnter: function onEnter() {
                setPlatformOption(id, 'region', near);
                reload();
              }
            });
            buttons.push({
              title: t('change_region'),
              onEnter: function onEnter() {
                return pickRegion(toContent);
              }
            });
          }
        }
        buttons.push({
          title: t('open_origin'),
          onEnter: function onEnter() {
            setPlatformOption(id, 'mode', 'origin');
            reload();
          }
        });
        var values = {
          platform: platformName(target.platform),
          region: regionName(target.region)
        };
        if (regions.length) showEmpty(t('no_region_title', values), t('no_region_descr'), buttons);else showEmpty(t('no_provider_title', values), t('no_provider_descr'), buttons);
      }

      // Loads the next `count` rows together; empty rows are skipped and replaced by following ones.
      function loadRows(count, done, ready) {
        var batch = queue.splice(0, count);
        var lines = ready || [];
        var wait = batch.length;
        var failed = 0;
        var loaded = [];
        if (!wait) return done(lines, 0);
        batch.forEach(function (collection, index) {
          var reader = createReader({
            collection: collection,
            targets: targets,
            everywhere: kids && !object.sh_only
          });
          var finish = function finish(error, data) {
            if (error) failed++;else if (data.results.length) loaded[index] = line(collection, reader, data);
            if (!error && data.stale) warnStale();
            if (--wait) return;
            var all = lines.concat(loaded.filter(Boolean));

            // A dead connection fails for every row, so there is no point in asking for the rest.
            if (failed === batch.length) done(all, failed);else if (all.length < Math.min(2, count) && queue.length) loadRows(count, done, all);else done(all, failed);
          };
          readers.push(reader);
          if (reader.possible) reader.next(finish);else finish(null, {
            results: []
          });
        });
      }
      var warned = false;
      function warnStale() {
        if (warned) return;
        warned = true;
        Lampa.Noty.show(t('stale'));
      }
      function line(collection, reader, data) {
        var limit = get('light') ? 10 : parseInt(get('cards'), 10);
        return {
          title: collectionName(collection),
          results: data.results.slice(0, limit),
          total_pages: reader.ended && data.results.length <= limit ? 1 : 2,
          sh_collection: collection.id
        };
      }
      function more(collection) {
        Lampa.Activity.push({
          url: '',
          title: collectionName(collection) + ' · ' + titleOf(picks ? id : object.sh_only || id),
          component: 'streamhub_catalog',
          sh_platform: id,
          sh_only: object.sh_only || '',
          sh_collection: collection.id,
          page: 1
        });
      }
      function focusMore(item) {
        var button = $(item.html).find('.items-line__more');
        if (!button.length) return false;
        var toCards = function toCards() {
          return item.toggle();
        };
        Lampa.Controller.add('streamhub_more', {
          invisible: true,
          link: comp,
          toggle: function toggle() {
            Lampa.Controller.collectionSet(button.parent());
            Lampa.Controller.collectionFocus(button[0], button.parent());
          },
          left: function left() {
            return Lampa.Controller.toggle('menu');
          },
          right: toCards,
          down: toCards,
          up: function up() {
            return comp.emit('up');
          },
          back: function back() {
            return Lampa.Activity.backward();
          }
        });
        Lampa.Controller.toggle('streamhub_more');
        return true;
      }

      // After the screen was destroyed by Lampa's history limit, put focus back on the same card.
      function restore() {
        if (!position) return;
        var index = comp.items.map(function (i) {
          return i.data.sh_collection;
        }).indexOf(position.row);
        var item = comp.items[index];
        if (!item) return;
        item.active = position.card;
        item.emit('scroll');
        var card = item.items[Math.min(position.card, item.items.length - 1)];
        item.last = card.render(true);
        item.active = item.items.indexOf(card);
        item.scroll.immediate(item.last, true);
        comp.active = index;
        comp.scroll.immediate(item.render(true));
      }
      comp.use({
        onCreate: function onCreate() {
          // The same kids rules apply when a child profile gets here, e.g. from a saved start page.
          var child = isChild();
          applyVotes(this.html);
          if (adult && !allowed()) {
            toolbar = createToolbar([]);
            return showLocked(showEmpty);
          }
          queue = rows(child ? KIDS$1 : id).filter(function (r) {
            return r.enabled;
          }).map(function (r) {
            return r.collection;
          }).filter(function (c) {
            return !picks || child || !object.sh_only || c.group === object.sh_only;
          });
          if (!targets.length) {
            toolbar = createToolbar([]);
            return showEmpty(t('empty_title'), t('kids_empty'));
          }
          toolbar = buildToolbar();
          this.html.insertBefore(toolbar.html[0], this.html.firstChild);
          this.scroll.minus(toolbar.html);
          Lampa.Layer.update(this.html);
          load(function () {
            if (comp.destroyed) return;
            if (!kids && target.mode === 'provider' && target.region !== WIDE && !resolve(target.platform, target.region).length) return unavailable();
            var first = parseInt(get('first_rows'), 10);
            if (position) first = Math.max(first, queue.map(function (c) {
              return c.id;
            }).indexOf(position.row) + 2);
            loadRows(first, function (lines, failed) {
              if (comp.destroyed) return;
              if (lines.length) return comp.build(lines);
              if (failed) showEmpty(t('error_title'), t('error_descr'));else showEmpty(t('empty_title'), t('empty_descr'));
            });
          });
        },
        onBuild: function onBuild() {
          restore();
        },
        onNext: function onNext(resolve, reject) {
          if (!queue.length) return reject();
          loadRows(3, function (lines) {
            return lines.length ? resolve(lines) : reject();
          });
        },
        // Up from the first row goes to the toolbar before Lampa's header.
        onlyUp: function onlyUp() {
          if (this.active > 0) {
            this.active--;
            this.items[this.active].toggle();
          } else toolbar.toggle();
        },
        onInstance: function onInstance(item, data) {
          var collection = findCollection(data.sh_collection);
          item.use({
            onMore: function onMore() {
              return more(collection);
            },
            onCreate: function onCreate() {
              return $(item.html).addClass('streamhub-row');
            },
            onVisible: function onVisible() {
              return $(item.html).find('.items-line__more').text(t('show_all'));
            },
            // Left from the first card leads to "Показати всі", so the remote does not have to pass the whole row.
            onlyLeft: function onlyLeft() {
              return focusMore(item) ? null : Lampa.Controller.toggle('menu');
            },
            onInstance: function onInstance(card, cardData) {
              bindCard(card, cardData, function () {
                object.sh_pos = {
                  row: data.sh_collection,
                  card: data.results.indexOf(cardData)
                };
              });
            }
          });
        },
        onDestroy: function onDestroy() {
          readers.forEach(function (r) {
            return r.cancel();
          });
        }
      });
      return comp;
    }

    /*
     * Editors of the filter object { type, genre, year_from, year_to, min_rating, country, lang, min_runtime, max_runtime },
     * shared by the catalogue and by custom collections.
     */
    var RATINGS = [5, 6, 6.5, 7, 7.5, 8, 8.5];
    var RUNTIMES = [10, 15, 20, 30, 45, 60, 90, 120];
    function years() {
      var list = [];
      for (var y = new Date().getFullYear() + 1; y >= 1950; y -= y > 1990 ? 1 : 10) list.push(y);
      return list;
    }
    function options(values, current, title, empty) {
      return [{
        title: empty || t('any'),
        value: '',
        selected: !current
      }].concat(values.map(function (v) {
        return {
          title: title ? title(v) : String(v),
          value: v,
          selected: v === current
        };
      }));
    }
    var FIELDS = {
      type: {
        title: 'f_type',
        show: function show(v) {
          return v === 'tv' ? t('series') : t('movies');
        },
        empty: 'both',
        items: function items(v) {
          return options(['tv', 'movie'], v, function (x) {
            return FIELDS.type.show(x);
          }, t('both'));
        }
      },
      genre: {
        title: 'f_genre',
        show: function show(v) {
          return genreName(genreByKey(v));
        },
        items: function items(v) {
          return options(GENRES.map(function (g) {
            return g.key;
          }), v, function (x) {
            return FIELDS.genre.show(x);
          });
        }
      },
      year_from: {
        title: 'f_year_from',
        show: String,
        items: function items(v) {
          return options(years(), v);
        }
      },
      year_to: {
        title: 'f_year_to',
        show: String,
        items: function items(v) {
          return options(years(), v);
        }
      },
      min_rating: {
        title: 'f_rating',
        show: function show(v) {
          return t('from') + ' ' + v;
        },
        items: function items(v) {
          return options(RATINGS, v, function (x) {
            return FIELDS.min_rating.show(x);
          });
        }
      },
      country: {
        title: 'f_country',
        empty: 'any_f',
        show: regionName,
        items: function items(v) {
          return options(COUNTRIES, v, regionName, t('any_f'));
        }
      },
      lang: {
        title: 'f_lang',
        empty: 'any_f',
        show: function show(v) {
          return label('languages', v, LANGUAGES[v] || v);
        },
        items: function items(v) {
          return options(Object.keys(LANGUAGES), v, function (x) {
            return FIELDS.lang.show(x);
          }, t('any_f'));
        }
      },
      max_runtime: {
        title: 'f_runtime',
        empty: 'any_f',
        show: function show(v) {
          return t('upto') + ' ' + v + ' ' + t('minutes');
        },
        items: function items(v) {
          return options(RUNTIMES, v, function (x) {
            return FIELDS.max_runtime.show(x);
          }, t('any_f'));
        }
      }
    };

    // Items of a menu that edits `values`; `again` reopens the menu after a choice.
    function fieldItems(values, names, again) {
      return names.map(function (name) {
        var field = FIELDS[name];
        var value = values[name];
        return {
          title: t(field.title),
          subtitle: value ? field.show(value) : t(field.empty || 'any'),
          run: function run() {
            return choose(t(field.title), field.items(value), function (chosen) {
              if (chosen) values[name] = chosen;else delete values[name];
              again();
            }, again);
          }
        };
      });
    }
    function countFilters(filters) {
      return Object.keys(FIELDS).filter(function (name) {
        return filters[name];
      }).length;
    }
    function editFilters(filters, mixed, apply, back) {
      var values = {};
      for (var key in filters) values[key] = filters[key];
      var names = Object.keys(FIELDS).filter(function (name) {
        return name !== 'type' || mixed;
      });
      var _again = function again() {
        var items = [{
          title: t('f_apply'),
          run: function run() {
            return apply(values);
          },
          selected: true
        }].concat(fieldItems(values, names, _again));
        if (countFilters(values)) items.push({
          title: t('f_reset'),
          run: function run() {
            return apply({});
          }
        });
        choose(t('filter'), items, null, back);
      };
      _again();
    }

    /*
     * "Показати всі": the whole collection as a grid with paging, sorting and filters.
     * Activity fields: sh_platform, sh_only, sh_collection, sh_filters { sort, genre, ... }, sh_pos (index of the focused card).
     */
    var COMPONENT$1 = 'streamhub_catalog';
    var RESTORE_CARDS = 400;
    function component(object) {
      var comp = Lampa.Maker.make('Category', object);
      var collection = findCollection(object.sh_collection);
      var targets = targetsOf(object.sh_platform, object.sh_only);
      var target = targets[0];
      var adult = Boolean(collection && collection.adult);
      var single = object.sh_platform !== KIDS$1 && Boolean(platformById(object.sh_platform));
      // Trends and franchises have their own order and contents.
      var fixed = Boolean(collection && collection.specs.some(function (s) {
        return s.path || s.collections;
      }));
      var filters = object.sh_filters || {};
      var wanted = object.sh_pos || 0;
      var reader = null;
      var toolbar = null;
      function change(next) {
        reload({
          sh_filters: next
        });
      }
      function buildToolbar() {
        if (fixed) return createToolbar([]);
        var count = countFilters(filters);
        var sort = filters.sort || collection.specs[0] && collection.specs[0].sort || 'popular';
        return createToolbar([{
          label: t('sort'),
          value: label('sorts', sort, SORTS[sort].title),
          run: function run(back) {
            return choose(t('sort'), Object.keys(SORTS).map(function (key) {
              return {
                title: label('sorts', key, SORTS[key].title),
                value: key,
                selected: key === sort
              };
            }), function (value) {
              var next = {};
              for (var key in filters) next[key] = filters[key];
              next.sort = value;
              change(next);
            }, back);
          }
        }, {
          label: t('filter'),
          value: count ? String(count) : '',
          run: function run(back) {
            return editFilters(filters, collection.specs.length > 1, function (next) {
              if (filters.sort) next.sort = filters.sort;
              change(next);
            }, back);
          }
        }, single && target.mode === 'provider' && {
          label: t('region'),
          value: regionName(target.region),
          run: function run(back) {
            if (target.platform.region) return back();
            chooseRegion(target.region, regionsOf(target.platform), function (code) {
              setPlatformOption(target.platform.id, 'region', code);
              reload();
            }, back);
          }
        }, single && {
          label: t('mode'),
          value: modeTitle(target),
          run: function run(back) {
            return back();
          }
        }]);
      }
      function showEmpty(title, descr, extra) {
        var buttons = extra || (countFilters(filters) ? [{
          title: t('f_reset'),
          onEnter: function onEnter() {
            return change({});
          }
        }] : []);
        comp.params.empty = {
          title: title,
          descr: descr,
          buttons: buttons
        };
        comp.empty();
        fitEmpty(comp, toolbar);
        comp.empty_class.use({
          onController: function onController(controller) {
            controller.up = function () {
              return Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle();
            };
          }
        });
        comp.activity.toggle();
      }

      // Reads pages until the previously focused card is loaded again.
      function load$1(cards, done) {
        reader.next(function (error, data) {
          var all = cards.concat(data ? data.results : []);
          if (data && data.stale) Lampa.Noty.show(t('stale'));
          if (!error && !reader.ended && all.length <= Math.min(wanted, RESTORE_CARDS)) load$1(all, done);else done(error, all);
        });
      }

      // The grid compares object.page with total_pages to decide whether there is a next page.
      function sync() {
        object.page = reader.page;
        comp.total_pages = reader.ended ? reader.page : reader.page + 1;
      }
      comp.use({
        onCreate: function onCreate() {
          applyVotes(this.html);
          if (adult && !allowed()) {
            toolbar = createToolbar([]);
            return showLocked(showEmpty);
          }
          if (!collection || !targets.length) {
            toolbar = createToolbar([]);
            return showEmpty(t('empty_title'), t('empty_descr'));
          }
          toolbar = buildToolbar();
          this.html.insertBefore(toolbar.html[0], this.html.firstChild);
          this.scroll.minus(toolbar.html);
          Lampa.Layer.update(this.html);
          load(function () {
            if (comp.destroyed) return;
            reader = createReader({
              collection: collection,
              targets: targets,
              filters: filters,
              everywhere: object.sh_platform === KIDS$1 && !object.sh_only
            });
            if (!reader.possible) return showEmpty(t('empty_title'), t('empty_descr'));
            load$1([], function (error, cards) {
              if (comp.destroyed) return;
              if (!cards.length) return error ? showEmpty(t('error_title'), t('error_descr')) : showEmpty(t('empty_title'), t('empty_descr'));
              comp.build({
                results: cards,
                total_pages: reader.ended ? 1 : 2
              });
            });
          });
        },
        onBuild: function onBuild() {
          sync();
          var card = this.items[Math.min(wanted, this.items.length - 1)];
          if (!wanted || !card) return;
          this.last = card.render(true);
          this.active = this.items.indexOf(card);
          this.scroll.immediate(this.last);
        },
        onNext: function onNext(resolve, reject) {
          reader.next(function (error, data) {
            sync();
            if (error || !data.results.length) reject();else resolve({
              results: data.results
            });
          });
        },
        onController: function onController(controller) {
          controller.up = function () {
            return Navigator.canmove('up') ? Navigator.move('up') : toolbar.toggle();
          };
        },
        onInstance: function onInstance(card, data) {
          bindCard(card, data, function () {
            object.sh_pos = comp.items.indexOf(card);
          });
        },
        onDestroy: function onDestroy() {
          if (reader) reader.cancel();
        }
      });
      return comp;
    }
    function openCollection(id) {
      var custom = customList().filter(function (c) {
        return c.id === id;
      })[0];
      if (!custom) return;
      Lampa.Activity.push({
        url: '',
        title: custom.title + ' · ' + platformName(platformById(custom.platform)),
        component: COMPONENT$1,
        sh_platform: custom.platform,
        sh_only: '',
        sh_collection: id,
        page: 1
      });
    }

    /*
     * Items of Lampa's side menu. Lampa sorts the menu by the names saved in `menu_sort` (interaction/menu/editor.js),
     * so new items are added to that list after "Серіали"; afterwards the user's own order in Lampa's editor is respected
     * until the order changes in StreamHub.
     */
    var CLASS = 'streamhub-menu';
    function entries() {
      if (!get('enabled')) return [];
      var list = [];
      if (get('compact_menu')) list.push({
        id: 'streams',
        title: t('streams'),
        icon: STREAMS,
        run: showPlatforms
      });else enabledPlatforms().forEach(function (p) {
        list.push({
          id: p.id,
          title: platformName(p),
          icon: get('menu_icons') ? badge(p.badge) : STREAMS,
          run: function run() {
            return openPlatform(p.id);
          }
        });
      });
      customList().filter(function (c) {
        return c.menu;
      }).forEach(function (c) {
        list.push({
          id: c.id,
          title: c.title,
          icon: STAR,
          run: function run() {
            return openCollection(c.id);
          }
        });
      });
      if (get('picks_menu')) list.push({
        id: PICKS$1,
        title: t('picks'),
        icon: PICKS,
        run: function run() {
          return openPlatform(PICKS$1);
        }
      });
      if (get('kids_menu')) list.push({
        id: KIDS$1,
        title: t('kids'),
        icon: KIDS,
        run: function run() {
          return openPlatform(KIDS$1);
        }
      });
      if (get('adult_menu') && !isChild()) list.push({
        id: ADULT,
        title: '18+',
        icon: badge('18+'),
        run: openAdult
      });
      return list;
    }
    function showPlatforms() {
      var back = keepFocus();
      choose(t('streams'), enabledPlatforms().map(function (p) {
        return {
          title: platformName(p),
          value: p.id
        };
      }), openPlatform, back);
    }

    // Puts `names` as one block into the saved order. Returns null when nothing has to change.
    function placeNames(saved, names, previous, anchor) {
      var missing = names.some(function (name) {
        return saved.indexOf(name) < 0;
      });
      if (!missing && previous.join('|') === names.join('|')) return null;
      var ours = previous.concat(names);
      var at = -1;

      // Stay where the block already was, otherwise go right after the anchor.
      for (var i = 0; i < saved.length && at < 0; i++) if (ours.indexOf(saved[i]) >= 0) at = i;
      var before = at < 0 ? null : saved.slice(0, at);
      var rest = saved.filter(function (name) {
        return ours.indexOf(name) < 0;
      });
      if (before) at = before.length;else at = rest.indexOf(anchor) + 1 || rest.length;
      return rest.slice(0, at).concat(names, rest.slice(at));
    }

    /**
     * The saved order consists of names, which change with Lampa's language, so every language gets its own order.
     * state: { language, orders }. Returns the order to use and the new state, or null when the language is the same.
     */
    function switchLanguage(saved, state, language, native, anchor) {
      // The first run remembers the language; a saved order without the anchor belongs to another one.
      if (state.language ? state.language === language : saved.indexOf(anchor) >= 0) return null;
      var orders = clone(state.orders || {});
      if (state.language) orders[state.language] = saved;
      var known = orders[language];
      delete orders[language];
      return {
        order: known || native,
        known: Boolean(known),
        state: {
          language: language,
          orders: orders
        }
      };
    }
    function render() {
      var root = Lampa.Menu.render();
      var menu = root.find('.menu__list').eq(0);
      var list = entries();
      menu.find('.' + CLASS).remove();
      var text = function text(item) {
        return $(item).find('.menu__text').text().trim();
      };
      var anchor = menu.find('[data-action="tv"]');
      var names = list.map(function (e) {
        return e.title;
      });
      var saved = clone(Lampa.Storage.get('menu_sort', '[]') || []);
      var native = [];
      menu.find('.menu__item').each(function () {
        native.push(text(this));
      });

      // On the first start Lampa has not saved the order yet.
      if (!saved.length) saved = native.slice();
      var language = String(Lampa.Storage.get('language', 'uk'));
      var state = getObject('menu_language', {
        language: '',
        orders: {}
      });
      var changed = list.length ? switchLanguage(saved, state, language, native, text(anchor)) : null;
      if (changed) {
        saved = changed.order;
        set('menu_language', changed.state);
      } else if (list.length && !state.language) set('menu_language', {
        language: language,
        orders: {}
      });

      // StreamHub's own names are translated too, so names saved in another language say nothing about this order.
      var previous = changed ? names : getObject('menu_names', []);
      var order = placeNames(saved, names, previous, text(anchor)) || changed && saved;
      var last = anchor;
      list.forEach(function (entry) {
        var item = Lampa.Menu.addButton(entry.icon, entry.title, entry.run);
        item.addClass(CLASS).attr('data-action', 'streamhub_' + entry.id);
        if (last.length) item.insertAfter(last);
        last = item;
      });
      if (order) {
        Lampa.Storage.set('menu_sort', order);
        set('menu_names', names);
      }
    }

    /* Section "StreamHub" of Lampa's settings. Lists with order are edited in Select dialogs. */
    var COMPONENT = 'streamhub';
    function back() {
      Lampa.Controller.toggle('settings_component');
    }
    function applyPerformance() {
      var light = get('light');
      options$1.parallel = light ? 3 : 6;
      setLimit(light ? 800 : 2500);
    }
    function add(type, name, title, extra) {
      var more = extra || {};
      var param = {
        name: PREFIX + name,
        type: type
      };
      if (type === 'select') param.values = more.values;
      if (type !== 'button' && type !== 'title') param.default = DEFAULTS[name];
      Lampa.SettingsApi.addParam({
        component: COMPONENT,
        param: param,
        field: {
          name: title,
          description: more.descr
        },
        onChange: more.change
      });
    }
    var heading = function heading(key) {
      return add('title', 'title_' + key, t(key));
    };
    var button = function button(name, change, descr) {
      return add('button', name, t(name), {
        change: change,
        descr: descr && t(descr)
      });
    };
    var toggle = function toggle(name, key, change, descr) {
      return add('trigger', name, t(key), {
        change: change,
        descr: descr && t(descr)
      });
    };
    var select = function select(name, key, values, change, descr) {
      return add('select', name, t(key), {
        values: values,
        change: change,
        descr: descr && t(descr)
      });
    };
    function register() {
      var redraw = function redraw() {
        return render();
      };
      var regions = {};
      var ages = {};
      var first = [WIDE].concat(MAIN_REGIONS);
      first.concat(Object.keys(REGION_NAMES).filter(function (c) {
        return first.indexOf(c) < 0;
      })).forEach(function (code) {
        regions[code] = regionName(code);
      });
      Object.keys(AGE_GROUPS).forEach(function (key) {
        ages[key] = label('ages', key, AGE_GROUPS[key].title);
      });
      Lampa.SettingsApi.addComponent({
        component: COMPONENT,
        name: 'StreamHub',
        icon: STREAMS
      });
      heading('s_general');
      toggle('enabled', 's_enabled', redraw, 's_enabled_d');
      select('content_lang', 's_lang', {
        auto: t('lang_auto'),
        uk: t('lang_uk'),
        en: t('lang_en'),
        lampa: t('lang_lampa')
      }, null, 's_lang_d');
      add('select', 'region', t('s_region'), {
        values: regions,
        descr: t('s_region_d', {
          list: WIDE_REGIONS.map(regionName).join(', ')
        })
      });
      select('mode', 's_mode', {
        provider: t('mode_provider'),
        origin: t('mode_origin')
      });
      select('monetization', 's_money', {
        flatrate: t('money_flat'),
        'flatrate|free|ads': t('money_free')
      });
      toggle('compact_menu', 's_compact', redraw, 's_compact_d');
      toggle('menu_icons', 's_icons', redraw);
      toggle('show_votes', 's_votes');
      toggle('hide_watched', 's_watched', null, 's_watched_d');
      toggle('hide_russian', 's_russian', null, 's_russian_d');
      select('cards', 's_cards', {
        10: '10',
        15: '15',
        20: '20'
      });
      select('first_rows', 's_first', {
        3: '3',
        4: '4',
        5: '5'
      });
      select('min_votes', 's_votes_min', {
        20: '20',
        50: '50',
        100: '100',
        200: '200',
        500: '500'
      });
      heading('s_platforms');
      button('s_platforms_btn', function () {
        return managePlatforms();
      }, 's_platforms_d');
      heading('s_rows');
      toggle('picks_menu', 's_picks_menu', redraw, 's_picks_d');
      button('s_rows_btn', function () {
        return chooseRowsPlatform();
      }, 's_rows_d');
      button('s_custom_btn', function () {
        return manageCustom();
      }, 's_custom_d');
      heading('s_kids');
      toggle('kids_menu', 's_kids_menu', redraw);
      button('s_kids_platforms', function () {
        return manageKids();
      });
      select('kids_age', 's_age', ages);
      toggle('kids_hide_unknown', 's_unknown', null, 's_unknown_d');
      select('kids_runtime', 's_kids_runtime', {
        0: t('no_limit'),
        10: '10 ' + t('minutes'),
        15: '15 ' + t('minutes'),
        30: '30 ' + t('minutes')
      });
      if (!isChild()) {
        heading('x_title');
        toggle('adult_menu', 'x_switch', function (value) {
          return switchAdult(String(value) === 'true');
        }, 'x_switch_d');
      }
      heading('s_perf');
      toggle('light', 's_light', applyPerformance, 's_light_d');
      select('cache_time', 's_cache', {
        short: t('cache_short'),
        normal: t('cache_normal'),
        long: t('cache_long')
      });
      select('poster', 's_poster', {
        lampa: t('poster_lampa'),
        w200: t('poster_low'),
        w300: t('poster_mid'),
        w500: t('poster_high')
      });
      button('s_clear', function () {
        return clear(function () {
          reset();
          Lampa.Noty.show(t('cleared'));
        });
      }, 's_clear_d');
      button('s_diag', function () {
        return diagnostics();
      });
      button('s_export', function () {
        return exportDialog();
      });
      button('s_import', function () {
        return importDialog();
      }, 's_import_d');
      heading('s_about');
      add('button', 'about', 'StreamHub ' + VERSION + (''), {
        descr: t('about_text'),
        change: about
      });
    }

    // Turned on only after the age is confirmed and the PIN is entered or created; until then the value stays off.
    function switchAdult(on) {
      var finish = function finish(ok) {
        set('adult_menu', ok);
        render();
        Lampa.Settings.update();
        if (ok) Lampa.Noty.show(t('x_ready'), {
          time: 6000
        });
      };
      if (!on) return render();
      set('adult_menu', false);
      choose(t('x_confirm'), [{
        title: t('x_no'),
        value: false,
        selected: true
      }, {
        title: t('x_yes'),
        subtitle: t('x_yes_d'),
        value: true
      }], function (yes) {
        return yes ? unlock(finish) : finish(false);
      }, function () {
        return finish(false);
      });
    }

    /* Generic list with order: shows items, opens actions for the chosen one, returns to the same item. */
    function manageList(title, read, actions, exit, extra) {
      var _show = function show(focus) {
        var items = (extra ? extra(function () {
          return _show(focus);
        }) : []).concat(read().map(function (row) {
          return {
            title: row.title,
            subtitle: row.subtitle,
            ghost: row.off,
            selected: row.id === focus,
            run: function run() {
              var again = function again() {
                return _show(row.id);
              };
              choose(row.title, actions(row, again).filter(Boolean).map(function (a) {
                return {
                  title: a.title,
                  subtitle: a.subtitle,
                  run: function run() {
                    a.run();
                    if (!a.stay) again();
                  }
                };
              }), null, again);
            }
          };
        }));
        choose(title, items, null, exit);
      };
      _show();
    }
    function moves(change) {
      return [{
        title: t('up'),
        run: function run() {
          return change(-1);
        }
      }, {
        title: t('down'),
        run: function run() {
          return change(1);
        }
      }];
    }
    function managePlatforms() {
      var read = function read() {
        return platforms().map(function (_ref) {
          var p = _ref.platform,
            enabled = _ref.enabled;
          return {
            id: p.id,
            title: platformName(p),
            off: !enabled,
            enabled: enabled,
            platform: p,
            subtitle: [t(enabled ? 'enabled' : 'disabled'), p.kind === 'service' ? regionName(platformRegion(p.id)) : t('only_origin'), p.kind === 'service' && platformMode(p.id) === 'origin' ? t('origin_short') : '', p.limited ? t('limited') : ''].filter(Boolean).join(' · ')
          };
        });
      };
      var actions = function actions(row, again) {
        var p = row.platform;
        var service = p.kind === 'service';
        var save = function save(option) {
          return function (value) {
            setPlatformOption(p.id, option, value);
            again();
          };
        };
        var general = function general(option) {
          return [{
            title: t('as_general'),
            value: '',
            selected: !platformOption(p.id, option)
          }];
        };
        return [{
          title: t(row.enabled ? 'turn_off' : 'turn_on'),
          run: function run() {
            setPlatformEnabled(p.id, !row.enabled);
            render();
          }
        }].concat(moves(function (step) {
          movePlatform(p.id, step);
          render();
        }), [service && !p.region && {
          title: t('region'),
          subtitle: regionName(platformRegion(p.id)),
          stay: true,
          run: function run() {
            return load(function () {
              return chooseRegion(platformOption(p.id, 'region'), regionsOf(p), save('region'), again, general('region'));
            });
          }
        }, service && {
          title: t('mode'),
          subtitle: t('mode_' + platformMode(p.id)),
          stay: true,
          run: function run() {
            return chooseMode(platformOption(p.id, 'mode'), save('mode'), again, general('mode'));
          }
        }]);
      };
      manageList(t('s_platforms_btn'), read, actions, back);
    }
    function chooseRowsPlatform() {
      var items = platforms().filter(function (p) {
        return p.enabled;
      }).map(function (p) {
        return {
          title: platformName(p.platform),
          value: p.platform.id
        };
      }).concat({
        title: t('picks'),
        value: PICKS$1
      }, {
        title: t('kids'),
        value: KIDS$1
      });
      choose(t('s_rows_btn'), items, manageRows, back);
    }
    function manageRows(platformId) {
      var title = titleOf(platformId);
      var read = function read() {
        return rows(platformId).map(function (_ref2) {
          var c = _ref2.collection,
            enabled = _ref2.enabled;
          return {
            id: c.id,
            title: collectionName(c),
            off: !enabled,
            enabled: enabled,
            subtitle: t(enabled ? 'enabled' : 'disabled') + ' · ' + (GROUPS[c.group] ? label('groups', c.group, GROUPS[c.group]) : t('s_custom_btn'))
          };
        });
      };
      var actions = function actions(row) {
        return [{
          title: t(row.enabled ? 'turn_off' : 'turn_on'),
          run: function run() {
            return setRowEnabled(platformId, row.id, !row.enabled);
          }
        }].concat(moves(function (step) {
          return moveRow(platformId, row.id, step);
        }));
      };
      manageList(title, read, actions, chooseRowsPlatform, function (again) {
        return [{
          title: t('r_all'),
          run: function run() {
            enableAllRows(platformId);
            again();
          }
        }, {
          title: t('r_reset'),
          run: function run() {
            resetRows(platformId);
            Lampa.Noty.show(t('r_reset_done'));
            again();
          }
        }];
      });
    }
    function manageKids() {
      var show = function show() {
        var included = kidsPlatforms().map(function (p) {
          return p.id;
        });
        var list = enabledPlatforms().filter(function (p) {
          return !p.nokids;
        });
        Lampa.Select.show({
          title: t('s_kids_platforms'),
          items: list.map(function (p) {
            return {
              title: platformName(p),
              checkbox: true,
              checked: included.indexOf(p.id) >= 0,
              id: p.id
            };
          }),
          onCheck: function onCheck(item) {
            return setKidsPlatform(item.id, item.checked);
          },
          onBack: back
        });
      };
      show();
    }

    /* Custom collections */

    function manageCustom() {
      var read = function read() {
        return customList().map(function (c) {
          return {
            id: c.id,
            title: c.title,
            off: !c.enabled,
            item: c,
            subtitle: platformName(platformById(c.platform)) + ' · ' + t(c.enabled ? 'enabled' : 'disabled') + (c.menu ? ' · ' + t('c_menu') : '')
          };
        });
      };
      var actions = function actions(row) {
        return [{
          title: t('c_edit'),
          stay: true,
          run: function run() {
            return editCustom(row.item);
          }
        }, {
          title: t(row.item.enabled ? 'turn_off' : 'turn_on'),
          run: function run() {
            row.item.enabled = !row.item.enabled;
            saveCustom(row.item);
          }
        }].concat(moves(function (step) {
          moveCustom(row.id, step);
          render();
        }), [{
          title: t('remove'),
          run: function run() {
            removeCustom(row.id);
            render();
          }
        }]);
      };
      manageList(t('s_custom_btn'), read, actions, back, function () {
        return [{
          title: t('c_new'),
          run: function run() {
            return editCustom();
          }
        }];
      });
    }
    function editCustom(source) {
      var item = clone(source || {
        id: newCustomId(),
        title: '',
        platform: platforms()[0].platform.id,
        media: 'tv',
        genres: [],
        sort: 'popular',
        enabled: true,
        menu: false
      });
      var _show2 = function show() {
        var medias = {
          tv: t('series'),
          movie: t('movies'),
          both: t('both')
        };
        var items = [{
          title: t('c_name'),
          subtitle: item.title || '—',
          run: function run() {
            return Lampa.Input.edit({
              title: t('c_name'),
              value: item.title,
              free: true,
              nosave: true,
              nomic: true
            }, function (value) {
              item.title = value;
              _show2();
            });
          }
        }, {
          title: t('c_platform'),
          subtitle: platformName(platformById(item.platform)),
          run: function run() {
            return choose(t('c_platform'), PLATFORMS.map(function (p) {
              return {
                title: platformName(p),
                value: p.id,
                selected: p.id === item.platform
              };
            }), function (value) {
              item.platform = value;
              _show2();
            }, _show2);
          }
        }, {
          title: t('f_type'),
          subtitle: medias[item.media],
          run: function run() {
            return choose(t('f_type'), Object.keys(medias).map(function (key) {
              return {
                title: medias[key],
                value: key,
                selected: key === item.media
              };
            }), function (value) {
              item.media = value;
              _show2();
            }, _show2);
          }
        }, {
          title: t('c_genres'),
          subtitle: item.genres.map(function (key) {
            return genreName(genreByKey(key));
          }).join(', ') || t('any'),
          run: chooseGenres
        }].concat(fieldItems(item, ['max_runtime', 'min_rating', 'year_from', 'year_to', 'country', 'lang'], _show2), [{
          title: t('sort'),
          subtitle: label('sorts', item.sort, SORTS[item.sort].title),
          run: function run() {
            return choose(t('sort'), Object.keys(SORTS).map(function (key) {
              return {
                title: label('sorts', key, SORTS[key].title),
                value: key,
                selected: key === item.sort
              };
            }), function (value) {
              item.sort = value;
              _show2();
            }, _show2);
          }
        }, {
          title: t('c_enabled'),
          subtitle: t(item.enabled ? 'yes' : 'no'),
          run: function run() {
            item.enabled = !item.enabled;
            _show2();
          }
        }, {
          title: t('c_menu'),
          subtitle: t(item.menu ? 'yes' : 'no'),
          run: function run() {
            item.menu = !item.menu;
            _show2();
          }
        }, {
          title: t('save'),
          run: save
        }]);
        choose(item.title || t('c_new'), items, null, manageCustom);
      };
      function chooseGenres() {
        Lampa.Select.show({
          title: t('c_genres'),
          items: GENRES.map(function (g) {
            return {
              title: genreName(g),
              checkbox: true,
              checked: item.genres.indexOf(g.key) >= 0,
              key: g.key
            };
          }),
          onCheck: function onCheck(genre) {
            item.genres = item.genres.filter(function (key) {
              return key !== genre.key;
            });
            if (genre.checked) item.genres.push(genre.key);
          },
          onBack: _show2
        });
      }
      function save() {
        if (!saveCustom(item)) {
          Lampa.Noty.show(t('c_need_name'));
          return _show2();
        }
        render();
        Lampa.Noty.show(t('c_saved'));
        manageCustom();
      }
      _show2();
    }

    /* Service dialogs */

    function paragraph(text) {
      return $('<p></p>').text(text);
    }
    function exportDialog() {
      var json = JSON.stringify(exportSettings());
      message(t('s_export'), $('<div class="streamhub-json"></div>').text(json), back);
      Lampa.Utils.copyTextToClipboard(json, function () {
        return Lampa.Noty.show(t('copied'));
      }, function () {});
    }
    function importDialog() {
      Lampa.Input.edit({
        title: t('s_import'),
        value: '',
        free: true,
        nosave: true,
        nomic: true
      }, function (text) {
        if (!text) return back();
        try {
          importSettings(text);
          applyPerformance();
          render();
          Lampa.Noty.show(t('imported'));
        } catch (e) {
          Lampa.Noty.show(e.message);
        }

        // Redraws the values of the open section.
        Lampa.Settings.update();
      });
    }
    function about() {
      var body = $('<div></div>');
      [t('about_text'), t('about_version', {
        version: VERSION,
        date: DATE$1
      }), 'GitHub: ' + REPO, t('about_changes') + ': ' + REPO + '/releases', t('tmdb_uk'), t('tmdb_credit'), t('justwatch')].forEach(function (text) {
        return body.append(paragraph(text));
      });
      message('StreamHub', body, back);
    }
    function diagnostics() {
      var started = Date.now();
      load(function (ok) {
        return size(function (count) {
          var body = $('<div></div>');
          var lines = ['StreamHub ' + VERSION + ' (' + CHANNEL + '), Lampa ' + Lampa.Manifest.app_version, t('g_tmdb', {
            state: t(ok ? 'g_ok' : 'g_fail'),
            ms: Date.now() - started,
            proxy: t(Lampa.Storage.field('proxy_tmdb') ? 'd_yes' : 'd_no')
          }), t('g_cache', {
            count: count
          })];
          enabledPlatforms().filter(function (p) {
            return p.kind === 'service';
          }).forEach(function (p) {
            var region = platformRegion(p.id);
            var here = resolve(p, region);
            lines.push(platformName(p) + ': ' + regionName(region) + ' — ' + (here.length ? 'ID ' + here.join(', ') : t('g_none')) + '; ' + t('g_regions', {
              count: regionsOf(p).length
            }));
          });
          logger.entries().slice(-6).forEach(function (e) {
            return lines.push(new Date(e.time).toLocaleTimeString() + ' ' + e.text);
          });
          lines.forEach(function (text) {
            return body.append(paragraph(text));
          });
          message(t('s_diag'), body, back);
        });
      });
    }

    function ready() {
      $('head').append($('<style id="streamhub-style"></style>').text(CSS));
      applyPerformance();
      register();
      render();
      logger.info('v' + VERSION, 'ready');
    }
    function start() {
      if (!supported()) {
        var warn = function warn() {
          return Lampa.Noty.show(t('old_lampa'));
        };
        if (window.appready) warn();else Lampa.Listener.follow('app', function (e) {
          if (e.type === 'ready') warn();
        });
        return;
      }

      // Screens are registered at once: Lampa may restore the last opened page before "ready".
      Lampa.Component.add(COMPONENT$2, component$1);
      Lampa.Component.add(COMPONENT$1, component);
      if (window.appready) ready();else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') ready();
      });
    }

    // The file can be loaded twice, e.g. from the network and from Lampa's plugin cache.
    if (!window.streamhub_plugin) {
      window.streamhub_plugin = VERSION;
      start();
    }

})();
