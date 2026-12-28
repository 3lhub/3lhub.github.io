# Lampa StreamHub

**English** · [Українська](README.uk.md)

A plugin for [Lampa](https://github.com/yumata/lampa) that puts streaming catalogues into the side menu: Netflix, Disney+, HBO Max, Apple TV+, Prime Video, Paramount+ and 24 more services, TV networks and studios.

**Install link:**

```
https://3lhub.github.io/s.js
```

[Project page with a QR code](https://3lhub.github.io/) · [Changelog](CHANGELOG.md)

![Netflix page](docs/screenshots/netflix.png)

The plugin shows metadata only. It has no video, player or playback sources: Lampa opens the cards, and the extensions you already use do the rest.

The plugin's interface is in Ukrainian. The names below are given as you will see them on screen.

## Features

- A menu item for every platform, or a single compact one, «Стрімінги».
- A platform page with rows of collections and a «Показати всі» (show all) button next to each row.
- The full catalogue of a collection with paging, sorting and filters.
- Coming back from a card returns you to the same place.
- A catalogue per country, set separately for each platform.
- A kids section, «Дітям», with age ratings checked.
- Your own collections, plus export and import of settings.
- Russian content is hidden until you turn that filter off.
- Saved data is shown when TMDB is temporarily unavailable.

| | |
|---|---|
| ![Catalogue](docs/screenshots/catalog.png) | ![Kids](docs/screenshots/kids.png) |
| ![Filters](docs/screenshots/filters.png) | ![Settings](docs/screenshots/settings.png) |

The screenshots were taken in Lampa 3.5.7 with test data, so coloured placeholders stand in for posters.

## Installation

Lampa 3.0 or newer is required.

1. Open Settings → Extensions → Add plugin («Налаштування» → «Розширення» → «Додати плагін»).
2. Confirm the warning about third-party plugins (Lampa shows it once) and paste `https://3lhub.github.io/s.js`.
3. Restart Lampa.

New items appear after "Series" («Серіали»). You can move them both in StreamHub and in Lampa's own menu editor.

**Updates.** Lampa loads the plugin again on every start, so restarting is enough. Without a connection it uses a saved copy.

**Previous versions.** Replace the link with `https://3lhub.github.io/releases/1.3.0/streamhub.js` and the version you need. Beta: `https://3lhub.github.io/beta/streamhub.js`. Keep only one of them installed.

**Removal.** Settings → Extensions → StreamHub → Remove, then restart.

## Controls

| Button | Action |
|---|---|
| Up, down | Between rows; up from the first row leads to the region and catalogue buttons |
| Left, right | Between cards |
| Left from the first card | The «Показати всі» button; left again opens the menu |
| OK | Lampa's standard card |
| Back | Previous screen |

## Two catalogue modes

**Available on the platform** («Доступно на платформі»). Films and series that TMDB and JustWatch list on the service in the chosen country: by subscription, free or with ads. Settings let you keep subscription titles only.

**Originals and networks** («Оригінальні проєкти та мережі»). Titles linked to a TV network (series) or a studio (films). Availability in a country is not checked here, and a listing does not mean the title is exclusive.

The default region is **«Максимум країн»** (widest catalogue): StreamHub merges the catalogues of the USA, the United Kingdom, Germany, Poland, Ukraine, France and Japan, adds series of the platform's own networks and removes duplicates. Whether a title is available in Ukraine is not taken into account.

You can also choose one country. If the platform does not work there, StreamHub says so and offers another region, but never switches by itself. As of December 2026, TMDB has no Ukrainian catalogue for Disney+, Prime Video and Paramount+.

## Platforms

On from the start: Netflix, Disney+, HBO Max, Apple TV+, Prime Video, Paramount+.

| Type | Platforms | Data source |
|---|---|---|
| Services | Netflix, Disney+, HBO Max, Apple TV+, Prime Video, Paramount+, Hulu, Peacock, SkyShowtime, Discovery+, Crunchyroll, MUBI, NETFLIX Україна | Watch providers; networks and studios in the second mode |
| Ukrainian services | MEGOGO, SWEET.TV, Київстар ТБ (Kyivstar TV), Takflix | Their own productions, see limitations |
| TV networks | BBC, National Geographic, Cartoon Network, Nickelodeon, Adult Swim, HBO, AMC, FX, Showtime | TV networks and their studios |
| Studios | DreamWorks, Pixar, Marvel, DC | Production companies |

## Collections

The most useful rows are shown at once. The rest are turned on in Settings → StreamHub → «Добірки платформ».

- **Main (13):** popular, new and top films and series, animated series, kids animated series, animated films, family, all films, all series.
- **Genres (19):** sci-fi, fantasy, adventure, action, comedy, drama, thriller, mystery, crime, horror, romance, history, war, documentary films and series, reality, anime, adult animation, miniseries.
- **Themes (18):** one season, ended, rated 8 and above, films under 90 minutes, short episodes, Korean, British, European, Ukrainian, Christmas, nature, space, dinosaurs, science, superheroes, hidden gems, classics.
- **Platform rows:** Pixar, Marvel, Star Wars and Lucasfilm, National Geographic, Disney Junior, DC, Warner Bros., Cartoon Network, Adult Swim, Nickelodeon, Nick Jr., Showtime, stand-up and more.
- **Kids (24):** animated series for ages 3, 4, 5 and 6, new, top, classics, Disney Junior, Nick Jr., PBS Kids, CBeebies, kids series, animated films, for toddlers, for preschoolers, learning, animals, cars, trains, dinosaurs, music, under 15 minutes, for the whole family.

The exact rules of every collection are in [docs/collections.md](docs/collections.md).

## Russian content

It is hidden by default. The switch is Settings → StreamHub → «Приховувати російський контент».

Hidden are titles whose country in TMDB is Russia or the USSR, and Russian-language titles except Ukrainian ones. Ukrainian productions shot in Russian therefore stay, while Soviet films by Ukrainian studios disappear when TMDB assigns them to the USSR. A film made in Russia in another language may remain, because TMDB film lists carry no country.

## 18+ section

Off by default. Turn it on in Settings → StreamHub → «Показувати розділ «18+»»: confirm your age, then enter Lampa's PIN or create one. An «18+» item appears in the side menu, and it opens only after the PIN.

- The section lists TMDB records of films made for adults: title, poster and description. There is no video, as everywhere else in StreamHub.
- Films with any hint of minors, incest, violence or animals in the title, description or keywords are left out, and so is animation. A film whose keywords cannot be checked is not shown.
- It never appears in the kids section or in a child profile, and other collections never ask for adult titles.
- The switch is not part of export and import: it is turned on by hand on every device.
- By default Lampa asks for the PIN once per start. To be asked every time, change this in Lampa's parental control settings.

## Kids section

It merges the platforms you have turned on and removes duplicates. Every title is checked against its age rating: TV-Y, TV-G and G, for example, suit ages 3–6. Unrated titles never get into the toddler and preschool collections, whatever the settings.

The collections for ages 3, 4, 5 and 6 are hand-picked, about 35 series each, because ratings do not tell such close ages apart. Treat them as guidance and not as expert advice. A title with a known rating above 6 is left out.

People enter the ratings in TMDB, so mistakes happen. For a small child, look at the card yourself.

In a child profile Lampa hides menu items of third-party plugins, and StreamHub does not work around that.

## Settings

Settings → StreamHub:

- **General:** on/off, language of titles, region, catalogue mode, compact menu, icons, ratings, hiding watched and Russian content, number of cards and rows, vote threshold.
- **Platforms:** on/off, order, own region and mode.
- **Collections:** rows of every platform and your own collections.
- **Kids:** menu item, platforms, age, episode length.
- **18+:** the section is off by default and protected by a PIN.
- **Performance:** mode for weak TVs, cache, poster quality, diagnostics, export and import.

**Your own collection:** «Власні добірки» → «Створити добірку». Set a name, platform, genres and other conditions, then save. It can have its own menu item.

## Limitations

- **Completeness.** Availability comes from JustWatch through TMDB and can lag behind the service or have gaps.
- **The widest catalogue is not every country.** TMDB cannot search by platform without a country, so seven catalogues are merged. The mode for weak TVs uses three.
- **Ukrainian services.** TMDB has no catalogues for MEGOGO and Kyivstar TV, and does not list SWEET.TV and Takflix as available in Ukraine. Only a few of their own productions are known, so these platforms are off by default.
- **"New" means the premiere date,** not the date a title appeared on the platform. TMDB does not have the latter.
- **"Popular" is popularity on TMDB,** not the platform's own chart.
- **Audio and subtitles.** There are no "Ukrainian audio" or "Ukrainian subtitles" filters: TMDB has no such data, and a Ukrainian description says nothing about audio.
- **Star Trek** is off by default, because very few titles carry the TMDB keyword.
- **"One season"** and the kids rows load more slowly the first time, because every title needs its own request.
- **Hiding watched titles** relies on Lampa's "Viewed" mark and on films watched to 90%. For series Lampa only keeps the progress of single episodes.
- **The interface is Ukrainian only.** The language setting affects titles and posters.
- **Tested** in Lampa 3.5.7 in Chrome on a computer. Physical Android TV, Tizen and webOS sets have not been tested; the code is built as ES5 for old engines.

## Privacy

StreamHub collects nothing and has no ads, analytics or server of its own. Requests to TMDB go through Lampa with its address, proxy and key. Settings and cache stay on the device.

## Development

```bash
npm ci
npm run check   # build, tests and a check of the built file
```

Adding a platform or a collection: [CONTRIBUTING.md](CONTRIBUTING.md). Architecture: [CLAUDE.md](CLAUDE.md).

## Sources and licence

This product uses the TMDB API but is not endorsed or certified by TMDB. Metadata and images: [TMDB](https://www.themoviedb.org/). Availability data: [JustWatch](https://www.justwatch.com/).

Platform names belong to their owners, and the project is not affiliated with them. The code was written from scratch; Lampa's open source and the plugins [studios_4lampa](https://github.com/Syvyj/studios_4lampa) and [lampame](https://github.com/lampame/main) were studied to learn the Lampa API. Licence: [MIT](LICENSE).
