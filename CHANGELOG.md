# Changelog

All notable changes to IkaEasy V4 by RandGor are documented in this file.

The project follows its existing four-part version format. Dates use `YYYY-MM-DD`.

## [Unreleased]

### Fixed

- The Barracks and Shipyard now update the maximum for each unit or ship as you move sliders or edit quantities. The calculation accounts for the citizens and resources needed for other selections, including fractional quantities.

## [4.0.0.8] - 2026-12-07

### Fixed

- Each spy resource report now shows one loot calculator, including after a refresh. Warehouse levels are saved per target city, and the totals update when the report changes.
- World map mine levels are requested only for a recognized game world. Missing or invalid levels appear as dashes.
- A missing resource icon in a cargo list no longer interrupts port updates. The museum now records the number of cultural goods assigned to each city.
- The military advisor skips rows without a combat report ID. Clicking the IkaLogs icon opens the saved report, while clicking the title opens the in-game report.
- Game view refreshes no longer try to load missing extension controllers.
- Closing an IkaEasy window removes its Escape handler. Other keys reach the game while the window is open, and closing one window preserves the other window's handler.

Thanks to [@CreaaZ-Official](https://github.com/CreaaZ-Official) for reporting and fixing bugs in [#2](https://github.com/RandGor/IkaEasy/pull/2), [#3](https://github.com/RandGor/IkaEasy/pull/3), and [#4](https://github.com/RandGor/IkaEasy/pull/4).

## [4.0.0.7] - 2026-10-01

### Added

- Added sorting by safehouse level, free and assigned spies, and target count in the Empire Espionage overview, retaining the selected order across refreshes and tab switches.
- Added numeric sorting to the Empire Resources overview and independent army/fleet sorting in the Military overview, preserving totals, drag-and-drop actions, and sort order across refreshes and tab switches.
- Added sorting by building level in the Empire Buildings overview: click a building header to cycle through ascending, descending, and the original city order. Sorting persists across refreshes and tab switches within the current game page.
- Added an optional autonomous IkaEasy scientist with eight walking directions, roads learned from native citizens, hover quotes, and an immediate on/off setting with complete lifecycle cleanup.
- Expanded the scientist's quotes to ten and added a translucent ground shadow baked into all 96 mascot frames.
- Expanded the scientist's hover area to the full sprite cell, with a minimum screen size when the city is zoomed out.

### Fixed

- Restored the Empire building icons' alternate sprite row on column hover and removed the sorting button's pale hover overlay.
- Fixed the Empire Buildings list jumping back to the start after quickly switching tabs while resources were synchronizing. Closed Empire tabs can no longer redraw the active view or restart their refresh timers; in-flight synchronization still completes and saves its data.

## [4.0.0.6] - 2026-09-24

### Added

- Added one-click free building speedups from the city map, building window, and construction queue, including chained free completion, with a strict zero-Ambrosia check before every activation.
- Added an Academy payback panel with a research comparison chart, per-city discounts, editable scientist output and experiment exchange rates. The current upgrade uses the live crystal price when available; other comparisons use verified cost and scientist tables.

### Changed

- Replaced the sandboxed runtime template compiler with precompiled local templates, reducing interface startup work and removing the obsolete sandbox page and related extension permissions.

### Fixed

- Prevented pending construction-queue responses from replacing newly opened drag-and-drop resource transports and military deployments.
- Improved drag-and-drop resource and military actions so they verify the source city and retry an unsuccessful background city switch.
- Fixed quick building upgrades sometimes requiring a second click after opening the city view.
- Capped each construction cost-reduction building's discount at 50%, preserving additional research discounts and preventing underestimated costs above building level 50.
- Prevented the GitHub button at the bottom of IkaEasy settings from shrinking while pressed.

## [4.0.0.5] - 2026-09-09

### Added

- Added a developer scraper that exports building costs from Ikariam's current in-game Help tables.

### Fixed

- Corrected Academy scientist capacities from the in-game Help table and added levels 33–71, fixing full academies appearing partially staffed in the Empire Resources overview. The building cost scraper now also exports the scientist capacity declaration.
- Updated building costs and preserved the real building level caps so the Empire Buildings overview calculates upgrade requirements correctly, including levels above Ikariam Help's 50-level display range.
- Fixed an intermittent race between Empire resource synchronization, silent city switching, and opening drag-and-drop resource transports, including when multiple game tabs are open.

## [4.0.0.4] - 2026-08-28

### Added

- Added a striped full-capacity indicator for warehouses in the Empire Resources overview.

### Fixed

- Fixed quick building upgrade buttons retaining stale links and visual states after city data updates.

## [4.0.0.3] - 2026-08-27

### Fixed

- Fixed resources from a silently selected city being stored under a different background city, which could make multiple cities display identical values in the Empire Resources overview.
- Serialized Empire resource synchronization so refreshes no longer overlap with each other or with drag-and-drop transport navigation.
- Improved repeated drag-and-drop transports by confirming the selected source city and retrying failed silent city switches.
- Applied successful Ikariam AJAX responses before resolving internal requests and stopped treating malformed or failed responses as successful updates.

## [4.0.0.2] - 2026-08-22

### Changed

- Localized the extension description shown by Chromium in English and Russian.
- Limited GitHub update notifications to manually installed builds and published GitHub Releases; Chrome Web Store installations now rely exclusively on Chrome's automatic update channel.

### Fixed

- Fixed missing building icons in packaged releases by using the included WebP sprite through one canonical Empire Buildings style.

## [4.0.0.1] - 2026-08-19

### Security

- Removed arbitrary JavaScript string execution from the game-page bridge.
- Replaced the generic evaluation channel with an allowlisted structured command dispatcher, validated payloads, same-origin URL checks, and same-window message validation.

### Changed

- Converted transport and deployment template actions from executable strings to declarative action attributes.
- Excluded building-sprite source artwork and logo concept files from packaged releases while keeping them in the repository for future development.
- Replaced the packaged building sprite with a quality-85 WebP version and excluded development-only source maps and icon variants from releases.

## [4.0.0.0] - 2026-08-19

IkaEasy V4 is the first major release under RandGor's independently maintained fork identity. It consolidates the modernization and feature work completed since November 9, 2023.

### Added

- Migrated the extension to Manifest V3 and a modular architecture suitable for current Chromium browsers and Ikariam.
- Added GitHub-based update checks, in-game release notifications, repository links, and GitHub issue reporting.
- Added the Empire Military overview for armies and fleets across all cities.
- Added a complete Empire Espionage overview with per-city spy availability, assignments, targets, and quick access to spy missions.
- Added drag-and-drop army and fleet deployment between cities.
- Added drag-and-drop resource transport between cities in the Empire Resources tab.
- Added a persistent floating Cinema player with muted playback across game navigation.
- Added Barbarian Village cargo calculation and automatic ship selection using independent Workshop cargo upgrades.
- Added quick diplomacy treaty handling.
- Added optional Anti-Captcha support for Pirate Fortress actions.
- Added support for the Dockyard, Shrine of Olympus, and Chronos's Forge.
- Added high-resolution building artwork and a reproducible sprite-generation script.

### Changed

- Refreshed transport handling and removed obsolete premium transport and Academy behavior.
- Reworked Empire synchronization to prevent overlapping refreshes across tabs and browser windows.
- Empire tables now update their DOM incrementally instead of replacing the complete view every few seconds.
- Improved building artwork alignment and clarity in the Empire Buildings tab.
- Branded the maintained fork as IkaEasy V4 by RandGor and documented the official source and release process.

### Fixed

- Fixed quick building upgrades failing after tooltip content updates.
- Fixed building upgrade costs after Ikariam interface changes.
- Fixed programmatic cargo input updates so Ikariam applies calculated ship counts immediately.
- Fixed failed or partial Empire refreshes being marked as successful.
- Fixed malformed IkaLogs responses causing repeated JSON errors in the extension background worker.
- Fixed diplomacy requests using a hard-coded game world instead of the player's current server.

## [3.1.0.29] - 2026-08-08

### Added

- Added the Empire Military overview for armies and fleets across all cities.
- Added drag-and-drop army and fleet deployment between cities.
- Added the floating Cinema player with muted autoplay and navigation persistence.

## [3.1.0.28] - 2026-08-06

### Fixed

- Fixed building upgrade costs and quick-upgrade behavior after Ikariam interface changes.
- Fixed programmatic cargo input updates so the game applies the selected ship count immediately.

## [3.1.0.27] - 2026-08-06

### Added

- Added GitHub-based update checks and repository links.
- Redirected bug reports to GitHub Issues.

## Older versions

Earlier history is available on the [GitHub tags page](https://github.com/RandGor/IkaEasy/tags).

[Unreleased]: https://github.com/RandGor/IkaEasy/compare/4.0.0.8...HEAD
[4.0.0.8]: https://github.com/RandGor/IkaEasy/compare/4.0.0.7...4.0.0.8
[4.0.0.7]: https://github.com/RandGor/IkaEasy/compare/4.0.0.6...4.0.0.7
[4.0.0.6]: https://github.com/RandGor/IkaEasy/compare/4.0.0.5...4.0.0.6
[4.0.0.5]: https://github.com/RandGor/IkaEasy/compare/4.0.0.4...4.0.0.5
[4.0.0.4]: https://github.com/RandGor/IkaEasy/compare/4.0.0.3...4.0.0.4
[4.0.0.3]: https://github.com/RandGor/IkaEasy/compare/4.0.0.2...4.0.0.3
[4.0.0.2]: https://github.com/RandGor/IkaEasy/compare/4.0.0.1...4.0.0.2
[4.0.0.1]: https://github.com/RandGor/IkaEasy/compare/4.0.0.0...4.0.0.1
[4.0.0.0]: https://github.com/RandGor/IkaEasy/compare/3.1.0.29...4.0.0.0
[3.1.0.29]: https://github.com/RandGor/IkaEasy/compare/3.1.0.28...3.1.0.29
[3.1.0.28]: https://github.com/RandGor/IkaEasy/compare/3.1.0.27...3.1.0.28
[3.1.0.27]: https://github.com/RandGor/IkaEasy/releases/tag/3.1.0.27
