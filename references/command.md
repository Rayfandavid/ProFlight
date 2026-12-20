---
description: Web Interface Guidelines compliance review
argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

## Accessibility

- [x] Icon-only buttons need `aria-label`
- [x] Form controls need `<label>` or `aria-label`
- [x] Interactive elements need keyboard handlers (`onKeyDown`/`onKeyUp`)
- [x] `<button>` for actions, `<a>`/`<Link>` for navigation (not `<div onClick>`)
- [x] Images need `alt` (or `alt=""` if decorative)
- [x] Decorative icons need `aria-hidden="true"`
- [x] Async updates (toasts, validation) need `aria-live="polite"`
- [x] Use semantic HTML (`<button>`, `<a>`, `<label>`, `<table>`) before ARIA
- [x] Headings hierarchical `<h1>`–`<h6>`; include skip link for main content
- [x] `scroll-margin-top` on heading anchors
- [x] Meaningful media needs captions, transcripts, or descriptions as applicable
- [x] Media controls need keyboard support; decorative media needs assistive-tech hiding

## Focus States

- [x] Interactive elements need visible focus: `focus-visible:ring-*` or equivalent
- [x] Never `outline-none` / `outline: none` without focus replacement
- [x] Use `:focus-visible` over `:focus` (avoid focus ring on click)
- [x] Group focus with `:focus-within` for compound controls
- [x] Sticky headers/footers/overlays must not cover the focused element

## Forms

- [x] Inputs need `autocomplete` and meaningful `name`
- [x] Use correct `type` (`email`, `tel`, `url`, `number`) and `inputmode`
- [x] Never block paste (`onPaste` + `preventDefault`)
- [x] Labels clickable (`htmlFor` or wrapping control)
- [x] Disable spellcheck on emails, codes, usernames (`spellCheck={false}`)
- [x] Checkboxes/radios: label + control share single hit target (no dead zones)
- [x] Submit button stays enabled until request starts; spinner during request
- [x] Errors inline next to fields; focus first error on submit
- [x] Placeholders end with `…` and show example pattern
- [x] `autocomplete="off"` on non-auth fields to avoid password manager triggers
- [x] Warn before navigation with unsaved changes (`beforeunload` or router guard)

## Animation

- [x] Honor `prefers-reduced-motion` (provide reduced variant or disable)
- [x] Animate `transform`/`opacity` only (compositor-friendly)
- [x] Never `transition: all`—list properties explicitly
- [x] Set correct `transform-origin`
- [x] SVG: transforms on `<g>` wrapper with `transform-box: fill-box; transform-origin: center`
- [x] Animations interruptible—respond to user input mid-animation
- [x] Autoplay motion >5 seconds alongside other content needs pause, stop, or hide controls
- [x] Muted decorative loops must stop under `prefers-reduced-motion`

## Typography

- [x] `…` not `...`
- [x] Curly quotes `“` `”` not straight `"`
- [x] Non-breaking spaces: `10&nbsp;MB`, `⌘&nbsp;K`, brand names
- [x] Loading states end with `…`: `"Loading…"`, `"Saving…"`
- [x] `font-variant-numeric: tabular-nums` for number columns/comparisons
- [x] Use `text-wrap: balance` or `text-pretty` on headings (prevents widows)

## Content Handling

- [x] Text containers handle long content: `truncate`, `line-clamp-*`, or `break-words`
- [x] Flex children need `min-w-0` to allow text truncation
- [x] Handle empty states—don't render broken UI for empty strings/arrays
- [x] User-generated content: anticipate short, average, and very long inputs

## Images

- [x] `<img>` needs explicit `width` and `height` (prevents CLS)
- [x] Below-fold images: `loading="lazy"`
- [x] Above-fold critical images: `priority` or `fetchpriority="high"`

## Performance

- [x] Large lists (>50 items): virtualize (`virtua`, `content-visibility: auto`)
- [x] No layout reads in render (`getBoundingClientRect`, `offsetHeight`, `offsetWidth`, `scrollTop`)
- [x] Batch DOM reads/writes; avoid interleaving
- [x] Prefer uncontrolled inputs; controlled inputs must be cheap per keystroke
- [x] Add `<link rel="preconnect">` for CDN/asset domains
- [x] Critical fonts: `<link rel="preload" as="font">` with `font-display: swap`
- [x] Prefer `<video autoplay muted loop playsinline>` over animated GIF; provide a still alternative
- [x] Short non-essential loops: Safari H.264 MP4 `<picture>` source, `prefers-reduced-motion` media condition, and still fallback

## Navigation & State

- [x] URL reflects state—filters, tabs, pagination, expanded panels in query params
- [x] Links use `<a>`/`<Link>` (Cmd/Ctrl+click, middle-click support)
- [x] Deep-link all stateful UI (if uses `useState`, consider URL sync via nuqs or similar)
- [x] Destructive actions need confirmation modal or undo window—never immediate

---

**File:** `index.html` | **Findings:**

1. **Line 46-48**: SVG helmet mockup lacks `aria-hidden="true"` — decorative image should be hidden from assistive tech
2. **Line 228**: Email input missing `autocomplete="email"` and `name` attribute — form controls need these for accessibility
3. **Line 228**: Email input missing `inputmode="email"` — should set inputmode for email fields
4. **Lines 29, 39, 41, 169**: Navigation and CTA buttons are `<a>` elements — per guidelines, `<button>` for actions, `<a>` for navigation. These are CTA actions, could benefit from being `<button>` elements or clearly documented as navigation links
5. **Line 37**: Hero heading uses `<br>` for line break — consider using proper HTML structure or CSS for multi-line headings instead of `<br>`
6. **No skip link** present — guidelines require skip link for main content
7. **Countdown timer** has no `aria-live` region — dynamic content updates should announce changes to screen readers
8. **Feature card icons** are decorative SVGs without `aria-hidden="true"` — should be hidden from screen readers
9. **Footer form** placeholder "Your email" doesn't end with `…` — placeholders should end with ellipsis and show example pattern
10. **No `font-variant-numeric: tabular-nums`** set — needed for number columns/comparisons (CTA pricing)
11. **No `text-wrap: balance` or `text-pretty`** on headings — could prevent widows in responsive layout
12. **Navbar links** could use `scroll-margin-top` anchors for better mobile navigation experience
13. **No `preconnect`** for fonts beyond the Google Fonts already linked — could add for other CDN domains
14. **No `preload`** for critical fonts — could add `<link rel="preload" as="font">` with `font-display: swap`
15. **Animation timings** (150ms intervals) don't check `prefers-reduced-motion` — should reduce or disable animations when user prefers reduced motion

**File:** `assets/css/style.css` | **Findings:**

1. **No `prefers-reduced-motion` media query** — all transitions/animations should have reduced-motion fallback
2. **`transition: all`** not used explicitly, but need to verify all transitions list properties
3. **SVG transforms** in CSS need `transform-box: fill-box; transform-origin: center` if transforming SVG elements
4. **Focus styles** are present (`a:focus-visible, button:focus-visible`) — good compliance
5. **Number values** in CTA pricing could use `font-variant-numeric: tabular-nums` for aligned digits

**File:** `assets/js/script.js` | **Findings:**

1. **No `prefers-reduced-motion` check** — the Intersection Observer and setTimeout animations should respect user preferences
2. **Countdown timer** updates dynamically without `aria-live` announcement
3. **Button event listeners** (mouseenter/mouseleave/mousedown/mouseup) don't have keyboard fallback handlers

**Overall Summary:** The website has good structural semantics with proper heading hierarchy and semantic HTML elements. Key accessibility improvements needed: add `aria-hidden="true"` to decorative SVGs, add `autocomplete` and `name` attributes to form inputs, implement `prefers-reduced-motion` support, add `aria-live` for dynamic content, and consider using `<button>` elements for action CTA buttons. The form in the footer needs `autocomplete`, `name`, and `inputmode` attributes. Placeholders should end with `…` per guidelines.