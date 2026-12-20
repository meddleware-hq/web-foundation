# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.13] - 2026-12-20

### Changed

- Published from the GitHub repository `meddleware-hq/web-foundation` (the seven foundation repositories became packages of one workspace): the registry's repository link and the release signature follow. No code change.

## [0.0.12] - 2026-12-19

### Changed

- Published from the GitHub organisation `meddleware-hq`: the repository moved, so the release signature, provenance and registry namespace follow. No code change.

## [0.0.11] - 2026-12-10

### Fixed

- Spelling (D117, FU-0064): The package `author` reads `Meddleware` (it read `MeddleWare`).
- `meddleware.site.otherSite.origin` (read by `mw-gen-onchain`) must be an `https:` origin (plain `http:` only for `localhost`, `127.0.0.1` and `[::1]`) with no user
  name, password, path, query or fragment, and a rejected value is no longer repeated in the message, which names the key. Before, the pattern accepted a user name,
  password or query, which would have been written into the generated pages' links, and the message printed the whole value.
- `mw-gen-llms-full` checks its `<site-url>` before it writes anything: `https:` (or loopback `http:`), no user name, password, query or fragment, and a refusal names
  the argument, not the value. Before, any text was written into every `Source:` line of the published file.

## [0.0.10] - 2026-12-05

### Added
- The footer carries the trading disclosure a company's website must show (`TradingDisclosure` from `@meddleware/ui` 0.1.48: "Meddleware is a
  trading name of Meddleware Ltd, registered in England and Wales, company no. 17599393. Registered office: …" and a contact address), after
  the copyright line, which now takes the trading name from `@meddleware/design-tokens` `notice.json`. An end-to-end test checks it.

### Changed
- `@meddleware/ui` ^0.1.48 and `@meddleware/design-tokens` ^0.1.15 (peer and development).

## [0.0.9] - 2026-11-27

### Fixed

- `mw-check-onchain-ids` reads a client's deployments file that re-exports a sibling module (`export { ... } from './committees.js'`, as `@meddleware/sealed-storage-client` 0.0.28 does): the relative re-export is dropped before the file is imported from a data: URL, which cannot resolve it. Before, the check failed with "Failed to resolve module specifier".

## [0.0.8] - 2026-11-27

### Changed
- Documentation pass (line-level annotation): every source file, test, configuration and workflow explains itself; a fuller Development section in the README;
  Commands, Gotchas and Related sections in CLAUDE.md; CONTRIBUTING.md and AGENTS.md. No behaviour change.
- CI audits dependencies with the shared `mw-audit-gate` from `@meddleware/frontend-config` instead of a copy of the same file in this repository
  (`.github/audit-gate.mjs` is removed; FU-0196).

## [0.0.7] - 2026-11-20

### Added

- `baseConfig({ footerLinks })`: links the footer shows beside the copy notice (the sites use it for the treasury), rendered by
  `MeddlewareLayout` from `themeConfig.footerLinks`.

- CI: `HOME=/root` is set on the browser-test command only, not the whole job, so the runner no longer warns that it cannot read
  `/root/.docker/config.json`.

## [0.0.6] - 2026-11-19

### Changed

- **The colour mode is never stored.** VitePress's switch (VueUse `useDark`) wrote `vitepress-theme-appearance` to `localStorage` on
  every first visit, before the visitor did anything. `baseConfig` now hands VitePress the same first-visit mode with `storageKey:
  null` (`unstoredAppearance`), so the switch works for the visit and across the site's navigation and nothing is written; the theme
  removes the key earlier versions left behind (PECR Sch. A1).

## [0.0.5] - 2026-11-08

### Added

- The company mark: the navigation bar shows `BrandMark` before the site title, and the favicon set (`favicon.svg`, `.ico`, `apple-touch-icon.png`, `icon-192/512.png`) plus a web manifest come from `@meddleware/ui/brand/*` (served in development, copied into the output at build end, linked from every page). A site keeps no `public/favicon.svg`.

### Changed

- The theme imports `vitepress/theme-without-fonts`: VitePress's sixteen preloaded Inter font files, which the theme never used, are no longer shipped. No web font is shipped or requested.

## [0.0.4] - 2026-11-07

### Fixed

- A sidebar taller than the viewport no longer lets Shift+Tab put the focused item behind the sticky navigation curtain (`scroll-padding-block` on `.VPSidebar`, WCAG 2.4.11).

## [0.0.3] - 2026-11-07

### Added

- **Site scripts as bins**, extracted from the copies in docs-site and dev-site so both can delete theirs: `mw-gen-llms-full`,
  `mw-check-dist-no-audit` (and `findAuditPages`, exported as `@meddleware/vitepress-theme/check-dist-no-audit`), `mw-gen-onchain` and
  `mw-check-onchain-ids`. They run from the consuming site's root. The only per-site differences of the last two are now configuration in
  the site's `package.json` (`"meddleware": { "site": …, "onchainIds": … }`; see the README, "Site scripts"), and the generated tree
  `mw-check-onchain-ids` skips is derived from `site.outBase`. Behaviour and failure modes are those of the originals (a missing client,
  deployment, configuration or `dist/` fails; a missing on-chain package still only writes a placeholder), checked byte for byte against
  the old scripts on both sites' real pages.
- `typescript` as an optional peer dependency (`mw-check-onchain-ids` transpiles the clients' TypeScript `deployments`; the site's copy is used, else this package's).
- Tests for the config reading, the unit tests of the check ported from both sites, and each bin run as a child process through a
  `node_modules/.bin` symlink.

## [0.0.2] - 2026-11-01

### Changed

- The fixture's accessibility gate is the shared sweep (`defineA11ySuite`): besides axe at AA and AAA in every colour mode × season it now
  checks reflow at 320 px, 200% text, forced colours, reduced motion and the keyboard (focus visible and not hidden behind the fixed navigation bar).
- `SECURITY.md` is part of the published files.
- **The footer no longer lies under the sidebar.** VitePress's own footer hides on a page with a sidebar; ours stays (it holds the legal links), and the fixed full-height sidebar covered its left edge from 60rem, so the © link could not be seen when focused (WCAG 2.4.11). On such a page the footer now starts where the content does, with VitePress's own offsets. Three width tests in every browser hold it.
- VitePress 2.0.0-alpha.21 (peer and development pin; the landmark edits and the fixture sweep pass unchanged).

## [0.0.1] - 2026-10-31

### Added

- First release. The VitePress default theme mapped onto `@meddleware/design-tokens` (colour mode, seasons, WCAG AAA contrast), a layout
  with the Meddleware footer, the `baseConfig` site config, and landmark fixes for the default theme, extracted from the byte-identical
  copies in docs-site and dev-site.
