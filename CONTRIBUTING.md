# Contributing to the Meddleware frontend foundation

Thank you for looking. This repository holds seven packages of [Meddleware](https://meddleware.co.uk): open tools you can use, take everything when you leave,
and run yourself. This file says how to build it, test it and propose a change; each package's own `CONTRIBUTING.md` has the commands that are specific to it.

## Build and test

```bash
npm ci                               # at the root: one lockfile, all seven packages, linked to each other
node scripts/build-deps.mjs <name>   # build the sibling packages <name> imports, in dependency order (for example: ui)
npm run check:ranges                 # ranges for sibling packages admit the versions in the tree
npm run test:scripts                 # the tests of the helper scripts
npm run type-check -w @meddleware/<name> && npm test -w @meddleware/<name>
```

CI runs one workflow per package on every push and pull request that touches that package or one it builds on (`.github/workflows/ci-<name>.yml`), and
`repo-ci.yml` for the workflows, the lockfile, the audit and the workspace rules. A change is ready when the checks of every package it touches pass locally.

## Proposing a change

1. Open an issue first for anything larger than a fix, so the design can be agreed before the work.
2. Keep a change to one purpose. Write a short subject line in the imperative ("Fix the relay timeout"), and say why in the pull request.
3. Add or update tests with the behaviour they cover. A bug fix comes with a test that failed before it.
4. Add a line to the changelog of each package you change, under `Unreleased`.
5. If you change a package's version, run `npm run bump:ranges` so the siblings that name it move in the same commit; `npm run check:ranges` fails otherwise.
6. Security problems go to the address in [`SECURITY.md`](SECURITY.md), never to a public issue.

## House rules

- **Licence.** Everything here is [0BSD](LICENSE). By contributing you agree your contribution is released under it.
- **Versions.** Until the platform's mainnet launch, every release is a patch bump, breaking changes included; the changelog says what broke. A release is a tag named `<package>-v<version>`.
- **No secrets, no personal data** in code, tests, fixtures, comments or commit messages.
- **Privacy.** Nothing is stored in a visitor's browser before they act, and nothing is sent to a host the project does not document. No telemetry, analytics or tracking.
- **Open standards.** Where a standard exists and fits, use it.

## Documentation

Every file explains itself, line by line where the code is not self-evident:

- a header on every file saying what it is for;
- a doc comment on every declaration (TSDoc, `///` in Rust and Move, Go doc comments), private ones included;
- comments that say **why**, cite the decision, issue or standard behind a choice, and are updated with the code;
- no `TODO` or `FIXME` without an issue or follow-up reference on the same line;
- every command a document shows has been run, and every link resolves.
