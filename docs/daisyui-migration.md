# Layui native ESM + daisyUI rewrite

## Direction

The UI layer is replaced, not adapted. Component implementations render native
HTML and daisyUI component structures directly. Legacy Layui widget markup,
icon fonts, skin selectors and widget CSS are not the target rendering layer.

The public Layui JavaScript API remains the compatibility boundary: exported
names, major method signatures, configuration keys, event names, callbacks and
return-value semantics are retained where practical. The old DOM structure and
CSS selector contract are intentionally not retained.

Visual design tokens and component styling are owned exclusively by daisyUI.
Layui does not define a parallel design-token layer or component stylesheet.
Component-specific layout uses daisyUI component classes and Tailwind utilities.

## Runtime architecture

- Browser-native ES modules loaded from `src/index.js`.
- Consumers use `<script type="module">` and an `importmap` for bare imports.
- daisyUI 5 is loaded from its precompiled CDN stylesheet and owns the visual
  theme and design-token system.
- Tailwind utility classes are supplied by the browser runtime for the no-build
  demo; consumers can substitute a precompiled utility stylesheet in production.
- Source modules are imported directly by browser URLs; no package manager,
  bundler, PostCSS, Tailwind CLI or `dist/` bundle is required.
- No Layui stylesheet is required; the host page loads daisyUI and Tailwind utilities.
- Native form controls remain the source of truth; no proxy selects, checkboxes
  or radio widgets are created.

## Compatibility boundary

Keep Layui JavaScript API contracts where possible, including `form.render()`,
`form.val()`, `form.getValue()`, `form.verify()`, `form.validate()` and
`form.on()`. Data operations that are not provided by daisyUI (upload, sorting, filtering,
tree state and pagination) remain JavaScript responsibilities. Overlay rendering
uses the native Popover API and CSS Anchor Positioning with daisyUI dropdown
classes; JavaScript manages Layui API lifecycle and data callbacks. CSS Anchor
Positioning is currently available in Chromium-based browsers; other browsers
use the native Popover fallback placement centered in the viewport. Applications
that depended on undocumented `.lay-*` widget markup or CSS selectors must move
to daisyUI classes and native HTML.

## Component conversion

All exported UI component modules in `src/components` now render using native
HTML controls/semantics and daisyUI classes. That includes layer/popup/dropdown,
form, menu/navigation/breadcrumb/collapse/tabs, pagination, table/tree-table,
tree/transfer/upload, date and color pickers, progress/rate/slider/carousel,
flow/floatbar and code display. Popups use the browser Popover API, CSS Anchor
Positioning and daisyUI dropdown styles rather than a third-party positioning
engine.

## Verification status

- [x] Work isolated on `feat/daisyui-adapter`; `main` is not the target branch.
- [x] Browser ESM entry and direct source imports.
- [x] No build/bundle script or Rollup/PostCSS/Tailwind CLI dependency.
- [x] Browser import map for `jquery` documented; no positioning dependency is required.
- [x] Component renderers converted to native HTML and daisyUI structures.
- [x] No-build example and GitHub Pages showcase source added.
- [ ] Browser-level interaction coverage and cross-browser visual review.

API parity should continue to be validated against real browser usage and downstream applications.
