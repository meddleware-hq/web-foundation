# Security Audit — `vitepress-theme`

**Classification:** Internal security review (first-pass baseline; awaiting external review)
**Project:** repos/vitepress-theme (`@meddleware/vitepress-theme`) — the VitePress theme and shared site config for docs-site and dev-site: the default theme mapped onto the design tokens (colour mode, seasons, AAA contrast), a layout with the Meddleware footer, `baseConfig`, and exact-match landmark fixes applied to two default-theme components.
**Project type:** VitePress theme (Vue layout component + CSS + a Node-loaded config and a Vite plugin) — published as source plus one built `.d.ts`
**Template:** AUDIT_TEMPLATE.md (2026-11-01) + AUDIT_TEMPLATE_TS.md (2026-11-01) + AUDIT_TEMPLATE_VUE.md (2026-11-01, library rows; the hosting-header rows belong to the consuming sites) + AUDIT_TEMPLATE_SITE.md (2026-09-30, config rows: drafts exclusion, inline scripts) + AUDIT_TEMPLATE_A11Y.md (2026-11-01).
Added 2026-11-21 (Part B documentation pass): AUDIT_TEMPLATE_DOCS.md (2026-11-20); AUDIT_TEMPLATE_RFC.md (2026-11-19), partial: the config shapes, `llms-full.txt`, the web manifest and favicon set, and the HTML and CSS the theme produces; AUDIT_TEMPLATE_IOP.md (2026-11-19), partial: public API and versioning; AUDIT_TEMPLATE_PRIV.md (2026-11-20), partial: what the theme stores or requests in a visitor's browser (nothing; it removes an old storage key).
Added 2026-12-10: AUDIT_TEMPLATE_CONF.md (2026-11-26), full (the config options, the `"meddleware"` section, the bins' arguments and the one environment variable); the DOCS lens re-checked the same day (B.DOCS-1 to B.DOCS-3, F13, F14). The 2026-11-21 line was bold, which ended the Template line for the lens-date checker before it reached these citations; they are now plain text.
Not triggered: `AUDIT_TEMPLATE_SUI_CLIENT.md` (no chain code; the footer links nowhere on-chain), `AUDIT_TEMPLATE_IMG.md` (no image — the sites that use it build one), `AUDIT_TEMPLATE_WALRUS.md`.
**Deployment status:** *(Current, 2026-11-21: npm **`0.0.7` is `latest`** (tag `v0.0.7` → `ebefa03`, released 2026-11-20); one documentation commit since the tag, nothing under `src/`. Consumers (dependencies, `^0.0.7`): docs-site and dev-site. 21 files, 78 kB unpacked (`npm pack --dry-run`). Dependabot group #8 (nine updates) is open with every check green, the five browser jobs included. The two statements below are history.)* *(Earlier, 2026-11-05: `0.0.2` is released to npm with provenance (CI green, trusted publishing); consumers take it through their own 2026-11-05 releases. The text below is the earlier history, kept as written.)* npm `@meddleware/vitepress-theme` 0.0.1 (released 2026-10-31, tag `v0.0.1`, publish green, provenance on the registry — checked 2026-11-01); 0.0.2 released 2026-11-05 (F1, F2, VitePress alpha.21). Placeholder versions `0.0.0-rename.0` / `0.0.0-stage` exist (F6). Consumers (`^0.0.1`, exact on 0.0.x): docs-site, dev-site. Not an image, not deployed itself; its output is part of the docs. and dev. images.
**Review date:** 2026-11-01; Part B documentation pass 2026-11-21 (DOCS, RFC, IOP and PRIV lenses first applied); CONF lens first applied and DOCS re-checked 2026-12-10
**Reviewer:** Internal review
**Severity ceiling:** Low — build-time code in two sites' builds and static presentation in the browser; it handles no user data, makes no request and holds no key. The realistic harms are a theme regression that makes the documentation sites harder to use, or a compromised release running in two site builds.
**Status:** first-pass baseline 2026-11-01 (0.0.2 released 2026-11-05). 8 findings (2 Positive): 2 RESOLVED in source, 1 MITIGATED, 2 ADJUDICATED, 1 DEFERRED (maintainer-only).
Documentation pass 2026-11-21 (0.0.7 current): F9 (added later) and F10 are RESOLVED. Totals: F1 to F10, of which F5 and F7 are Positive: 8 dispositioned findings: 4 RESOLVED (F1, F2, F9, F10), 1 MITIGATED (F3), 2 ADJUDICATED (F4, F8), 1 DEFERRED (F6).
CONF lens and DOCS re-check 2026-12-10 (0.0.10 current, unreleased changes on `main`): F11 to F13 found and RESOLVED (unreleased), F14 RESOLVED 2026-12-11 (FU-0211), F15 ADJUDICATED. Totals: F1 to F15, of which F5 and F7 are Positive: 13 dispositioned findings: 7 RESOLVED (F1, F2, F9, F10, F11, F12, F13), 1 MITIGATED (F3), 3 ADJUDICATED (F4, F8, F15), 2 DEFERRED (F6, F14).

**Front matter (DOCS, RFC, IOP and PRIV lenses, added 2026-11-21):**

| Field | Value |
| --- | --- |
| Documentation status | ledger (workspace `docs/audit/DOCS_LEDGER.tsv`): 54 tracked files, 51 done (47 measured against the thresholds), 3 excluded (the lockfile, `LICENSE`, the generated `INTEROP.md`), 0 pending, 0 fu (2026-11-21 pass) |
| Required documents | README, CHANGELOG, SECURITY, CONTRIBUTING (added 2026-11-21), LICENSE (0BSD), CLAUDE.md, AGENTS.md (added 2026-11-21): all present |
| Doc lints | `check-docs.mjs` (workspace) is the only gate. The shared `eslint-plugin-jsdoc` fragment (`vueApp({ docs: true })`) is not on here (corrected 2026-12-10, F14, FU-0211); it would cover only the `.vue` and `.ts` files |
| Standards spoken | VitePress configuration and theme API — implements the theme and the shared config; HTML (landmarks: `<main>`, one `contentinfo`) — implements the edits; CSS custom properties and `color-mix()` — implements `theme.css`; WCAG 2.2 AA and AAA — implements, proven by the fixture sweeps; llms.txt convention (`llms-full.txt`) — implements; Web App Manifest (W3C) — implements the manifest; JSON (RFC 8259) for the `"meddleware"` section — consumes; SPDX `0BSD`, Sigstore / SLSA — as the other packages |
| Deviations | none |
| Drafts relied on | llms.txt (an informal convention, llmstxt.org, not a standard): used for an optional file; nothing depends on it |
| Data a person can take away | none: the package holds no data about anyone |
| Personal data | none |
| Browser storage | none written; the theme removes the old `vitepress-theme-appearance` key (STORAGE_LEDGER B12) |
| Requests to other hosts | none (no web font, no script, no analytics; the fixture's browser tests refuse every non-local request) |
| Configuration surface (CONF, added 2026-12-10) | no environment file and no secret store. Values come from: the options of `baseConfig` (`configUrl`, `title`, `description`, `nav`, `sidebar`, `appearance`, `head`, `footerLinks`, `extra`; `src/config.js`), the `"meddleware"` section of the consuming site's `package.json` (`src/site-config.js`, the one reader), the bins' arguments (`<site-url>`, `"<site title>"`, `[distDir]`) and one environment variable, `ONCHAIN_DOCS_ROOT` (`src/bin/gen-onchain.js`, with the `docsRootOverride` option over it). The design colours come from `@meddleware/design-tokens` `tokens.json`, never a copy. |
| Values that can carry a credential (CONF) | `meddleware.site.otherSite.origin` (joined into links in generated pages) and the `<site-url>` argument of `mw-gen-llms-full` (written into every `Source:` line of a published file). A user name, password, query or fragment is refused in both and the refusal never repeats the value (F11, F12). `footerLinks` and `head` are the site author's own public links. Nothing else is a URL; `ONCHAIN_DOCS_ROOT` is a directory path. |
| Echo check (CONF) | `tests/site-config.test.ts`, "refuses the origin … without repeating it" (seven bad forms, each with `hunter2` and the host in it; the message must contain neither) and `tests/gen-llms-full.test.ts`, "refuses the address … without repeating it, and writes nothing" (six forms) |

---

## Executive summary

The theme replaces two byte-identical copies in docs-site and dev-site. Its job is presentational: every colour is a design-token role (`theme.css` contains no literal colour — checked by grep and by stylelint `color-no-hex` / `declaration-strict-value`), the layout adds the footer, and `baseConfig` fixes the language, URLs, appearance, the browser-chrome colour, the high-contrast syntax themes (comments recoloured to the tokens' `muted` so code keeps AAA) and the build settings VitePress needs to render the design-system components.

Two parts need care and both are handled with loud failure rather than silence: the **landmark patches** rewrite two default-theme components while Vite compiles them (each edit throws naming the file unless its text occurs exactly once, and a test runs them against the installed VitePress), and the **exact VitePress pin** (an alpha) that makes the first one safe. VitePress 2.0.0-alpha.21 was tried on this pass — landmark tests, build and the full sweep pass unchanged — and is adopted in 0.0.2.

The review found the fixture's accessibility gate narrower than the apps' (axe only; no reflow, text-size, forced-colours, reduced-motion or keyboard checks), `SECURITY.md` missing from the tarball, and — once the shared keyboard walk was made reliable — the footer lying under VitePress's fixed sidebar on every page that has one (F9); all are fixed in 0.0.2. The 2026-12-10 CONF pass found that the two addresses the bins turn into published links (the other site's origin and the `llms-full.txt` address) accepted a user name, password or query and, for the origin, printed a refused value whole; both are now checked and never repeated (F11, F12). The theme itself passes the full shared sweep in the five CI browser projects with the CI font (105 tests per run before the change; 34 per browser project after it).

## Threat model / trust boundaries

| Actor / source | What it controls | Bounded by |
| --- | --- | --- |
| npm registry / publish authority | the theme and the Vite plugin that run in docs-site and dev-site builds | trusted publishing + provenance; tag-gated CI; consumers' lockfiles |
| VitePress (default theme components, exact pinned alpha) | the text the landmark edits match, the inline bootstrap scripts the sites' CSP hashes cover | exact pin; edits throw on a changed text; tests run them against the installed version |
| Consuming site authors | `baseConfig` options (`title`, `nav`, `sidebar`, `appearance`, `head`, `extra`), the page content | the site's own audit (SITE lens) |
| Design tokens and `@meddleware/ui` (peers) | colours, seasons, footer, reset | peer ranges; the token contrast gate (7:1); the ui audit |
| Readers | nothing beyond their browser | static output; hosting headers belong to the site images (VUE B.VUE-1) |

**Primary trust anchor:** the trusted publisher; secondarily the exact VitePress pin.

### Supply chain & input matrix (TS lens)

| Input | Producer | Validation | Failure mode |
| --- | --- | --- | --- |
| VitePress component source | `node_modules/vitepress/dist/client/theme-default` | `replaceOnce`: exactly one occurrence or throw | build fails naming the file |
| `baseConfig` options | the site's `config.ts` | typed (JSDoc); `srcExclude: ['audit/**']` is always set | type error at the site |
| `tokens.json` | `@meddleware/design-tokens` | JSON import with attributes; `semantic.light.bg` / `dark.bg` read | build fails if the shape changes |

## Severity scale

Critical / High / Medium / Low / Info / Positive — unchanged across the corpus.

## Scope

In scope on 2026-11-21 (Part B documentation pass): every tracked file, 54 in all (the sources and the four bins, the tests and their helper, the fixture site, the e2e specs, the configurations, the workflows and the documents). Environment and commands: `npm ci`; `npm run type-check`; `npm run lint`; `npm test` (10 files, 79 tests); `npm run build`; `npm run test:e2e` on Chromium (34 tests); `npx --no-install mw-audit-gate` (0 advisories); `npm pack --dry-run` (21 files, 77,927 bytes).

In scope: `src/` (`config.js`, `landmarks.js`, `index.ts`, `MeddlewareLayout.vue`, `theme.css`, `env.d.ts`), `docs/` (the fixture site), `e2e/`, `tests/`, `package.json` (peers, `files`, `exports`), `.github/`, `SECURITY.md`, `CLAUDE.md`, the tarball, the registry record.

Out of scope: the content and CSP of the sites that use it (docs-site, dev-site audits); VitePress; the token values (design-tokens audit).

Environment and commands (2026-11-01): `npm ci`; `npm ls --all`; audit gate (0); `vue-tsc --noEmit`; `npm run lint` (stylelint, eslint, html-validate); `vitest` (2 files, 12 tests); `npm run build`; `npm run test:e2e` with `E2E_BROWSERS=all` and a fontconfig mapping `sans-serif`/`system-ui` to DejaVu Sans (105 passed, 2.5 min, on alpha.20); the shared sweep on the fixture on alpha.21 in all five projects (170 passed, 3.4 min); `npm pack --dry-run --json`.

## Findings

### F1 — The fixture's accessibility gate was narrower than every app's
**Severity:** Low   **Disposition:** RESOLVED
**Where:** `e2e/a11y.spec.ts`.
**Issue:** the fixture ran axe at AA and AAA in every colour mode × season on two pages, but none of the other sweeps every app runs: reflow at 320 px, 200% text, forced colours, reduced motion, and the keyboard pass (focus visible; as of frontend-config 0.0.2, not hidden behind the fixed navigation bar). The theme is the shell of two sites and owns the navbar, sidebar and footer styling, so those regressions would have appeared first in the sites rather than here.
**Impact:** a theme change that breaks reflow or the focus ring would pass this repo's CI and fail (or pass unnoticed) downstream.
**Remediation / evidence:** the fixture now uses the shared `defineA11ySuite` for both pages with `aaa: 'gate'`; the landmarks test stays. 34 tests per browser project; all pass on Chromium with the CI font (alpha.21), including the keyboard pass against VitePress's fixed navbar. 0.0.2.

### F2 — `SECURITY.md` not in the published files
**Severity:** Low   **Disposition:** RESOLVED
**Where:** `package.json` `files`; CI contents regex.
**Remediation / evidence:** added to `files` and to the contents check. 0.0.2.

### F3 — The landmark patches depend on VitePress internals and an exact alpha pin
**Severity:** Medium   **Disposition:** MITIGATED
**Where:** `src/landmarks.js` (`EDITS` for `VPContent.vue`, `VPDocFooter.vue`); `package.json` peer and dev `vitepress`.
**Issue:** the theme rewrites two components of VitePress's default theme as they compile (a `<main>` for the home, `page` and 404 layouts; the doc footer's `<footer>` becomes a `<div>` so there is one `contentinfo`). A VitePress release that changes the text would break the build, or — worse — silently lose a fix.
**Impact:** the sites fail WCAG landmark rules (a missing `<main>`, two `contentinfo`) if an edit were skipped; a build failure is the loud alternative and is what happens.
**Remediation / evidence:** every edit throws naming the file unless its text occurs exactly once (`replaceOnce`); `tests/landmarks.test.ts` runs both edits against the installed VitePress; VitePress is pinned exactly (peer `2.0.0-alpha.21`, a deliberate bump per release) and Dependabot's bump PR is merged only after the landmark tests, the build and the sweep pass (done for alpha.20 → alpha.21 on this pass). The pin is to a pre-release: the cost of an alpha is accepted by the maintainers' choice of VitePress 2; moving to a stable 2.x removes the exact pin (CHANGELOG note then). Drop an edit when upstream fixes it.

### F4 — Inline bootstrap scripts are the sites' to cover
**Severity:** Low   **Disposition:** ADJUDICATED
**Where:** `src/config.js` (`appearance`), VitePress output; docs-site and dev-site Dockerfiles (CSP `script-src 'self' 'sha256-…'`, `check-csp-inline.mjs`).
**Issue:** VitePress emits two inline scripts per page (the colour-mode bootstrap whose text depends on the `appearance` option, and the hash-map bootstrap). The theme does not add an inline script of its own; the CSP hashes live in the sites' images.
**Impact:** changing `appearance` or upgrading VitePress changes an inline script's text and so its hash; the site build fails at its `check-csp-inline` step rather than shipping a page the browser blocks.
**Remediation / evidence:** adjudicated — the control (build-time check) is in the consumers and is reviewed in their audits; this audit records that the theme adds none (the footer and CSS are external files).

### F5 — Positive: the theme is token-only, and passes AAA in every theme × season on five browsers
**Severity:** Positive
**Evidence:** no hex, `rgb()` or `hsl()` in `theme.css` (grep, stylelint); tones follow the ui tint rules (tone as border, body-colour text on `--lift`); the syntax themes are the GitHub high-contrast pair with comments recoloured to `muted`; 105 tests passed on Chromium, Firefox, WebKit and the two mobile projects with the DejaVu fallback font, then 34 tests per project on all five (alpha.21, after F9).

### F6 — Placeholder npm versions
**Severity:** Info   **Disposition:** DEFERRED (FU-0008)
**Where:** npm — `0.0.0-rename.0`, `0.0.0-stage`.
**Remediation / evidence:** deprecate them (credentialed npm action): `OPERATOR_TASKS.md`, npm housekeeping item 3, with the exact command and the list of all eighteen packages. Cosmetic; not a mainnet gate.

### F7 — Positive: SSR-safe season handling and a stable footer link base
**Severity:** Positive
**Evidence:** `enhanceApp` calls `useSeason()` only in the browser (static rendering builds); `CopyrightLine` resolves its legal links against the canonical `https://meddleware.co.uk/legal/` host through the ui URL helpers, so the sites ship no legal copies (D103).

### F8 — `shiki` is a direct dependency alongside VitePress's own copy
**Severity:** Info   **Disposition:** ADJUDICATED
**Where:** `package.json` `dependencies` (`shiki` ^4.4.3).
**Issue:** `config.js` imports the two high-contrast theme objects from `shiki/themes/*.mjs`; VitePress bundles its own shiki.
**Impact:** none observed — only theme data objects are imported, not the highlighter; a second shiki in `node_modules` costs install size.
**Remediation / evidence:** adjudicated; revisit if VitePress re-exports its theme list.

### F9 — The footer lay under the fixed sidebar (WCAG 2.4.11 focus not obscured)
**Severity:** Medium   **Disposition:** RESOLVED
**Where:** `src/MeddlewareLayout.vue` (`#layout-bottom`), `src/theme.css`.
**Issue:** VitePress hides its own footer on a page with a sidebar, because the sidebar is fixed and as tall as the viewport from 60rem. The Meddleware footer carries the legal links and stays on every page, but was rendered full width, so on a page with a sidebar its first links lay under the sidebar. Keyboard users tabbing to them lost sight of focus; docs-site's own sweep found it (three tests: the © link "hidden behind aside.VPSidebar"). The fixture's own sweep had not: its keyboard walk ended early on a repeated link label (see frontend-config F2).
**Impact:** the legal notice link unreachable by sight for keyboard and screen-magnifier users on every documentation page.
**Remediation / evidence:** the layout reads `useLayout().hasSidebar` and wraps the footer in `.mw-layout-footer.has-sidebar`; `theme.css` starts it where the content starts (same offsets as VitePress's own content, at the same breakpoints). Tests: three width tests (1024, 1280, 1920 px) that scroll the footer link into view and assert `elementFromPoint` is the link; the keyboard pass of the sweep now passes on the fixture in all five projects (170 passed with the CI font). 0.0.2.

---

### Part B documentation pass (2026-11-21)

Scope: every tracked file read against the workspace's `docs/operations/DOCUMENTATION_STANDARD.md` and annotated (Part B Phase 1, the sixth repository); the DOCS, RFC, IOP and PRIV lenses applied for the first time.
Before and after editing: `npm ci`, type-check, lint, the 79 tests, the build, the 34 browser tests on Chromium (the CI runs all five) and the audit gate passed. The diff is comment-only: the TypeScript and
JavaScript compile to identical output with comments removed, the built `dist/config.d.ts` has identical code (its comments gained the descriptions), the YAML parses to identical values apart from the audit-gate
command in `node-ci.yml` (FU-0196), and `.gitignore` has the same patterns.

### F10 — Documentation drift found by the documentation pass
**Severity:** Low   **Disposition:** RESOLVED (2026-11-21, unreleased)
**Where:** this audit, `README.md`, `CLAUDE.md`, `.github/audit-gate.mjs`.
**Issue:** (1) this audit gave 0.0.2 as current, a tarball of 12 files (it is 21: the four site-script bins, the site-config reader and the brand module were added since), 12 unit tests in two files (79 in ten) and the
scope of the first pass, so a reader would not know the bins were audited at all; (2) the README's Development section named three commands and no checks; CLAUDE.md had no Commands, Gotchas or Related section and did not
say that the layout must stay single-root; (3) there was no `AGENTS.md` or `CONTRIBUTING.md`; (4) `.github/audit-gate.mjs` was an un-annotated copy of the shared gate (one of the nine copies of FU-0196) although
`@meddleware/frontend-config`, a dev dependency, ships it as `mw-audit-gate`.
**Impact:** none on the code. The audit under-described what is published and tested.
**Remediation / evidence:** the facts above are checked against npm and the consumers' manifests; the README and CLAUDE.md have the commands; the missing documents are added; CI runs `npx --no-install mw-audit-gate` and
the copy is removed (FU-0196).

### F11 — The other site's origin could carry a credential, and a rejection repeated it
**Severity:** Low   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `src/site-config.js::readSiteConfig` (`meddleware.site.otherSite.origin`); consumed by `rewriteLinks` in `src/bin/gen-onchain.js`.
**Issue:** found by the first application of the CONF lens (*Validated early*, *Never echoed*). The check was `/^https?:\/\/[^/\s]+$/`: it accepted `https://user:pass@host`, `https://host?key=1` and `https://host#x` (none contains a `/` after the scheme), allowed plain `http:` for any host, and a refusal printed `(got "<the whole value>")`. The origin is joined with a path into the links of every imported on-chain page, so a credential in it would have been published in the page.
**Impact:** none today (both sites carry `https://meddleware.dev` and `https://docs.meddleware.co.uk`); the next site author who pasted a preview address with a token would have published it, or seen it in a build log on the first typo.
**Remediation / evidence:** a new `parseWebAddress` in `site-config.js` parses with `URL` and accepts only `https:` (plain `http:` for `localhost`, `127.0.0.1` and `[::1]` only), refuses a user name, password, query or fragment, and for an origin requires the exact `URL.origin` form (no path, no trailing slash, lower-case host, no default port); its message names the key and repeats nothing. `tests/site-config.test.ts`: seven bad forms (user name and password, query, fragment, path, trailing slash, `http:` host, not an address) each assert the message names the key and contains neither `hunter2` nor the host; three accepted forms (an https origin with a port, two loopback `http:`). Ships in the next patch (CHANGELOG `Unreleased`).

### F12 — `mw-gen-llms-full` wrote its address, unchecked, into a published file
**Severity:** Low   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `src/bin/gen-llms-full.js::generateLlmsFull` (`<site-url>`, a command-line argument).
**Issue:** the argument was only trimmed of one trailing slash and written into the file's heading and every `Source:` line of `dist/llms-full.txt`, which the site then serves. Any text was accepted: another scheme, a user name, a token in the query. (An argument is also visible in the process list, so an address with a secret in it is the wrong input in any case.)
**Impact:** none today (`https://docs.meddleware.co.uk` and `https://meddleware.dev` in the two sites' build scripts); a mistyped address would have been published without a check.
**Remediation / evidence:** `generateLlmsFull` calls `parseWebAddress(siteUrl, '<site-url>', { bare: false })` before it reads or writes anything: `https:` (or loopback `http:`), a path allowed, no user name, password, query or fragment; the message names the argument and repeats nothing. `tests/gen-llms-full.test.ts`: six refused forms assert the message names `<site-url>`, contains neither the secret nor the host, and that no file is written; a path under the site and a loopback address pass. The two sites' own scripts pass (their addresses are plain `https:`).

### F13 — Documentation drift found by the 2026-12-10 DOCS re-check
**Severity:** Low   **Disposition:** RESOLVED (2026-12-10, unreleased)
**Where:** `README.md`, `SECURITY.md`.
**Issue:** (1) the README's example `package.json` listed the theme under `devDependencies` at `^0.0.3`; both sites carry it under `dependencies` at `^0.0.10`; (2) the Development section stated "79 tests" (80 at 0.0.10, 96 now) and "34 tests on Chromium" (35 listed by `npx playwright test --list --project=chromium` since the trading-disclosure test of 0.0.10); a count that moves with every test is the wrong thing to print (*Accuracy*); (3) `SECURITY.md` spelt the company `MeddleWare` (D117, FU-0064: `Meddleware`), and it is in the published tarball.
**Impact:** none on the code; a reader copying the example got a range three releases old.
**Remediation / evidence:** the example shows `dependencies` and `^0.0.10`; the counts are gone from the README (the commands stay); the spelling is fixed; the README's table and example also state the new rules of F11 and F12. Left as written: `LICENSE` reads `Copyright (c) 2026 MeddleWare`, the same line as in other repositories; it is a legal notice, not user-visible wording, and changing the holder's name is the maintainer's call (see the report of this pass).

### F14 — The front matter said the documentation lint was on; it is not
**Severity:** Info   **Disposition:** RESOLVED 2026-12-11 (FU-0211: `docs: true` is set in `eslint.config.ts` and the lint passes)
**Where:** this audit's "Doc lints" row (2026-11-21); `eslint.config.ts`.
**Issue:** the row said the shared `eslint-plugin-jsdoc` fragment "is switched on here after the Phase 5 release of `@meddleware/frontend-config`". `eslint.config.ts` is `vueApp({ name, ignores })` with no `docs: true`, and the option is off by default (`frontend-config/src/eslint.js`, `docs = false`). The rule would in any case cover `.vue`, `.ts` and `.tsx` files only (`files: ['**/*.{vue,ts,mts,tsx}']`), not the plain-JavaScript sources (`config.js`, `site-config.js`, `brand.js`, the bins), which carry the checkJs types and are held to the standard by `check-docs.mjs` alone.
**Impact:** none on the code (every declaration is documented: B.DOCS-1); the audit overstated a control.
**Remediation / evidence:** the row now says "`check-docs.mjs` only; the jsdoc lint is not on". Turning it on is FU-0211's second wave (set `docs: true` and raise the frontend-config range once its next release is tagged, the maintainer's step). The installed `node_modules` carries frontend-config 0.0.14 while `package.json` asks `^0.0.19`, so the option could not be exercised here.

### F15 — Literals repeated across the bins
**Severity:** Info   **Disposition:** ADJUDICATED
**Where:** the 32-byte id pattern in `src/site-config.js` and twice in `src/bin/check-onchain-ids.js`; the "audit pages are not site content" rule in `config.js` (`srcExclude`), `gen-llms-full.js` (`skip`), `check-onchain-ids.js` (`ALWAYS_SKIPPED`) and `check-dist-no-audit.js` (a name pattern).
**Issue:** found by the CONF lens (*Single source*): the same idea is written more than once.
**Impact:** none observed. The id pattern is a lower-case form in two places and a case-insensitive scanner in the third, deliberately different (the scanner finds ids in prose in any case; the configuration accepts only the canonical form). The four audit rules are not one literal: a glob for VitePress, a path prefix, a directory name and a file-name pattern, each over a different input, and each has its own test (`tests/config.test.ts`, `gen-llms-full.test.ts`, `check-onchain-ids.test.ts`, `check-dist-no-audit.test.ts`).
**Remediation / evidence:** adjudicated, no change: a shared constant would couple four unlike checks for no reduction in risk, and the build-time dist check (`mw-check-dist-no-audit`) is the backstop that catches any of the others drifting.

## Section A — Invariant verification matrix

| # | Invariant | Enforced at | Proven by | Status |
| --- | --- | --- | --- | --- |
| I1 | The theme holds no colour of its own: roles and mixes of roles only | `theme.css`; stylelint `color-no-hex`, `declaration-strict-value` | `npm run lint:css`; fixture sweep | HOLDS |
| I2 | Text and labels keep 7:1 in every theme × season on every page of the fixture | token contrast gate (design-tokens); fixture sweep | `e2e/a11y.spec.ts` (AAA `gate`) on five browsers | HOLDS |
| I3 | Every page has one `main` and one `contentinfo` | `landmarks.js` edits; layout footer | `tests/landmarks.test.ts`; e2e landmarks test; axe `landmark-*` | HOLDS |
| I4 | A VitePress change that invalidates a patch fails the build, naming the file | `replaceOnce` | `tests/landmarks.test.ts` (12 tests total with config) | HOLDS (F3) |
| I5 | The sweep (reflow, 200% text, forced colours, reduced motion, keyboard incl. focus not obscured) passes on the fixture, and the footer is never under the sidebar | `e2e/a11y.spec.ts` | 34 tests per browser project | HOLDS (F1, F9) |
| I6 | The theme adds no inline script and no network request | `src/` | code review; e2e `pageerror` check; offline routes | HOLDS |
| I7 | Audit documents are not site content | `baseConfig` `srcExclude: ['audit/**']` | `tests/config.test.ts` | HOLDS |
| I8 | Season handling is browser-only | `index.ts::enhanceApp` | static build succeeds; e2e | HOLDS (code-only) |

## Section B — Supply-chain, publish-authority & capability matrix

### B.1 Dependency & CVE risk

| Dependency | Pinned | Liveness dependency? | CVE / audit status | Notes |
| --- | --- | --- | --- | --- |
| `vitepress` | exact `2.0.0-alpha.21` (peer and dev) | build time | clean at review | alpha; see F3 |
| `vue` ^3.5, `@meddleware/ui` ^0.1.36, `@meddleware/design-tokens` ^0.1.12 | peers | build and browser | audited separately | exact on 0.x |
| `shiki` ^4.4.3 | runtime dependency | build time | clean | theme data only (F8) |
| `@meddleware/frontend-config` ^0.0.1 | dev | CI | see its audit | lint, sweep |
| Playwright ~1.64.1, stylelint, eslint, html-validate | dev | CI | clean | |

Audit gate: 0 high/critical, allowlist empty.

### B.2 Publish authority & CI

| Authority | Held by | Custody | Gates | Rotation |
| --- | --- | --- | --- | --- |
| npm publish | GitHub OIDC trusted publisher for `meddleware-org/vitepress-theme` | no token | tag `v*`; `verify` = `node-ci.yml` (actionlint, audit, type-check, lint, tests, build, five-browser e2e, contents, Node 24 floor) | revoke on suspicion |

#### CI & release integrity

- **Actions pinned** — HOLDS. **Least privilege** — HOLDS (`id-token: write` only on `publish-npm`). **OIDC/provenance** — HOLDS. **Tag-gated, idempotent publish** — HOLDS. **Release gate equals CI** — HOLDS. **Automated dependency updates** — HOLDS (`dependabot.yml`; the first PR, VitePress alpha.21, was reviewed and adopted on this pass). **Secrets / real funds / test-only modes** — N/A.

### B.TS-1 Packaging

`files`: `src`, `dist`, `CHANGELOG.md`, `SECURITY.md` (F2). `npm pack --dry-run` on 2026-11-21: 21 files, 78 kB (the four bins, `site-config.js`, `entry-point.js`, `brand.js` and the types were added after the first pass); on 2026-11-01: 12 files, 8 KiB — sources, `dist/config.d.ts`, `dist/landmarks.d.ts`, no `docs/`, `e2e/`, tests or config. CI asserts the whitelist. `exports`: `.` (TS source — compiled by the site's Vite, `ssr.noExternal` for `@meddleware/*`), `./config` (plain JS + built types — Node cannot load TS from `node_modules`), `./theme.css`. `sideEffects` lists CSS and Vue files.

### B.TS-2 Install-time code

None (`prepublishOnly` builds the types). One Vite plugin (`landmarks`) runs in the consumer's build, which is why the supply-chain note in SECURITY.md exists.

### B.TS-3 Supply-chain gates

Lockfile, `npm ci`, audit gate in CI and publish (`npx --no-install mw-audit-gate`, from `@meddleware/frontend-config`, since 2026-11-21; a copy of the same file before, FU-0196); consumers pin exactly.

### B.DOCS-1 Ledger state

54 tracked files: 51 done (47 measured against the thresholds), 3 excluded (lockfile, licence text, generated `INTEROP.md`), 0 pending, 0 `fu:` rows (2026-11-21, commit recorded in the ledger).

Re-checked 2026-12-10: still 54 tracked files (`git ls-files`), 51 done and 3 excluded in `DOCS_LEDGER.tsv` (every `done` row dated 2026-11-21), 0 pending, 0 `fu:`. `node scripts/check-docs.mjs --report vitepress-theme` after this pass's edits: 49 measured, 49 meet the standard, headers 100 %, declaration docs 100 %, comment ratio 0.36, 0 TODOs, 0 broken links. Required documents (all seven present, `LICENSE` is the 0BSD text, `CHANGELOG.md` has an `Unreleased` section and an entry for every release, `AGENTS.md` points to `CLAUDE.md`): checked. No `TODO`, `FIXME`, `XXX` or `HACK` in `src/`, `tests/`, `e2e/`, the README, CLAUDE.md or CONTRIBUTING.md (grep; the only hit is CONTRIBUTING's own rule about them). Doc lint: see F14.

### B.DOCS-2 Commands run

Every command in the README's Development section, CLAUDE.md's Commands section and CONTRIBUTING.md was run on 2026-11-21 and gave what the documents say: `npm ci`, `npm run type-check`, `npm run lint`,
`npm test` (79 tests), `npm run build`, `npm run test:e2e` (34 tests on Chromium), `npx --no-install mw-audit-gate`, `npm pack --dry-run` (21 files).

Re-run 2026-12-10 (Node 24 locally): `npm run type-check` (clean), `npm run lint` (clean), `npx vitest run` (10 files, 96 tests after the new ones), `npm run build`, `npx --no-install mw-audit-gate` (0 high or critical advisories), `npm pack --dry-run` (21 files, 26.8 kB packed, 81.0 kB unpacked). Not run: `npm run test:e2e` (needs the Playwright browsers and the built fixture; only `npx playwright test --list --project=chromium` was run: 35 tests) and `npm run shots`. Corrections found: F13.

### B.DOCS-3 Generated documentation

`INTEROP.md` is generated by the workspace's `scripts/interop/gen-interop.py` from `config/interop.yaml` and checked there. `dist/config.d.ts` is generated by `npm run build` and is not tracked.

### B.RFC-1 Standards inventory

| Interface | Standard (and version) | Role | Where | Conformance evidence | Deviation |
| --- | --- | --- | --- | --- | --- |
| Site configuration | VitePress `UserConfig` (2.0 alpha, pinned exactly) | implements `baseConfig` | `src/config.js` | `tests/config.test.ts` | the alpha is not a stable release: the pin and the landmark tests are the control (F3) |
| Landmarks | HTML living standard (`<main>`, `contentinfo`) | implements the two edits | `src/landmarks.js` | `tests/landmarks.test.ts` against the installed VitePress; the fixture sweep | — |
| Accessibility | WCAG 2.2 AA and AAA | implements, through tokens only | `src/theme.css` | `e2e/a11y.spec.ts` in five engines, every theme × season | — |
| Colour | CSS custom properties, `color-mix()` | implements | `src/theme.css` | stylelint (token-only rule) | — |
| Agent text | llms.txt convention (`llms-full.txt`) | implements an optional file | `src/bin/gen-llms-full.js` | `tests/gen-llms-full.test.ts` | the convention is informal; nothing depends on it |
| Icons and manifest | Web Application Manifest (W3C) | implements | `src/brand.js` | `tests/brand.test.ts` | `display: browser` on purpose (a documentation site is not an installable app) |
| Site settings | JSON (RFC 8259) | consumes the `"meddleware"` section of the site's package.json | `src/site-config.js` | `tests/site-config.test.ts` (fails closed, names the key) | — |
| Module | ECMAScript modules (ECMA-262) | implements | `src/*.js`, `src/index.ts` | the sites' builds import it | — |
| Provenance | Sigstore / SLSA (npm provenance) | consumes | `npm-publish.yml` | `dist.attestations` on npm (checked for earlier releases) | — |

### B.IOP-1 Export and exit drill

Not applicable: the package holds no data about anyone. A site leaves by dropping the theme (its content is Markdown) or by copying `src/theme.css` and the layout.

### B.IOP-2 Exit register entries

npm (publication) and GitHub Actions (CI). VitePress is the framework (open source, exact-pinned, F3). No run-time dependency of the published site on any third party.

### B.IOP-3 API stability

The public API is `baseConfig` and its options, `unstoredAppearance`, the theme object, the four bins and the `"meddleware"` section they read. Versioning is patch-only until mainnet (workspace policy), so a consumer's
`^0.0.x` is an exact pin; a rename or removal is a breaking change and is announced in `CHANGELOG.md`. VitePress itself is pinned exactly because the landmark edits depend on its internals.

### B.PRIV-1 / B.PRIV-2 / B.PRIV-3 Privacy inventories

Personal data: none. Client-side: the theme writes nothing to the browser and removes the old `vitepress-theme-appearance` key that earlier versions let VitePress write on the first visit (`unstoredAppearance`,
STORAGE_LEDGER B12; the colour mode is kept in memory and goes with the tab). Requests: none to other hosts; no web font (`theme-without-fonts`; `tests/no-fonts.test.ts`), no script of its own, no analytics; the
fixture's browser tests refuse every non-local request. Logs: the bins print to the build's own console only. Recorded 2026-11-21.

### B.CONF-1 / B.CONF-2 / B.CONF-3 Configuration inventories (CONF lens, added 2026-12-10)

**B.CONF-1 Inventory.** The package reads one environment variable and no file of its own; every other value is an option, an argument or a key of the site's `package.json`.

| Key | Source | Default | Can carry a credential | Validated | Echoed |
| --- | --- | --- | --- | --- | --- |
| `baseConfig` `configUrl` | option (required) | none | no | `new URL('..', configUrl)` throws "Invalid URL" without the value (run 2026-12-10) | no |
| `title`, `description`, `nav`, `sidebar`, `head`, `footerLinks`, `extra` | options | `nav`, `sidebar`, `head`, `footerLinks`, `extra` empty | no (the site author's own public text and links) | typed by JSDoc and checked by `vue-tsc` in the site; not checked at run time | no |
| `appearance` | option | `'dark'` | no | closed set by type; `unstoredAppearance` passes other values through | no |
| theme colours (`theme-color`, manifest colours, syntax comment colour) | `@meddleware/design-tokens` `tokens.json` | the token | no | JSON import with attributes; a changed shape fails the build (Supply chain matrix) | no |
| GitHub link, `lang`, `outDir`, `srcExclude` | defaults in `baseConfig` | `https://github.com/meddleware-org`, `en-GB`, `../../dist`, `audit/**` | no | none needed | no |
| `meddleware.site.id`, `outBase`, `otherSite.id`, `otherSite.base` | site `package.json` | none | no | `text`, `relativePath`: non-empty, plain relative segments, cannot leave `docs/` | the path in the message (a path under the site, not a credential) |
| `meddleware.site.otherSite.origin` | site `package.json` | none | yes (F11) | `parseWebAddress`: `https:` or loopback `http:`, exact origin form, no user name, password, query, fragment | the key only |
| `meddleware.onchainIds.required`, `otherIds`, `skipDirs` | site `package.json` | `otherIds`, `skipDirs` empty | no | shape, non-empty arrays, 64 lower-case hex digits, directory names not paths | the id or directory name in the message (not a credential) |
| `mw-gen-llms-full` `<site-url>` | argument | none | yes (F12) | `parseWebAddress` before any read or write | the argument name only |
| `mw-gen-llms-full` `"<site title>"` | argument | none | no | present (usage error, exit 2) | no |
| `mw-check-dist-no-audit` `[distDir]` | argument | `dist` | no | read failure exits 1 | the resolved directory (a local path) |
| `ONCHAIN_DOCS_ROOT` (option `docsRootOverride` first) | environment | unset: the installed packages | no (a directory) | none beyond the directory existing: a missing one writes the documented placeholder and warns, the build still passes | the package name and the reason, never the path |

Precedence for the one overridable value: option `docsRootOverride`, then `ONCHAIN_DOCS_ROOT`, then the installed package. The inventory equals the README's "Site scripts" table and configuration example, the bins' headers and the TSDoc of `baseConfig` (the DOCS lens, B.DOCS-2): each key above is documented in one of them. There is no `.env`, no secret and no command-line option that is a secret.

**B.CONF-2 Echo sweep** (2026-12-10): `grep -rnE 'Error\(|console\.(error|warn|log)' src` (every message the package can print) and `grep -rn "process.env" src` (one hit). Results: every message names a key, a count or a package; the values it repeats are directory names, relative paths and 32-byte ids from the site's own `package.json` (`got "…"` in `relativePath`, the id and `skipDirs` checks), none of which can carry a credential. The two values that can (the origin and `<site-url>`) now name the key only (F11, F12). Two more messages repeat what the platform gives: `cannot read <package.json path>: <JSON.parse message>`, which can include a few characters of that file (a package manifest, which holds no secret by the workspace rule), and `cannot read <dist>`, a local path. A bad `configUrl` is reported by Node as "Invalid URL" with no value.

**B.CONF-3 Duplicated literals.** The company's hosts appear in the README's example and in tests as fixture values only (`meddleware.dev`, `docs.meddleware.co.uk`; the other tests use reserved `.test` names); the two sites carry their own in `package.json`. The GitHub organisation link is defined once in `config.js` and pinned by `tests/config.test.ts`. The favicon file names are defined once (`BRAND_FILES`); the manifest's icon paths and the `<link>` tags repeat them as literals, and nothing kept them equal until 2026-12-10, when `tests/brand.test.ts` ("names only files of the set…") was added. The id pattern and the audit-exclusion rule are repeated, with reasons (F15). The list of Move packages whose docs are imported is `PACKAGES` in `gen-onchain.js` only, and the README names the same three.

## Section C — Test-coverage & hermetic/live split

### C.1 Coverage grade — B+ (79 unit tests in 10 files; 34 browser tests per project, 5 projects; 2026-11-21. On 2026-11-01: 12 unit tests in 2 files)

| Dimension | Assessment |
| --- | --- |
| Happy path | `baseConfig` output, landmark edits against the real VitePress, rendered fixture |
| Error / failure paths | a changed VitePress text throws (the `replaceOnce` negative cases) |
| Boundary | `appearance` variants → chrome colour entries, merging of `extra`, `vite.ssr.noExternal` |
| Security-relevant | `srcExclude` for audits; no inline script of ours |

The `baseConfig` merge rules (`extra.themeConfig`, `extra.vite`, `extra.markdown`) are tested for the common shapes only; an unusual `extra` is the site's responsibility.

### C.2 Hermetic vs. live paths

Hermetic: all of it (fixture site; routes refuse non-local requests). Live: the real docs. and dev. sites are covered by their own e2e and by the deployment check.

## Section D — Deployment-readiness gates

### pre-localnet
- [x] builds; tests and lint green; no secrets

### pre-testnet
- [x] published with provenance; in use by two live sites
- [x] CI gates green (five browsers)
- [x] `SECURITY.md` present; published as of 0.0.2 (F2)
- [x] 0.0.2 released and adopted by docs-site and dev-site — verified 2026-12-10 at 0.0.10: `CHANGELOG.md` [0.0.2] 2026-11-01; `docs-site` and `dev-site` list `"@meddleware/vitepress-theme": "^0.0.10"` in `package.json`, lock it at 0.0.10 and import it in `docs/.vitepress/config.ts` and `docs/.vitepress/theme/index.ts`
- [ ] placeholder versions deprecated (F6) — maintainer

### pre-mainnet
- [ ] external review (ADR-0009 gate G4: not a launch gate; covered by redeploy and the audit pass); move to a stable VitePress 2.x when released
- [ ] renumber to 0.2.0 at go-live

## Cross-project themes

- **Supply chain & release integrity** — B.2; exact VitePress pin (F3).
- **Wire-format coupling** — the token contract (`tokens.json` shape, CSS role names such as `--bg`, `--lift`, `--surface`, `--accent`, `--secondary`, `--ok`, `--text`, `--muted`, `--border`) shared with design-tokens and ui: a renamed role leaves a variable undefined, caught by the sweep (contrast) and by the stylelint role list.
- **On-chain-truth boundary** — N/A.
- **Deployment readiness** — Section D.
- **Chain-access layering** — N/A.
- **Versioning policy** — patch-only until mainnet.

## Normative requirements (MUST / MUST NOT)

- **VT-M1** MUST NOT contain a literal colour; every colour is a token role (I1).
- **VT-M2** MUST keep every landmark edit exact and loud, and test it against the installed VitePress (I4).
- **VT-M3** MUST pin VitePress exactly while any edit depends on its internals, and adopt a bump only with the landmark tests, the build and the sweep green (F3).
- **VT-M4** MUST NOT add an inline script or a network request (I6).
- **VT-M5** MUST pass the full shared accessibility sweep on its fixture (I5).
- **VT-M6** MUST exclude `audit/**` from site content (I7).

**Lens baselines (DOCS, RFC, IOP, PRIV, first recorded 2026-11-21; CONF, 2026-12-10):**

| ID | Holds? | Evidence |
| --- | --- | --- |
| DOCS-M1 | yes (all seven documents; 0BSD; CHANGELOG per release with an Unreleased section) | B.DOCS-1 |
| DOCS-M2 | yes (every file's header and every declaration documented; ledger rows done; the language lint is not on, F14) | `check-docs.mjs --report vitepress-theme` |
| DOCS-M3 | yes (the `"meddleware"` section and `ONCHAIN_DOCS_ROOT` are in the README's "Site scripts" and the bins' headers; the README example corrected 2026-12-10, F13) | README, `src/bin/*.js` |
| DOCS-M4 | yes (commands run 2026-12-10 except the browser suite; links resolve, ids exist) | B.DOCS-2 |
| DOCS-M5 | yes (no TODO, FIXME, XXX or HACK) | `check-docs.mjs` |
| DOCS-M6 | yes (CLAUDE.md verified against the code, F10; AGENTS.md points to it) | this pass |
| DOCS-M7 | yes (no secrets or private data; the source ships with its comments, which say nothing private; the layout's template carries no comment, which would break single-root in development) | inspection |
| RFC-M1 to RFC-M7 | yes where they apply (B.RFC-1); M5 is the hosts', not a package's | B.RFC-1 |
| IOP-M3, IOP-M5 | yes (B.IOP-3; no data, no ads, no tracking); IOP-M1, M2, M4, M6, M7: not applicable (no data, no service) | B.IOP-1 to 3 |
| PRIV-M1 to PRIV-M8 | yes: nothing stored, nothing requested, no web font; an old storage key is removed | B.PRIV |
| CONF-M1 | yes: one source per value; the repeated literals are adjudicated (F15) | B.CONF-3 |
| CONF-M2 | yes: every default can be replaced by an option, an `extra` key or the site's `package.json`; the one environment variable has a stated precedence | B.CONF-1 |
| CONF-M3 | yes: every `"meddleware"` key and both addresses are validated before use and fail naming the key (F11, F12) | `tests/site-config.test.ts`, `tests/gen-llms-full.test.ts` |
| CONF-M4 | yes since 2026-12-10: a rejected address is never repeated (F11, F12) | the echo tests |
| CONF-M5 | yes: no secret is read, written or accepted anywhere; no bundle or package carries one | B.CONF-1, `npm pack --dry-run` (21 files) |
| CONF-M6 | yes: the tests use reserved `.test` names or the company's own public hosts; no credential or non-public host in an example | grep of `src/`, `tests/`, the README (2026-12-10) |
| CONF-M7 | yes: `site-config.js` is the one reader of the `"meddleware"` section, equal to the README | B.CONF-1 |

## Implementation suggestions (SHOULD / MAY)

- **S1** SHOULD add a fixture page with a long sidebar and a table of contents so the keyboard pass covers them.
- **S2** MAY test `baseConfig` merge rules against more `extra` shapes.

## Open questions (`OQ#`)

- **OQ1** — Move the sites to a stable VitePress 2.x as soon as one exists (lifting the exact pin), or stay on the alpha line and bump per release? Currently: stay, bump per release (F3). **Recommendation (not a decision, 2026-12-10):** stay on the alpha pin (`2.0.0-alpha.21`), with the landmark tests as the control.

## Risks

- A VitePress alpha can change internals between releases; the edits fail the build rather than the site, but each bump costs a review.
- A compromised release runs in two sites' builds (low blast radius: static output).
- The fixture cannot cover pages the sites generate (typedoc API pages): the sites' own sweeps cover those.

## Re-verification log

- 2026-11-01 — first-pass baseline. Read every source file and the fixture; ran `npm ci`, `npm ls --all`, the audit gate, type-check, lint, unit tests (12), build, `npm pack --dry-run`; ran the five-browser e2e with the CI font (105 passed); installed VitePress alpha.21 and re-ran landmark tests, build and the shared sweep (all pass), merged the Dependabot PR; converted the fixture gate to the shared sweep (F1) and published `SECURITY.md` (F2). F6 handed to `OPERATOR_TASKS.md`.
- 2026-11-21 — Part B documentation pass and first application of the DOCS, RFC, IOP and PRIV lenses (above, "Part B documentation pass"). Baseline before editing: `npm ci`, type-check, lint, 79 tests, build, 34 browser
  tests on Chromium, the audit gate. Every tracked file annotated to the documentation standard (headers, TSDoc on every declaration, a reason beside each CSS group); `CONTRIBUTING.md` and `AGENTS.md` added; README
  Development section; CLAUDE.md Commands, Gotchas and Related sections. Found and fixed **F10** (documentation drift: the audit did not describe the bins, a stale tarball and test count, a thin Development section, an
  un-annotated copy of the gate). Verified live: npm `0.0.7` latest; consumers docs-site and dev-site; Dependabot #8 green on all five browser projects. Re-run after editing: the same commands, all passing; the diff proven
  comment-only (compiled output, the built declaration, parsed YAML, `.gitignore` patterns). Recorded outside the repository: FU-0196 applied here (the copy of the gate is gone). Counts: F1 to F10 (two Positive): 4 RESOLVED,
  1 MITIGATED, 2 ADJUDICATED, 1 DEFERRED.
- 2026-12-10 — CONF lens first applied (D146) and DOCS lens re-checked. Read every `src/` module for configured values and messages (B.CONF-1/2/3 above); found **F11** (the other site's origin could carry a credential and a refusal repeated it) and **F12** (`mw-gen-llms-full` wrote an unchecked address into a published file) and fixed both with `parseWebAddress` and echo tests; **F13** (README example, counts, spelling) fixed; **F14** (the audit said the documentation lint was on; it is not) corrected and left to FU-0211; **F15** adjudicated. `npx vitest run` (10 files, 96 tests), `vue-tsc --noEmit`, `npm run lint`, `npm run build`, `npx --no-install mw-audit-gate`, `npm pack --dry-run` and `node scripts/check-docs.mjs --check` pass. Not run: the browser suite (`test:e2e`), the sites' own builds against the unreleased change (both pass plain `https:` addresses), the installed `@meddleware/frontend-config` is 0.0.14 though 0.0.19 is required (no install here). Ships in the next patch.

## Pre-save consistency checklist (this pass)

- [x] 2026-11-21: Template line cites DOCS, RFC, IOP and PRIV with their registry dates; their front-matter fields, Section B subsections and MUST rows added; F10 recorded in the findings and the log; the deployment
  status, packaging, test counts and consumers current.

- 2026-12-10 — gate and follow-up triage at `main` `0a80efc` (version 0.0.10); read-only. The Section D gate "0.0.2 released and adopted by docs-site and dev-site" is ticked: `CHANGELOG.md` has `[0.0.2] - 2026-11-01`, and both sites depend on `^0.0.10`, lock 0.0.10 and import the theme in their VitePress config and theme entry. F6 now cites FU-0008. OQ1 carries a recommendation only. VitePress is still pinned to `2.0.0-alpha.21` in `package.json`. Not run: the tests, the e2e suite, any npm registry read.
