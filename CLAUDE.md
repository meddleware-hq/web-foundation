# CLAUDE.md — the Meddleware frontend foundation

One npm workspace, seven independently versioned packages (D191): `design-tokens`, `web-utils`, `eslint-config`, `frontend-config`, `ui`, `vitepress-theme`, `wallet-adapter`.
Each package keeps its own `CLAUDE.md` with what is specific to it; read the root [`README.md`](README.md) for the layout and the commands, then the package's file.
This file holds only what is true of the repository as a whole.

## Dependency order

```text
design-tokens   web-utils   eslint-config            (no workspace dependencies)
                            frontend-config          <- eslint-config
ui                                                   <- design-tokens, web-utils, eslint-config, frontend-config
vitepress-theme                                      <- design-tokens, ui, frontend-config, eslint-config
wallet-adapter                                       <- web-utils, design-tokens, ui, frontend-config, eslint-config
```

`npm ci` links the workspace packages but does not build them. A package that imports `dist/` of a sibling (`web-utils`, `eslint-config`, `frontend-config`, `ui`)
is checked after `node scripts/build-deps.mjs <name>`; every CI workflow does this, so a package is always tested against its siblings of the same commit.

## Rules that are specific to the merge

- **One lockfile, at the root.** There is no `package-lock.json` in a package. Regenerate it with `npx -y npm@12 install --package-lock-only --ignore-scripts --prefer-online`.
- **A package's range for a sibling must admit the sibling's version in the tree** (`npm run check:ranges`; `repo-ci.yml` runs it). `^0.0.9` admits exactly 0.0.9, so
  when a version changes, `npm run bump:ranges` moves every range that names it, in the same commit. This replaces the stale-pin watch the separate repositories needed.
- **One tag per package: `<package>-v<version>`** (`ui-v0.1.52`). The root `npm-publish.yml` takes the package from the tag. Release in dependency order and wait for each publish.
- **A tag publishes only what CI already judged.** `require-green-ci.yml` looks for a successful run of `ci-<package>.yml` on the tagged commit and refuses a commit that is not on
  `main`. When a commit has no such run (a path filter skipped it), run the workflow by hand on the tag; do not edit the gate.
- **CI path filters** list a package and every package it builds on, so a change to `web-utils` runs the checks of `ui` too. A new dependency edge between packages means a new line
  in the dependent's `ci-<name>.yml` paths and a line in the table above.
- **Trusted publishing is bound to this repository and to the file name `npm-publish.yml`.** Renaming the workflow or moving the repository means re-pointing every package's
  trusted publisher (`python3 scripts/npm-trust-publishers.py --apply` in the workspace repository; it needs the maintainer's security key).
- **`browser-tests.yml` is a reusable workflow other repositories call by commit SHA.** A change to it reaches every frontend repository only when they move their pin; keep its inputs
  backward compatible.
- Versions: until the platform's mainnet launch every release is a patch bump, breaking changes included (PUBLISHING.md in the workspace repository, ADR-0018).

## Documentation and conventions

The workspace documentation standard applies (a header on every file, a comment on every declaration, comments say why, a TODO needs a follow-up id). Semantic HTML first. Licence 0BSD.
Backend code is never written here (this is frontend and tooling). Never commit secrets; nothing is stored in a visitor's browser before they act; no telemetry.
