/**
 * @packageDocumentation
 *
 * `@meddleware/design-tokens` — design tokens for the `@meddleware` UIs.
 *
 * ### Typical usage
 *
 * Import the CSS custom properties once at your application entry point:
 *
 * ```ts
 * import '@meddleware/design-tokens/tokens.css'
 * ```
 *
 * Then consume the semantic variables in your styles:
 *
 * ```css
 * .my-button {
 *   background: var(--accent);
 *   color: var(--accent-contrast);
 *   border-radius: var(--radius);
 * }
 * ```
 *
 * ### JavaScript / TypeScript consumers
 *
 * The JS exports expose the same values for tooling (Storybook, tests, generative
 * tooling, or non-CSS environments). They are never required at runtime by a
 * browser application — the CSS file is the source of truth.
 *
 * ```ts
 * import { semantic, neutral } from '@meddleware/design-tokens'
 *
 * console.log(semantic.light.accent) // '#86321d'
 * console.log(semantic.dark.accent)  // '#e79475'
 * ```
 *
 * ### Runtime support
 *
 * This entry ships TypeScript source (there is no build step) and imports `tokens.json` with an
 * import attribute (`with { type: 'json' }`), the form Node, Deno/JSR and bundlers all accept. Node
 * does not strip types for files under `node_modules`, so from npm use a bundler or a TS loader.
 * From JSR, Deno runs it directly and `npx jsr add` serves compiled JavaScript to Node. CSS cannot be
 * exported from JSR — use npm for `tokens.css` / `seasons.css`.
 *
 * @module
 */
import tokens from './tokens.json' with { type: 'json' }
import noticeData from './notice.json' with { type: 'json' }

/**
 * The three supported colour-mode states.
 *
 * - `'light'` — force light theme (set `data-theme="light"` on `<html>`, or omit the attribute).
 * - `'dark'`  — force dark theme (set `data-theme="dark"` on `<html>`).
 * - `'system'` — follow the OS preference via `prefers-color-scheme`; your component layer is
 *   responsible for reading `matchMedia('(prefers-color-scheme: dark)')` and toggling the attribute.
 */
export type ColorMode = 'light' | 'dark' | 'system'

/**
 * The complete design token tree, combining all sub-palettes.
 *
 * Prefer importing the individual named exports ({@link brand}, {@link semantic},
 * {@link neutral}) for narrower types and better tree-shaking. Use this only when
 * you need a single serialisable snapshot of every token value.
 */
export const designTokens = tokens

/**
 * Semantic colour tokens resolved per theme.
 *
 * Keys: `light` and `dark`. Each value is a flat map of every semantic colour role (`bg`, `surface`,
 * `lift`, `border`, `text`, `muted`, the interactive roles and their `-contrast` labels, the status
 * roles `danger` / `warning` / `ok` / `info`, `warning-text`, `highlight`, `focus-ring`) → resolved
 * hex with no season applied.
 *
 * These mirror the CSS custom properties (`--bg`, `--surface`, `--text`, etc.) defined
 * in `tokens.css`; `check:sync` fails when a role is missing or drifts. Draw warnings as text with
 * `warning-text`, never `warning` (a fill). They are useful in server-rendered or headless environments where
 * CSS variables are not available.
 *
 * @example
 * ```ts
 * import { semantic } from '@meddleware/design-tokens'
 * const bgColor = isDark ? semantic.dark.bg : semantic.light.bg
 * ```
 */
export const semantic = tokens.semantic

/**
 * Legacy brand ramps (theme-independent, fixed values) — `oxblood`, `indigo` and `gold`, each with
 * several lightness stops (e.g. `brand.oxblood[500]`).
 *
 * These are retained swatches only: no semantic role references them and new code should not. Use the
 * {@link semantic} roles for UI, or {@link primary} for a functional accent stop; reach for these only
 * for illustrations, data-vis or documentation swatches.
 *
 * @example
 * ```ts
 * import { brand } from '@meddleware/design-tokens'
 * brand.oxblood['500'] // '#5e1622'
 * ```
 */
export const brand = tokens.brand

/**
 * Functional primary + rainbow colour ramps (`red`, `orange`, `yellow`, `green`, `blue`).
 *
 * These are the human-universal accents the semantic roles (`--accent`, `--warning`, `--ok`,
 * `--info`, `--focus-ring`, …) resolve to. Prefer the semantic CSS roles in components; reach for
 * a specific primary stop only for illustrations/data-vis. Values are derived and tunable.
 *
 * @example
 * ```ts
 * import { primary } from '@meddleware/design-tokens'
 * primary.blue['500'] // '#1d6fe0'
 * ```
 */
export const primary = tokens.primary

/**
 * Sacred-geometry ratios. `phi` (φ ≈ 1.618) is the structural ratio; `phiRoot` (√φ ≈ 1.272) is the
 * finer type-scale step (two steps = one φ octave); `phiInv` is 1/φ. Mirrors the `--ratio-*` CSS
 * custom properties — use these when computing layout ratios in JS/tooling.
 */
export const ratio = tokens.ratio

/**
 * Spacing scale — Fibonacci multiples of a 0.25rem unit (`3xs`…`3xl`), plus `4xs`, a half-unit hairline. Mirrors the `--space-*` CSS
 * custom properties. Prefer the CSS tokens in styles; these are for tooling/JS-driven layout.
 */
export const space = tokens.space

/**
 * Warm neutral scale (theme-independent, fixed values).
 *
 * Steps: `000` (white) through `950` (near-black), intentionally warm-toned so the canvas
 * recedes behind the functional accents. Prefer the semantic tokens
 * (`--text`, `--muted`, `--bg`, `--surface`, `--border`) in components; reach for
 * these only when you need a specific neutral stop (e.g. for shadows or illustrations).
 *
 * @example
 * ```ts
 * import { neutral } from '@meddleware/design-tokens'
 * const shadowColor = neutral['700'] // '#332c29'
 * ```
 */
export const neutral = tokens.neutral

/**
 * Secondary swatches (`pine`, `plum`, `copper`, the `-500` stops). Retained swatches, like {@link brand};
 * no semantic role uses them.
 */
export const secondary = tokens.secondary

/**
 * Status ramp stops (`danger`, `ok`): the legacy `--mw-danger-500` and `--mw-ok-500` ramp values.
 *
 * @deprecated These are ramp swatches, not the role values: `status.ok` (`#1c5e4a`) differs from the
 * `--ok` role (`#177542`). Read `semantic.light.ok` / `semantic.dark.ok` (and `danger`) instead.
 */
export const status = tokens.status

/**
 * Corner radii (`xs`, `sm`, `md`, `lg`), mirroring `--mw-radius-xs`, `--mw-radius-sm`, `--mw-radius` and `--mw-radius-lg`
 * (the `--radius-*` role aliases resolve to these).
 */
export const radius = tokens.radius

/**
 * The footer notice data (`notice.json`): the rights marks (geometry, label, legal document), the named rights statements,
 * the operating company's identity with its trading-disclosure sentence, and the contact addresses. `@meddleware/ui`
 * `CopyrightLine` and the Link in Bio renderer both read it, so the notice is defined once.
 *
 * @example
 * ```ts
 * import { notice } from '@meddleware/design-tokens'
 * notice.entity.disclosure // 'Meddleware is a trading name of Meddleware Ltd, …'
 * notice.contacts.privacy  // 'privacy@meddleware.co.uk'
 * ```
 */
export const notice = noticeData

/**
 * Default export — the complete token tree.
 *
 * Equivalent to {@link designTokens}. Named exports are preferred for most consumers.
 */
export default tokens
