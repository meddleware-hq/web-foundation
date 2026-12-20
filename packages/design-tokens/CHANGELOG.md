# Changelog

All notable changes to `@meddleware/design-tokens` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.19] - 2026-12-20

### Changed

- Published from the GitHub repository `meddleware-hq/web-foundation` (the seven foundation repositories became packages of one workspace): the registry's repository link and the release signature follow. No code change.

## [0.1.18] - 2026-12-20

### Changed

- The repository now lives in the `meddleware-hq` GitHub organisation: the package's repository link, the workflow references and the JSR repository link name the new owner. No change to the tokens or the exports.
- Dependency updates (CI actions and development dependencies).

## [0.1.17] - 2026-12-10

### Added

- `system.css` (`@meddleware/design-tokens/system.css`): the dark theme repeated for `[data-theme="system"]` inside a `prefers-color-scheme: dark` query, so a page can follow the visitor's own colour mode with no script. Generated from `tokens.css` and `seasons.css` by `scripts/build-system.mjs` (`npm run build:system`); `npm run check` fails when the committed file drifts, so the system mode keeps the dark theme's measured contrast. Import it after `tokens.css` and `seasons.css`. The generator moved here from the Link in Bio page renderer (FU-0111).
- `--mw-font-serif` and `--mw-font-rounded`: two more system font stacks (nothing is downloaded), for pages that let a visitor pick a face.

### Changed

- The CI dependency gate copy in `.github/audit-gate.mjs` is now byte-identical to `@meddleware/frontend-config`'s `mw-audit-gate`, which the workspace checks (FU-0196).

## [0.1.16] - 2026-12-05

### Removed
- `notice.json` `entity.registerUrl`: the sites bundle the file into their pages, and their builds refuse any external host, so the Companies
  House link failed them (nothing read it). A test now holds the file to no web address at all.

## [0.1.15] - 2026-12-05

### Added
- `notice.json` (export `./notice.json`, and `notice` from the `.` entry; on JSR too): the footer notice's one source. The rights marks'
  geometry, labels and documents, the named statements, the operating company's identity (Meddleware Ltd, trading as Meddleware,
  company no. 17599393, registered in England and Wales, its registered office) with the trading-disclosure sentence, and the contact
  addresses. `tests/notice.test.mjs` checks its shape.

## [0.1.14] - 2026-11-27

### Changed
- Documentation pass (line-level annotation): every script, test, workflow and configuration file explains itself; a Development section
  in the README and Commands and Related sections in CLAUDE.md; a CONTRIBUTING.md.
- The CI step that runs the contrast gate is named for what it checks (WCAG 2.2 AAA, 7:1 for text); it said "AA".
- `stylelint.config.js` keeps only the three overrides the two stylesheets need; the Vue, vendor-prefix and class-pattern overrides copied from
  `@meddleware/ui` applied to nothing here. `npm run lint:css` lints `src/**/*.css` (there are no `.vue` files).
- A test helper named `runSync_graphic` is renamed `runContrastWithPaleBlue600`: it runs the contrast gate, not the sync check.

## [0.1.13] - 2026-11-01

### Added

- `--control-border` (and the ramp stop `--mw-neutral-400`): the boundary of a form field, 3:1 against `--bg`, `--surface` and `--lift` in
  every theme × season (WCAG 1.4.11). `--border` is 1.3–1.4:1, which is right for a divider and too faint for the only mark of a text field.
- The contrast gate fails on a semantic role that no pairing measures (and on a stale exemption), so a new role cannot ship unchecked.

## [0.1.12] - 2026-10-31

- AAA contrast gate, palette retuned to 7:1, and new tokens (type, weight, space, radius, duration, z-index, shadow, backdrop, content width).

## [0.1.11] - 2026-10-30

- Node 26 baseline for CI and build images, dependency and advisory patches (postcss), workspace naming (ADR-0003). No change to the tokens.

## [0.1.10] - 2026-10-10

### Fixed

- **The JSR `.` entry imports at runtime.** `src/index.ts` imported `tokens.json` without an import
  attribute, so `deno check` passed but `deno run` (and Node, which also requires it) failed. It is now
  `import tokens from './tokens.json' with { type: 'json' }`. `npm test` imports the entry under Node and
  Deno, and CI installs Deno (`REQUIRE_DENO=1`) and runs `jsr publish --dry-run`.
- **Text roles meet AA on `--lift`** (the hover / raised surface). Ten light-theme pairings measured
  4.30–4.49:1; four ramp stops were darkened by 1–3% (invisible in use, all gates still pass):
  `--mw-terracotta-500` `#b84527` → `#b74427`, `--mw-moss-500` `#2b7a56` → `#2a7754`,
  `--mw-yellow-700` `#8a6500` → `#886400` (the `--warning-text` role), `--mw-orange-600` `#b0530c` →
  `#aa500c`. Token names and the `--lift` value are unchanged.
- Documentation drift: the `var(--mw-red-500)` example in `tokens.css` / `seasons.css`, the README
  migration note and stale `semantic.light.accent` value, "oxblood/indigo" wording in `index.ts` and
  `AGENTS.md`, `npx jsr publish` wording, and the stale header comment of `check-token-sync.mjs`.

### Added

- `check:contrast` also measures every text role on `--lift` and both panel palettes (`--mw-panel-dark-*`,
  `--mw-panel-light-*`): 370 pairings. `tests/check-contrast.test.mjs` feeds it known-bad values.
- `tokens.json` `semantic` now mirrors every colour role per theme (`lift`, the `-contrast` labels,
  `danger`, `warning`, `ok`, `info`, `highlight`, `warning-text`, `focus-ring`); `check:sync` fails when a
  role is missing (`tests/sync-mirror.test.mjs`). `index.ts` exports `secondary`, `status` (deprecated: its
  `ok` is the legacy ramp stop, not the `--ok` role) and `radius` by name.

### Changed

- The JSR package carries only `src/index.ts`, `src/tokens.json`, `README.md`, `LICENSE`, `CHANGELOG.md`
  and `jsr.json` (`publish.include`); scripts, tests and the audit are no longer uploaded.

## [0.1.9] - 2026-10-08

### Fixed

- **Seasonal palettes meet WCAG AA in both themes.** Each season now has a light block (darker stops,
  white labels) and a dark block (lighter stops, dark labels); before, one mid-tone value served both
  canvases and failed (autumn button labels 3.3:1, winter dark-mode links 2.6:1, the winter light focus ring
  2.2:1). The summer focus ring is slate, not red. New ramp stops: `--mw-copper-400`, `--mw-copper-600`,
  `--mw-yellow-700`.
- **`--warning-text`**: a text-safe warning role (`#8a6500` on light, 4.86:1; the dark `--warning` already
  reads as text). `--warning` stays the bright fill, 2.0:1 on the light canvas, and must not be used for
  `color:`. The 0.1.8 claim that the status roles met AA was true of every role except light `--warning`.
- The sync check ignores commented-out declarations (a stale value in a comment was read as live).

### Added

- `npm run check:contrast` measures every role pairing in every theme × season (4.5:1 text and labels, 3:1
  focus ring, focus never red) and `npm run check:css` asserts both CSS files contain custom properties
  only (the `--noise-overlay` data URI is pinned by SHA-256). Both run in CI and before every publish, with
  tests that feed the gates the payloads they exist to catch.
- The package contents are checked (`npm pack --dry-run`) in CI.

### Changed

- **`.dark` is `:root.dark`.** The class form now applies on the root element only (VitePress sets
  `html.dark`); before, any element with class `dark` flipped its subtree to the dark roles.
- Release: the tag workflow runs the CI workflow (lint and the checks above were missing there), and npm and
  JSR publish in separate jobs; the JSR CLI is a pinned devDependency instead of `npx jsr` at publish time.
- Documentation drift corrected (role table values, workflow names, palette naming, TSDoc examples).

## [0.1.2]–[0.1.7] - 2026-08-24 … 2026-10-02

### Changed

- Palette refinement (terracotta / moss / slate triad, warm neutrals), VitePress light/dark support,
  `--mw-tool-content-max`, stylelint and browserslist, theme-aware status roles and the split verify-gated
  publish workflow. (These releases were published without changelog entries; this summary is from the
  commit history.)

## [0.1.8] - 2026-10-03

### Added

- Panel status tokens (`--mw-panel-{light,dark}-{ok,info,danger}`) used by `@meddleware/ui` 0.1.29+;
  status roles are theme-aware and meet WCAG AA.

### Fixed

- JSR releases had stayed at 0.1.2: `jsr.json` now carries the package version and CI fails when the
  two differ (`check:versions`).

### Changed

- `repository` declared for npm provenance; CI actions pinned by SHA; `npm audit` gated through an
  expiring allowlist.

## [0.1.1] - 2026-08-27

### Fixed

- Corrected `license` field in `package.json` from `CC0-1.0` to `0BSD` to match the `LICENSE` file.

## [0.1.0] - 2026-08-24

### Added
- Initial release: Oxblood/Indigo design token set as CSS custom properties (`tokens.css`) and JSON (`tokens.json`).
- TypeScript re-export (`src/index.ts`) for typed token access.
