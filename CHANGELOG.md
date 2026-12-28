# Changelog

**English** · [Українська](CHANGELOG.uk.md)

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: [SemVer](https://semver.org/).

## [1.5.0] - 2026-12-28

### Added
- A “Collections” section that does not depend on a platform: trends, the best by year and decade, 37 franchises, 20 topics, picks by mood and Ukrainian films and series. A button at the top shows one block at a time.
- Kids section: 13 animated franchises, fairy tales, dragons, pirates, robots and friendship, all with age ratings checked.

## [1.4.0] - 2026-12-28

### Added
- The interface in English and Russian. It follows Lampa's language; with any other language it is in English.
- Titles and posters follow the interface language by default. Ukrainian, English or the TMDB language of Lampa can be chosen in the settings.

## [1.3.0] - 2026-12-28

### Added
- An «18+» section with TMDB records of films for adults. It is off by default, asks for the age and needs Lampa's PIN.

### Fixed
- After Lampa's language was changed, the platforms jumped to the top of the side menu. The order is now kept for each language.

## [1.2.0] - 2026-12-28

### Added
- A switch that hides Russian content, on by default. Ukrainian productions shot in Russian stay.
- Documentation and project page in English, with the Ukrainian version alongside.

## [1.1.1] - 2026-12-28

### Changed
- New short address: `https://3lhub.github.io/s.js`. Settings are kept after the link is replaced.

## [1.1.0] - 2026-12-28

### Added
- The widest region, «Максимум країн»: catalogues of seven countries and the platform's TV networks in one list without duplicates. It is now the default, and availability in Ukraine no longer limits the catalogue.
- Kids section: series for ages 3, 4, 5 and 6.
- Kids section: new and top series, classics, Disney Junior, Nick Jr., PBS Kids and CBeebies.
- A button that turns on every collection of a platform.
- A shorter file name to install, `s.js`. The previous one still works.

### Changed
- Free titles and titles with ads are shown by default, not only subscription ones.
- Platforms without a TMDB catalogue, such as MEGOGO, show their own productions right away.

## [1.0.0] - 2026-12-28

First stable release.

### Added
- Menu items for platforms in Lampa's side menu and a compact mode.
- 30 platforms, TV networks and studios; six are on from the start.
- Platform page with rows, gradual loading and restored position.
- Full catalogue of a collection with paging, sorting and filters.
- Two modes: available on the platform by region, and originals and networks.
- Kids section with age ratings checked.
- Custom collections, export and import of settings.
- Cache in its own database, request queue, retries and saved data when offline.
