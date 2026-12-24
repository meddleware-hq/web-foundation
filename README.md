# Meddleware frontend foundation

The packages every Meddleware web interface is built from, in one repository: design tokens, shared web utilities, the shared ESLint and frontend
tooling, the Vue component library, the VitePress theme and the Sui wallet adapter. They are seven independently versioned npm packages in one npm
workspace, so a change that crosses packages (a token renamed, a component that needs a new helper) is one reviewed commit and one tested tree, not
seven pull requests in seven repositories that have to land in the right order. Part of [Meddleware](https://meddleware.co.uk): open tools you can
use, take everything when you leave, and run yourself.

| Package (folder) | npm | What it is |
| --- | --- | --- |
| [`design-tokens`](packages/design-tokens) | `@meddleware/design-tokens` (also JSR) | The framework-agnostic design tokens (colours, themes, seasons) as CSS custom properties, JSON and TypeScript. |
| [`web-utils`](packages/web-utils) | `@meddleware/web-utils` (JSR planned) | Framework-free helpers: exact amount and date formatting, bounded fetching, stale-result guards, safe links and storage, status parsing. |
| [`eslint-config`](packages/eslint-config) | `@meddleware/eslint-config` | The shared ESLint flat-config fragments: the Sui chain-access boundary and the URL-binding rules. |
| [`frontend-config`](packages/frontend-config) | `@meddleware/frontend-config` | The shared frontend tooling every Meddleware app takes: browser support, ESLint, Stylelint, html-validate, PostCSS, Playwright, axe, screenshots, Lighthouse, the Vite target, and the `mw-*` bins. |
| [`ui`](packages/ui) | `@meddleware/ui` | The Vue 3 component library: layout shell, colour mode, primitives. |
| [`vitepress-theme`](packages/vitepress-theme) | `@meddleware/vitepress-theme` | The VitePress theme and shared site config, with the bins the documentation sites run. |
| [`wallet-adapter`](packages/wallet-adapter) | `@meddleware/wallet-adapter` | The shared Sui wallet adapter for Vue 3 apps: a wallet-standard composable (connect, sign, execute) and its connect components. |

Each folder keeps its own README, CHANGELOG, `CLAUDE.md` and licence. This file and [`CLAUDE.md`](CLAUDE.md) cover what is true of the repository as a whole.

## Work in it

```bash
npm ci                              # once, at the root: one lockfile installs all seven packages and links them to each other
node scripts/build-deps.mjs ui      # build the sibling packages `ui` imports (their dist/), in dependency order
npm run type-check -w @meddleware/ui
npm test -w @meddleware/ui

npm run build                       # every package that has a build, in dependency order
npm run check:ranges                # a package's range for a sibling must admit the sibling's version in the tree
npm run bump:ranges                 # move those ranges after a version change
npm run test:scripts                # the tests of the helper scripts and of the shared green-CI read
```

A package's own commands (type-check, lint, test, build, e2e) are in its `package.json` and its `CLAUDE.md`; run them from its folder or with `-w`.

## Releases

Every package is released on its own tag, `<package>-v<version>`, for example `ui-v0.1.52` (one repository cannot hold one `v0.1.52` per package). The root
[`npm-publish.yml`](.github/workflows/npm-publish.yml) reads the package from the tag, refuses a tag that disagrees with the package's `package.json`,
requires that package's CI workflow to be green on the tagged commit ([`require-green-ci.yml`](.github/workflows/require-green-ci.yml)) and publishes it to npm
with provenance through trusted publishing (and to JSR when the package has a `jsr.json`). Release order follows the dependencies: tokens and utilities first, then
the tooling, then `ui`, then the theme and the adapter; when a version changes, `npm run bump:ranges` moves the siblings' ranges in the same commit.

Until the platform's mainnet launch every release is a patch bump, breaking changes included; the changelog says what broke.

## Layout

```text
packages/<name>/                one package: its own README, CHANGELOG, CLAUDE.md, SECURITY.md, tests
.github/workflows/ci-<name>.yml     the checks of one package, run when it or a package it builds on changes
.github/workflows/repo-ci.yml       workflow lint, the lockfile, the dependency audit and the workspace rules
.github/workflows/browser-tests.yml reusable: the five-browser job, called by this repository and by every frontend repository
.github/workflows/require-green-ci.yml  reusable: a release reads the CI result for its commit instead of running it again
.github/workflows/npm-publish.yml   the one release workflow
scripts/                        the workspace's own tools (range check, range bump, dependency build order)
tests/                          the tests of those tools and of the green-CI read's shell step
```

## Licence and security

[0BSD](LICENSE). Security problems go to the address in [`SECURITY.md`](SECURITY.md), never to a public issue. How to propose a change: [`CONTRIBUTING.md`](CONTRIBUTING.md).
