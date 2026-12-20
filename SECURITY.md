# Security Policy

## Scope

This policy covers the seven packages in this repository (`packages/*`): `@meddleware/design-tokens`, `@meddleware/web-utils`, `@meddleware/eslint-config`,
`@meddleware/frontend-config`, `@meddleware/ui`, `@meddleware/vitepress-theme` and `@meddleware/wallet-adapter`, and the workflows in `.github/workflows/` that
test and publish them. Each package's own `SECURITY.md` states the invariants that package must keep (for example, that `@meddleware/ui` has no dynamic HTML sinks);
a report that shows one of them broken is in scope and treated as high severity.

It does not cover Vue, VitePress, the Mysten wallet standard or any other dependency (report to their own channels), or an application's own code.

## Supported versions

Only the latest published npm version of each package receives security fixes.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Report vulnerabilities by emailing **<security@meddleware.co.uk>**. Include:

- A description of the vulnerability and its impact
- Steps to reproduce or a proof-of-concept (if available)
- The package, its version or the commit SHA you tested against

You will receive an acknowledgement within **3 business days** and a resolution plan within **14 days** for confirmed issues. Critical issues (CVSS ≥ 9.0) are
prioritised for same-day acknowledgement.

## How releases are protected

Packages are published only from this repository's `npm-publish.yml`, through npm trusted publishing (OIDC) with provenance; there is no long-lived publish token. A
release needs the package's CI workflow to be green on the tagged commit, and the lockfile is audited at high and critical severity on every push.

## Disclosure

Once a fix is released, a security advisory will be published on the GitHub repository. Reporters may be credited by name unless they prefer to remain anonymous.
