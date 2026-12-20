# CLAUDE.md — @meddleware/design-tokens

Design token package for the `@meddleware` UI system: a warm-neutral canvas with **functional
primary/rainbow accents**, sacred-geometry (φ/Fibonacci) spacing/type scales, and optional seasonal
theming. Delivered as CSS custom properties and TypeScript/JSON exports. See `README.md` for the
design philosophy (design recedes; primary colours as functional human universals; no gold/purple as
identity; controlled imperfection).

## Package structure

```text
src/
  tokens.css    CSS custom properties — the canonical source of truth (what browsers load)
  seasons.css   OPTIONAL seasonal [data-season] overrides (silent-fallback --season-* vars)
  tokens.json   Mirror of the ramp/scale/semantic values as JSON — tooling, tests, non-CSS
  index.ts      TypeScript re-export of tokens.json with named exports and TSDoc
scripts/
  check-token-sync.mjs   Validator (npm run check:sync) — CSS ↔ JSON ↔ index parity + season symmetry
  check-contrast.mjs     npm run check:contrast — WCAG AAA (7:1) for every text and label pairing in every theme × season
  check-css-contract.mjs npm run check:css — the two CSS files hold custom properties only (see SECURITY.md)
  check-versions.mjs     npm run check:versions — jsr.json version == package.json version
  lib/css.mjs            Shared CSS parsing, cascade evaluation and contrast maths
tests/                   node:test cases: the checks (payload rejection, comment handling, drifted mirror,
                         failing contrast) and the `.` entry imported under Node and Deno (REQUIRE_DENO=1 in CI)
```

`jsr.json` and `package.json` are the JSR and npm registry configuration; their versions must always match.
There is no build step. The package ships `src/` directly; consumers' bundlers handle processing.
`index.ts` imports `tokens.json` with `with { type: 'json' }`: without the attribute `deno check` passes but
`deno run` of the JSR entry fails. Keep it.

> **Sync is now automated.** `scripts/check-token-sync.mjs` (run in CI via `npm run check:sync`)
> verifies `tokens.css` ↔ `tokens.json` ↔ `index.ts` value parity (resolving `var(--x, fallback)`
> and computing the `calc()` space scale) and that every `[data-season]` block overrides the same
> `--season-*` role set. Still update all files together, then run the check.

## Two-layer naming discipline (load-bearing)

- **Palette / ramp layer** — colour-NAMED (`--mw-red-500`, `--mw-oxblood-500`). A ramp names a hue;
  the palette is expandable and older brand ramps stay as swatches. Not referenced by roles.
- **Semantic / role layer** — colour-AGNOSTIC (`--accent`, `--warning`, `--space-md`, `--focus-ring`).
  Components use ONLY these. Never name a role after a colour — revaluing must not force a rename.

## Adding or changing a token

1. **`src/tokens.css`** — authoritative. Add the property with an inline comment. Seasonally-varying
   roles must read `var(--season-<role>, <primary-fallback>)`; structural neutrals do not vary by season.
2. **`src/tokens.json`** — mirror ramp/scale/semantic values into the right subtree (`primary`,
   `brand`, `secondary`, `neutral`, `status`, `radius`, `ratio`, `space`, `semantic.light/dark`).
3. **`src/index.ts`** — export any new subtree with TSDoc.
4. **`src/seasons.css`** — if you add a seasonal role, add the `--season-*` var to ALL four seasons, in
   BOTH the light and the dark block of each.
5. Run `npm run check` (sync, contrast, CSS contract, tests). A new semantic colour role must also be measured in `scripts/check-contrast.mjs` (or listed in `EXEMPT` with the reason): the gate fails on a role nothing measures. A control identified only by its edge (a text field) draws that edge in `--control-border` (3:1), never `--border` (a divider, 1.3–1.4:1). A new colour must pass the contrast gate in
   every theme × season; status text uses `--warning-text`, never `--warning` (a fill).

### Seasons compatibility (every addition)

`seasons.css` overrides only the accent-family keys (`--season-accent`, `-primary`, `-secondary`, `-highlight`, `-focus`
and their contrasts) per season × theme. A new token is one of two kinds, and must be added accordingly:

- **Theme-only** (shadows, backdrop, z-index, weights, spacing, radius, durations, content widths): define it in the light
  block and, if it differs, the dark block; it must **never read a `--season-*` value**. Shadows are in `THEME_ONLY` in
  `check-token-sync.mjs`, which requires them in both theme blocks and rejects a season reference. A new theme-varying
  token of this kind joins that list.
- **Accent-family** (a new role that should follow the season): read `var(--season-x, <fallback>)` in both theme blocks AND add
  the `--season-x` key to **all 8 season blocks** (4 seasons × light/dark) in the same change; the sync check enforces the
  same key set everywhere. Prefer a derived tint in the component (`color-mix(in srgb, var(--accent) 12%, var(--bg))`)
  over a new season key.
- `seasons.css` may declare `--season-*` properties only (also checked).
- New foreground/background pairs go into `check-contrast.mjs`, which measures all 10 theme × season combinations.
  WCAG 2.2 AAA is the gate for text and labels (7:1); non-text and graphics are 3:1 (AAA has no stricter level). A new
  colour is placed by moving its HSL **lightness only** (hue and saturation stay), the least amount that reaches 7:1 on every
  canvas it is drawn on, in every look it appears in.
- Check the result **visually** in a season, not only by ratio: shoot the ui gallery in all 10 looks before releasing.

CSS vars absent from `tokens.json` (`--mw-panel-*`, `--mw-font-*`, `--noise-*`, `--transition-*`,
`--font-size-*`, `--leading-*`, `--tracking-*`, `--font-weight-*`, `--duration-*`, `--ease-*`, `--z-*`, `--shadow-*`,
`--backdrop`, `--mw-content-*`) are intentionally CSS-only; the validator does not require them in JSON. The radius scale
(`xs`/`sm`/`md`/`lg`) and the spacing scale (including `4xs`) are mirrored and checked.

## Token architecture

### Layer 1: Palette ramps

- Functional primaries: `--mw-red-*`, `--mw-orange-*`, `--mw-yellow-*`, `--mw-green-*`, `--mw-blue-*`
  (the human-universal accents the roles resolve to; derived + tunable).
- Earth triad: `--mw-terracotta-*`, `--mw-moss-*`, `--mw-slate-*`.
- Legacy brand + secondary swatches: `--mw-oxblood-*`, `--mw-indigo-*`, `--mw-gold-*`, `--mw-pine-*`,
  `--mw-plum-*`, `--mw-copper-*` — retained, **not** used by roles (no gold/purple as identity).
- Warm neutrals: `--mw-neutral-000…950` (the canvas). Status ramps: `--mw-danger-*`, `--mw-ok-*`.

### Layer 2: Semantic / role tokens (`--bg`, `--accent`, `--warning`, `--focus-ring`, …)

What components use. Defined in `:root` (light) and `:root[data-theme="dark"]`. Interactive
roles use the seasonal-first fallback pattern; status roles (`--danger`, `--warning`, `--ok`,
`--info`) do not — they are per-theme only and must keep ≥ 7:1 (AAA) on that theme's `--bg` and
`--surface`. When adding a semantic token, add it to **both**
theme blocks (and, if seasonal, to all four seasons).

### Layer 3: Sacred-geometry scales (`--ratio-*`, `--font-size-*`, `--leading-*`, `--tracking-*`, `--space-*`)

Colour-agnostic, `calc()`-derived from `--ratio-phi`/`--ratio-phi-root` and a `--space-unit`. Nothing
is a magic number. `@meddleware/ui` components consume these for all type/spacing.

### Layer 4: Panel palettes (`--mw-panel-{dark,light}-*`)

Theme-independent by design (for `variant`-aware shell components). Do not put inside `[data-theme="dark"]`.
Each variant carries `bg/surface/text/muted/border` plus the status roles `ok/danger/info`, so status
text inside a panel stays legible whatever the page theme.
`AppHeader`, `AppSidebar` and `AppFooter` in `@meddleware/ui` use them through their `variant` prop.
Shape/type constants (`--mw-radius*`, `--mw-font-*`, `--mw-header-height`, `--mw-sidebar-width`) are fixed layout values that
the same layout components reuse.

### Layer 5: Chaos / motion (`--noise-*`, `--hero-offset`, `--gap-irregular`, `--transition-*`)

Controlled imperfection + human easing. Consumed by `@meddleware/ui` utilities (`.mw-noise`, etc.).

## Colour mode

Light is the default (`:root`). Dark activates on `:root[data-theme="dark"]` (or `:root.dark`, the root element only — a `.dark` class deeper in the tree no longer flips its subtree); seasons on
`:root[data-season="…"]` (independent, composable). `@meddleware/ui`'s `useColorMode` manages the
`data-theme` attribute + `localStorage`. No CSS `prefers-color-scheme` media query by design — the UI
layer bridges OS preference so the attribute is always explicit.

## Exports

The `package.json` `exports` map has four entries:

```json
{
  ".":             "./src/index.ts",   // JS/TS token tree
  "./tokens.css":  "./src/tokens.css", // CSS custom properties (required)
  "./seasons.css": "./src/seasons.css",// OPTIONAL seasonal overrides
  "./tokens.json": "./src/tokens.json" // raw JSON
}
```

Do not add a default/wildcard export path — consumers should import an explicit entry. `seasons.css`
is opt-in; not importing it means every role uses its primary light/dark fallback (silently).

`"sideEffects": ["*.css"]` tells bundlers not to tree-shake CSS-only imports. This must stay.

## Publishing

Published to both **npmjs** and **JSR** on `design-tokens-v*` git tags using OIDC — no long-lived secrets required.

- **npmjs**: npm trusted publishing (`id-token: write`). One-time setup: configure a trusted publisher on npmjs.com pointing at `meddleware-hq/web-foundation` and `npm-publish.yml` (the repository's root workflow publishes all seven packages, each from its own tag).
- **JSR**: the lockfile-pinned CLI, `npx --no-install jsr publish`, in its own job; it auto-detects the GitHub Actions OIDC environment. One-time setup: link the GitHub repository `meddleware-hq/web-foundation`, directory `packages/design-tokens`, to the JSR package in the JSR dashboard. CI runs `npx --no-install jsr publish --dry-run` on every push. JSR carries only `.` and `./tokens.json` (the `publish.include` list in `jsr.json`).

To release: bump `version` in both `package.json` **and** `jsr.json` (CI's `check:versions` fails when they differ — a stale `jsr.json` makes the JSR publish a silent no-op), add a CHANGELOG entry, commit, tag (`git tag design-tokens-v0.x.y`), push the tag.

Licence: 0BSD (`LICENSE`).

## Relationship with `@meddleware/ui`

`@meddleware/ui` (`workspace/packages/ui`) consumes this package as a peer — it imports `tokens.css` at its own entry and references the CSS vars in component styles. The two packages are versioned independently; a token change here does not require a UI package version bump unless the UI consumes a renamed or removed variable.

## What to avoid

- Do not name a semantic role after a colour (`--gold`, `--red-accent`) — roles are colour-agnostic.
- Do not reference legacy `--mw-oxblood/indigo/gold/plum/copper-*` from roles or new components; they
  are retained swatches only (the philosophy avoids gold/purple as identity).
- Do not reference `--mw-panel-*` inside the `[data-theme="dark"]` block — panel palettes are intentionally theme-independent.
- Do not `@property`-register the `--season-*` vars — they must fail silently when undefined.
- Do not put hardcoded magic numbers in the scales — derive from `--ratio-*` / `--space-unit` via `calc()`.
- Do not remove the `sideEffects` field from `package.json`.
- Do not add a build script — the no-build model is intentional and simplifies the publish pipeline.
- Keep `tokens.json` a flat, human-readable snapshot mirrored by `check:sync` (the JSON records the
  no-season resolved values; the scales are computed by the validator).

## Commands

```bash
npm ci && npm run check          # everything CI checks except type-check and lint
npm run type-check && npm run lint
npx --no-install jsr publish --dry-run   # add --allow-dirty with uncommitted changes
node scripts/check-contrast.mjs --table  # every pairing and its ratio
```

## Documentation rules (workspace documentation standard, D144)

Every file has a header and every declaration a TSDoc comment (private declarations included); comments say why. `node scripts/check-docs.mjs --report design-tokens` (in the workspace repository) is the gate. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Related

- The audit: [`docs/audit/design-tokens-audit.md`](docs/audit/design-tokens-audit.md).
- Open standards and extension points: [`docs/INTEROP.md`](docs/INTEROP.md).
- How to propose a change: [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Interoperability

- [docs/INTEROP.md](docs/INTEROP.md): the standards this project speaks, what is planned, where to extend it, and what proves each claim.
