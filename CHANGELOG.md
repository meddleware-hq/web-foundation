# Changelog

This file records changes to the repository as a whole (its workflows, scripts and layout). Each package keeps its own changelog in its folder.

## Unreleased

- `require-green-ci.yml` now fails the job for a tag on a commit that is not on the default branch, whatever `require` says: with `require: false` the callers'
  fallback ran the CI on the tag and released the unmerged commit when it passed (workspace FU-0361). `tests/require-green-ci.test.mjs` runs the step offline.
- The seven foundation packages (`design-tokens`, `web-utils`, `eslint-config`, `frontend-config`, `ui`, `vitepress-theme`, `wallet-adapter`) moved into this one
  repository as an npm workspace, each with its full history and its release tags renamed to `<package>-v<version>` (D191). They were separate repositories until
  now; the old repositories are archived once the first release from here is verified.
- One lockfile at the root replaces seven; `repo-ci.yml` runs the audit and the workspace rules once; every package has its own `ci-<package>.yml` limited to its own
  folder and the packages it builds on.
- `npm-publish.yml` publishes one package per tag, after `require-green-ci.yml` finds that package's CI green on the tagged commit instead of running it a second time.
- `scripts/check-workspace-ranges.mjs` fails when a package's range for a sibling excludes the sibling's version in the tree; `npm run bump:ranges` fixes it.
- `scripts/build-deps.mjs` builds the sibling packages a package imports, in dependency order, so each package is checked from a clean checkout.
- `browser-tests.yml` (the reusable five-browser job) moved here from `frontend-config`, with a new `prepare` input for workspaces.
- `@meddleware/ui` builds the design-tokens notice into `dist/design-tokens/` instead of `dist/node_modules/@meddleware/design-tokens/` (the workspace links the package
  instead of installing it); every import in `dist/` resolves and the tarball holds the same number of files.
- `npm-publish.yml`: the JSR job's condition is written out (`success()` and a jsr.json), so it runs only when the read proved the commit green and the package
  is on JSR; the comment says why this repository has no CI fallback job.
- CI: the two high domutils advisories of 2026-12-24 (GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr) are allow-listed until 2027-01-31: they reach only the stylelint HTML/Vue syntax through postcss-html, and the override the consumer repositories use is not applied by npm inside this workspace.

