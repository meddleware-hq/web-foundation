# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.8] - 2026-12-20

### Changed

- Published from the GitHub repository `meddleware-hq/web-foundation` (the seven foundation repositories became packages of one workspace): the registry's repository link and the release signature follow. No code change.

## [0.0.7] - 2026-12-19

### Changed

- The repository moved to the GitHub organisation `meddleware-hq`: `repository.url` and every link follow. The package name and its contents are unchanged.

## [0.0.6] - 2026-12-10

### Fixed

- Spelling (D117, FU-0064): The package `author`, `description` and README say `Meddleware` (they said `MeddleWare`).

## [0.0.5] - 2026-11-27

### Added
- `docsRules({ plugin, params?, files?, ignores? })`: the documentation rule of the workspace standard (a doc comment on every function, method, class, interface, type alias and enum, through `eslint-plugin-jsdoc`, which the caller passes in). Off until a consumer appends it.

### Changed
- Documentation pass (line-level annotation): the source, the tests, the workflows and the configuration files explain
  themselves; a Development section in the README; Commands and Related sections in CLAUDE.md, whose consumer list now
  matches the fleet (frontend-config and dao-ui); CONTRIBUTING.md and AGENTS.md. No rule changes.

## [0.0.4] - 2026-10-24

### Changed

- Documentation and comments use the renamed package and service names (workspace naming convention, `docs/architecture/ADR-0003-naming.md`). No code change. `@types/node` ~26.6.5 (development only).

## [0.0.3] - 2026-10-18

Pre-v0.2: breaking changes are patch releases.

### Changed

- **`safePath` is a trusted URL helper.** `@meddleware/ui` validates root-relative links with `safePath`
  (single-slash, same-site, no control characters); a template binding `:href="safePath(x)"`, or a ternary
  of `safePath` / `safeHref`, is now accepted like the other helpers. Trust is still by name (README).

## [0.0.2] - 2026-10-08

Pre-v0.2: breaking changes are patch releases.

### Fixed

- **`files` no longer crashes or silently loses the template rule.** The `.vue` globs are derived from
  `files` (`vueGlobs`), so a TS-only `files` emits no template config, and a non-`src` root keeps the
  rule where the components are. Plain `.js`/`.mjs`/`.cjs` files get the core import rule, so the
  TypeScript plugin need not be registered for them.
- **The boundary no longer erases the consumer's own restrictions without a way to keep them:**
  `extraSyntax`, `extraTemplateSyntax` and `extraImportPaths` are merged into the emitted options (ESLint still
  replaces rule options across config objects, which the README now states first).
- **Script boundary variants:** any reference to a Sui command (not only a call: `.bind`, destructuring,
  `tx['moveCall']`), `Transaction.from` and the other statics, computed access to the read methods,
  dynamic `import()` from a template literal or concatenation, `require()`, the reads that were missing
  (`listCoins`, `listDynamicFields`, `getDynamicField`, `getTransaction`, `simulateTransaction`,
  `executeTransaction`), `.js/.cjs/.mjs/.cts/.jsx` files, and every `@mysten/sui/*` subpath except `utils`
  and `bcs` (so `graphql`, `faucet`, `cryptography` …).
- **Template sinks:** `xlink:href`, `ping`, `imagesrcset`, bound `srcdoc` and `<meta content>`, argument-less
  `v-bind` and dynamic argument names, upper-case native tags, `url(...)` in a bound `style`, and `v-html`.
  A ternary whose branches are both safe is accepted; a helper name with a regular-expression character is
  escaped instead of silently never matching.
- **`src/wallet.ts` is no longer exempt from everything:** it may import the client but still may not build
  transactions or read objects (`walletFiles`).

### Changed

- `restrictedImportPaths` is replaced by `restrictedImportOptions` (paths and patterns);
  `walletRestrictions`, `splitGlobs`, `vueGlobs`, `REFUSED_ATTRIBUTES` and `ALLOWED_SUI_SUBPATHS` are new.
- Balance and epoch reads are documented as allowed (the previous behaviour; ADR-0001 note).
- CI runs a build and a package-contents check, and the tag workflow runs the same workflow as CI (no
  `--if-present`).
- `SECURITY.md` added; `sideEffects: false` declared.

## [0.0.1] - 2026-10-02

First release (B8).

### Added

- `suiBoundary(options)` — the chain-access boundary for app `src/`: restricted `@mysten/sui`
  imports (type-only allowed, JSON-RPC refused), transaction-building and chain-read calls, dynamic
  imports; plus the native-element URL-binding rule.
- Building blocks: `restrictedImportPaths`, `scriptRestrictions`, `templateUrlRestrictions`,
  `URL_HELPERS`, `URL_ATTRIBUTES`.
