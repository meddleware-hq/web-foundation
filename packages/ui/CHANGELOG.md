# Changelog

All notable changes to `@meddleware/ui` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.52] - 2026-12-20

### Added

- `UiVersionBadge`: the app's version, the network and, for an app with an on-chain package, its generation, version and package id (copyable, with an optional explorer link). Display only; made for `AppToolShell`'s `footer-note` slot.

### Changed

- Published from the GitHub repository `meddleware-hq/web-foundation` (the seven foundation repositories became packages of one workspace): the registry's repository link and the release signature follow. No code change.

## [0.1.51] - 2026-12-19

### Changed

- Published from the GitHub organisation `meddleware-hq`: the repository moved, so the release signature, provenance and registry namespace follow. No code change.

## [0.1.50] - 2026-12-10

### Added

- `UiExportButton`: a labelled download for the portable export (ADR-0013 commitment 2, INTEROP_PRIMITIVES.md P2, FU-0186). Props `label` (say the content and the format), `filename`, `mime`, `build` (called on the press, so nothing is built before an action; a throw says so and saves nothing), `format` (`json` or `csv`), `variant`, `disabled`. It saves a Blob through a temporary link, stores nothing, sends nothing, and announces the result in an always-mounted status region. Tests: nothing built before the press, the name and type, an unsafe name, a failing build, disabled, axe before and after.

### Changed

- Builds with Vite 8.4 (rolldown 1.4): the CSS delivery plugin finds each component's module by its source module (`facadeModuleId`), not by the file name `components/<Name>.js` (Vite 8.4 writes `components/<Name>3.vue.js`), and `scripts/check-dist.mjs` finds the module that imports a stylesheet by content and checks its source comment, so it passes on 8.3 and 8.4 alike. The `vite` range is `^8.4.0` again and the Dependabot ignore is gone (FU-0230). A consumer (treasury-ui) built against the new output has a byte-identical production stylesheet (32,882 bytes).

## [0.1.49] - 2026-12-05

### Fixed
- `@meddleware/design-tokens` ^0.1.16: 0.1.48 bundled `notice.json` with a Companies House link, and every site whose build refuses an
  external host failed on it (nothing used the link; 0.1.16 drops it).

## [0.1.48] - 2026-12-05

### Added
- `TradingDisclosure`: the trading disclosure a company's website must show, as an `<address>` of fine print ("Meddleware is a trading name
  of Meddleware Ltd, registered in England and Wales, company no. 17599393. Registered office: 66 Paul Street, London EC2A 4NA." and a
  contact address), from `@meddleware/design-tokens/notice.json`. Props `text` and `contact` for another operator.
- `AppToolShell` shows it in the footer after the copyright line; its new `disclosure` prop replaces the sentence or, with `false`, removes it.

### Changed
- `CopyrightLine` takes the marks' geometry, labels and documents and the named statements from `notice.json` (the source the Link in Bio
  renderer vendors too), and `organisationName` is optional (default: the trading name, "Meddleware").
- `@meddleware/design-tokens` ^0.1.15 (for `notice.json`).

## [0.1.47] - 2026-11-27

### Changed
- Documentation pass (line-level annotation): every component, composable, test, script, workflow and configuration file explains itself; every
  prop, emit and slot is documented (so the shipped `.d.ts` files carry the descriptions in editors); a Development section in the README and
  Commands, Gotchas and Related sections in CLAUDE.md; CONTRIBUTING.md. No behaviour change: the built JavaScript and CSS are identical apart from
  Vue's scoped-style hashes.
- The README's export table lists every export (it lacked `UiRoleGuide`, `CopyrightLine`, `UiToolIntro`, `StatusWidget`, the runtime
  configuration functions and the status composable's types) and no longer says `useColorMode` persists the choice: it stores nothing until the
  person ticks "Remember on this device" (D134). The publishing section names `npm-publish.yml` (it said `publish.yml`).
- `src/brand/mark.ts` (generated) now carries doc comments, written by `scripts/build-brand.mjs`.
- CI audits dependencies with the shared `mw-audit-gate` from `@meddleware/frontend-config` instead of a copy of the same file in this repository
  (`.github/audit-gate.mjs` is removed; FU-0196).

## [0.1.46] - 2026-11-20

- `UiRoleGuide` reflows at 200% text on a phone: its grids may shrink below their content's minimum (`minmax(0, 1fr)`), found by the
  release's five-browser sweep before 0.1.46 was published.

### Added

- `UiRoleGuide` (and the `RoleGuideRole` type): "I'm here to…", a native radio group of paths, each with a numbered path of steps, what
  the reader needs and gets, and links onward. CSS shows the chosen panel (`:has(:checked)`), so it works without JavaScript when
  prerendered and shows every panel where `:has()` is unsupported; the choice is mirrored in the address (`#for-<id>`), never stored.
  In the gallery and its five-browser sweep.

## [0.1.45] - 2026-11-19

### Changed

- **Colour mode is stored only when asked (PECR Sch. A1 para 6).** `useColorMode` gains `remember` / `setRemember`: a choice
  applies for the visit and is written to `localStorage` only while the person ticks **Remember on this device**; unticking removes
  it. `ColorModeControl` shows that box when `v-model:remember` is bound (unbound: no storage at all); `AppToolShell` binds it. A
  value stored earlier still loads, with the box ticked. Apps that bind `ColorModeControl` themselves should bind `remember` too.

## [0.1.44] - 2026-11-18

### Fixed

- `UiFieldHint`: the help text is drawn in the browser's top layer (a `<small popover>`), beside its button, instead of inside the table or form around it. It no longer inherits a table heading's nowrap, uppercase and letter spacing, so its background contains the text; it no longer widens an empty table or adds a horizontal scrollbar; it is drawn above an open dialog; and it moves to the side of the button where it fits on screen (below, above, right, left), or, when none fits, below, so that the page scrolls to hold it. A press on the button (a tap on a touch screen) opens it and pins it, and pressing again closes it. The text takes phrasing content only. A new internal `placeTip` does the placement.
- `AppHeader`: a sticky `transparent` header is frosted from the first pixel instead of after 8 px of scroll, which showed as a jolt. **Breaking:** the `solidifyOnScroll` prop and its scroll listener are removed; the landing page was its only user.

## [0.1.43] - 2026-11-12

AppToolShell: contained (false for a full-width page) and a footer-note slot.

## [0.1.42] - 2026-11-12

### Changed

- Takes `@meddleware/web-utils` ^0.0.4 (so an app installs one copy).

## [0.1.41] - 2026-11-08

### Added

- `BrandMark` and the brand files: the company mark is the Kopimi "K" (public domain, vendored unchanged from Wikimedia Commons with its source, licence and hash recorded; `src/brand/README.md`). `BrandMark` draws it in `currentColor`; the favicon set (`favicon.svg` following the colour mode, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) is published as `@meddleware/ui/brand/*`. `npm run build:brand` derives the files; `npm test` checks they are current.
- `AppToolShell`: `docsUrl` / `devUrl` accept `false` to leave a footer link out, `pageHeading` false for a page with its own `h1`, and the header shows the mark beside the title.

## [0.1.40] - 2026-11-07

### Added

- `AppToolShell`: the frame the standalone tool apps shared (page shell, dark header with the tool's name and actions, hidden page heading, footer with docs/developer links and the copyright line).
- `UiDataTable` warns in development when a header cell has no `scope`.

## [0.1.39] - 2026-11-06

### Changed

- Dev tools of the Dependabot groups merged on 2026-11-06 (`vitest` 5.1, `html-validate` 11.18, `eslint` 10.14, `postcss`, `vue-tsc` 3.3.14); no change to what is published except the next line.
- `AppTabNav`'s list items use `role="none"` (the same semantics as `role="presentation"`; html-validate 11.18 asks for it).

## [0.1.38] - 2026-11-01

### Fixed

- **Text fields, textareas and selects draw their edge in `--control-border`** (3:1 on every canvas in every theme × season, WCAG 1.4.11) instead of `--border`, a divider colour at 1.3–1.4:1. Requires `@meddleware/design-tokens` ^0.1.13. A test fails if a field goes back to the divider colour.
- The status widget's tests answer with a real `Response`, so the bounded read path in `@meddleware/web-utils` ^0.0.2 (size cap by default) is the one under test.

- **`UiBadge` wraps** (`max-inline-size: 100%`, `overflow-wrap: anywhere`) instead of pushing the page sideways at a large text size.
- **`UiDialog` is keyboard-reachable when it holds no control** (a progress report that overflows at a large text size): it takes `tabindex="0"` only then.
- `UiFormField`, `UiCodeBlock`, `UiFileField`, `UiPager` and `UiStatusBar` reflow in a flex or grid parent (min size, wrapping, capped width).
- **`useStickyOffset(element, property)`** publishes a sticky element's real height on `<html>`; a sticky `AppHeader` publishes `--mw-header-offset` with it and the reset's scroll padding uses it (plus `--mw-sticky-extra` for a second sticky layer): a header that wraps to three rows on a phone no longer covers a focused field (WCAG 2.4.11). It measures with the observer's own size, never layout, and writes on the next frame.
- **`UiFieldHint` is dismissible with Escape** while hovered or focused, without moving either (WCAG 1.4.13); the listeners are attached from script.
- `reset.css` leaves `scroll-padding-block-end` for the sticky status bar, as it does at the start for the header (WCAG 2.4.11).

### Changed

- The real-browser gate is the shared sweep (`defineA11ySuite`: AA and AAA, 320 px reflow, 200% text, forced colours, reduced motion, keyboard) over the gallery's `all`, `panels` and `dialog` views.
- The drawer test asserts that focus returns to the menu button after Escape and after choosing an item (all five browser projects).

## [0.1.37] - 2026-11-01

- Header, footer, legend and mode control hold at large text sizes

## [0.1.36] - 2026-10-31

- Per-component CSS layers, new field and status components, AAA contrast

## [0.1.35] - 2026-10-30

- Point links at the machine zone (ADR-0005); current design-tokens and eslint-config. No component change.

## [0.1.34] - 2026-10-24

### Added

- Runtime endpoint configuration (ADR-0005): `loadRuntimeConfig` reads a same-origin `/runtime-config.json` and `withRuntimeEnv` applies its overrides on top of the build-time env. Only machine-zone endpoints can be overridden (`VITE_INDEXER_URL`, `VITE_WALRUS_RELAY_TESTNET`, `VITE_WALRUS_RELAY_MAINNET`), each an https URL (local http in development) without credentials, query or fragment; a missing, non-JSON (SPA fallback), oversize or invalid file leaves the build-time values in force.

## [0.1.33] - 2026-10-24

### Changed

- Documentation and comments use the renamed package and service names (workspace naming convention, `docs/architecture/ADR-0003-naming.md`). No code change. Sidebar documentation examples say Token Issuance.

## [0.1.32] - 2026-10-19

Pre-v0.2: breaking changes are patch releases.

### Fixed

- **`AppFooter`: the developer-documentation link no longer overrides its visible text.** It had
  `aria-label="Developer documentation"` over the visible "Developer docs", so the accessible name did not
  contain the visible label (WCAG 2.5.3 *Label in Name*; reported by axe-core 4.14's
  `label-content-name-mismatch`). The label added nothing — the visible text names the link and the
  surrounding `<nav>` is labelled "Documentation" — so it is removed.

### Changed

- `CopyrightLine` binds its link through `safePath` / `safeHref` in the template (the value was already
  sanitised in script), so the `@meddleware/eslint-config` boundary rule can accept it. No behaviour change.
- The repository now applies `suiBoundary()` from `@meddleware/eslint-config` ^0.0.3 (lint only).

## [0.1.31] - 2026-10-08

### Security

- `safeHref` refuses credentials in the authority (`https://suivision.xyz@evil.example/`), control
  characters, spaces and backslashes, and returns the normalised `URL.href`. New `safePath` validates
  root-relative paths; `CopyrightLine` uses it, closing the `/<TAB>/evil.example` bypass (the URL parser
  deletes the tab, leaving `//evil.example`).

### Fixed

- **Accessibility, measured in a real browser.** A Playwright + axe gate over a component gallery, across
  every theme × season, found and fixed: header/sidebar/footer slot links drawing the page accent on a panel
  of the other theme; sidebar-group labels, pending status-bar items and footer links dimmed with opacity
  below 4.5:1; badge tints that took their text below 4.5:1; the pending badge using the bright
  `--warning` as text (now `--warning-text`).
- Links are underlined by default (colour alone was the only cue); the step badge uses
  `--accent-contrast` instead of `#fff`.
- `useColorMode`'s watcher no longer stops when the component that called it first unmounts.
- `StatusWidget` starts in "Checking status…" instead of claiming "All systems operational", raises
  `pollInterval` to at least 15 s and does not poll while the tab is hidden.
- Address truncation defaults to `[12, 10]` (10 hex characters each side, against address-poisoning
  look-alikes); a value that fits is shown whole; a zero count no longer prints the full value after the
  ellipsis. New `truncateMiddle`. Pass `:truncate="false"` where a user chooses where funds go.
- No hard-coded colour fallbacks (`var(--accent, #6366f1)`, `#fff`); stylelint `color-no-hex` enforces it.

### Changed

- The 11.6 MB kopimi PDF and the legal HTML are no longer in the package (tarball 11.8 MB → 112 kB);
  they live in `legal/` for apps to copy, with the PDF's checksum and the note that its source is
  unrecorded. Emitted assets other than the stylesheet keep hashed names instead of overwriting `base.css`.
- Requires `@meddleware/design-tokens` ^0.1.9 (per-theme seasons, `--warning-text`).
- CI runs lint, a package-contents check and the real-browser gate; the release workflow runs the same
  workflow on the tagged commit (it skipped lint) and no step uses `--if-present` any more.
- All 33 components are mounted in the jsdom axe tests (11 were not); documentation drift corrected.

## [0.1.30] - 2026-10-03

### Fixed

- Requires `@meddleware/design-tokens` ^0.1.8, which defines the `--mw-panel-*` status tokens the
  panel status colours (0.1.29) use.

## [0.1.29] - 2026-10-03

### Fixed

- `suiExplorerUrl` encodes the id, so a chain-supplied value is always one path segment.
- `CopyrightLine` `symbolHref` accepts only a root-relative path or a URL `safeHref` allows; anything
  else falls back to the default link.
- `CopyableAddress` no longer rejects (or shows "Copied") when the clipboard refuses the write.
- `useColorMode` restores only `light`, `dark` or `system` from storage.
- `StatusWidget` requests time out after 10 s, so a hung request cannot stall polling.
- `AppTabNav` sets `aria-controls` only for tabs whose panel is rendered; status colours stay legible
  in light and dark panels.

### Changed

- `repository` declared for npm provenance; CI gates `npm audit` through an expiring allowlist.

## [0.1.28] - 2026-09-27

Semantic-HTML refactor. Contains **breaking** component-contract changes (see Changed), released as
a patch under the pre-0.2 versioning rule.

### Added

- `UiDialog` — modal on the native `<dialog>` (`<article>` › `<header>` · body · `<footer>`),
  `v-model:open`, `dismissible` via native `closedby` (+ backdrop fallback), `close(returnValue)`.
- `UiTabPanel` + `tabIds()` — tab panels linked to `AppTabNav` tabs.
- `UiToolIntro` — shared one-line tool description.
- `.mw-visually-hidden` utility; `menu` list reset; fieldset `min-inline-size` / legend resets.
- `UiStatusBar` props `network`, `healthy`, `epoch`, `lastRefresh` (standard items built in).
- `UiPanel` `level` prop; `UiActivityItem` `datetime` prop; `AppTabNav` `size` prop.
- html-validate (`lint:html`) and axe + behaviour tests for the components.

### Changed (breaking)

- `AppHeader` / `AppFooter` / `AppSidebar`: slot wrapper elements removed — slot content renders
  directly and styles itself. AppHeader's brand is its first child; AppFooter's docs links are a
  `<nav aria-label="Documentation">`; AppSidebar no longer styles `head`/`body`/`foot`.
- `AppTabNav`: now the WAI-ARIA tabs pattern (`role="tablist"`/`tab`, arrow keys, roving
  tabindex) and requires `idPrefix`; wrap content in `UiTabPanel`.
- `UiToolbar`: `<menu>` driven by an `actions` prop (emits `action`); no default slot.
- `UiStatusBar`: `<ul>` list (was `<footer>`); separators are CSS.
- `UiPanel`: `<section>` + heading; `head` slot replaced by `title` slot.
- `UiFormField`: `<p>` root; `label-suffix` moved outside the `<label>`; hint/error are `<small>`.
- `UiSelect`: single `<select>` root (no wrapper); chevron drawn in CSS.
- `UiStatGrid` / `UiStatRow`: `<dl>` / `<dt>` + `<dd>`.
- `ColorModeControl`, `UiSegmentedControl`, `SidebarGroup`: `<fieldset>` + `<legend>` groups.
- `UiCard`: body wrapper removed. `UiActivityItem`: `<small>`/`<time>` meta, CSS dot.
  `StatusWidget`: CSS dot. `SidebarItem`: label span removed. `UiStepper`: click bound only on
  the back button; `aria-current="step"` on the `<li>`.
- `SidebarItem` hover is full-width with square corners.

## [0.1.12] - 2026-09-17

### Added

- `AppFooter`: new optional `docsUrl` prop — when set, renders a "Documentation" external link in
  the footer end area. Pass `VITE_DOCS_URL` from the consuming app to make the URL configurable per
  deployment.

## [0.1.10] - 2026-09-11

### Added

- `ExplorerLink` component — a chain-agnostic external block-explorer link (`href` + truncated
  label/slot). Nest it inside `CopyableAddress` to make a value both linkable and copyable.
- `suiExplorerUrl(kind, id, network?)` + `SuiNetwork` / `SuiExplorerKind` types — the single source
  of truth for Sui explorer links (SuiVision; `explorer.sui.io` was retired).

### Changed

- **`CopyableAddress`**: copy is now triggered by a dedicated **copy icon**, not by clicking the
  value text. The default slot renders the value (falling back to the truncated `address`), so a
  link can occupy it while the icon still copies the full value. (Behavioural change; call sites
  updated.)

## [0.1.5] - 2026-09-05

### Added

- `StatusWidget` component — polling status badge that links to the platform status page.
  Accepts `apiUrl`, `href`, and `pollInterval` props with sensible defaults pointing at
  `https://status.meddleware.co.uk`. Colours use design-token CSS vars (`--mw-ok-500`,
  `--mw-gold-500`, `--mw-danger-500`) rather than hardcoded hex values.
- `StatusLevel`, `StatusComponent`, `StatusGroup`, `StatusSnapshot` — TypeScript types
  that mirror the `GET /api/status` response contract from `platform-probe`.
- `isStatusLevel(s)` — type guard for validating a raw value against the `StatusLevel` union.
- `parseSnapshot(raw)` — runtime validator that returns a typed `StatusSnapshot` or `null`
  if the response shape is invalid, so callers treat a malformed response the same as a
  network error rather than silently misreading it.

## [0.1.4] - 2026-09-02

### Added

- `UiButton`, `UiCard`, `UiSelect`, `UiNotice` primitive components.

## [0.1.3] - 2026-09-02

### Added

- `SidebarItem` component — navigation button for use inside `AppSidebar`. Accepts `label`, `icon`, `active`, and `disabled` props. Uses `--mw-radius` and `--accent` design tokens.

## [0.1.1] - 2026-08-27

### Fixed

- `dist/index.d.ts` declaration file now included in the published package. Vite's `emptyOutDir` was wiping vue-tsc's declaration output; fixed by disabling `emptyOutDir` in `vite.config.ts` and adding an explicit `rm -rf dist` at the start of the build script.
- CSS output renamed from `ui.css` to `base.css` — `assetFileNames` condition in `vite.config.ts` never matched Vite's internal lib-mode asset name.

## [0.1.0] - 2026-08-24

### Added

- Initial release: Vue 3 component library built on `@meddleware/design-tokens`.
- Layout shell: `AppHeader`, `AppSidebar`, `AppFooter`.
- Primitives: `UiButton`, `UiCard`, `UiSelect`, `UiNotice`.
- `ColorModeControl` component and `useColorMode` composable.
- Vite library build (ESM) with `vue-tsc` declaration output to `dist/`.
