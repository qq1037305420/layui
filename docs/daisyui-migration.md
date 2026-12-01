# Layui native ESM + daisyUI rewrite

## Direction

The UI layer is replaced, not adapted. Component implementations render native
HTML and daisyUI component structures directly. Legacy Layui widget markup,
icon fonts, skin selectors and widget CSS are not the target rendering layer.

The public Layui JavaScript API remains the compatibility boundary: exported
names, major method signatures, configuration keys, event names, callbacks and
return-value semantics are retained where practical. The old DOM structure and
CSS selector contract are intentionally not retained.

Visual design tokens (colors, typography, radii, borders, shadows and themes)
are owned exclusively by daisyUI. Layui does not define a parallel token layer.
Its small stylesheet contains only component-specific layout and behavior
refinements that daisyUI does not provide.

## Runtime architecture

- Browser-native ES modules loaded from `src/index.js`.
- Consumers use `<script type="module">` and an `importmap` for bare imports.
- daisyUI 5 is loaded from its precompiled CDN stylesheet and owns the visual
  theme and design-token system.
- Tailwind utility classes are supplied by the browser runtime for the no-build
  demo; consumers can substitute a precompiled utility stylesheet in production.
- Package exports point at source modules and CSS; no Rollup, PostCSS,
  Tailwind CLI or `dist/` bundle is generated.
- `src/css/index.css` imports only component-specific layout refinements; the
  daisyUI CDN stylesheet is not fetched twice.
- Native form controls remain the source of truth; no proxy selects, checkboxes
  or radio widgets are created.

## Compatibility boundary

Keep Layui JavaScript API contracts where possible, including `form.render()`,
`form.val()`, `form.getValue()`, `form.verify()`, `form.validate()` and
`form.on()`. Data operations that are not provided by daisyUI (upload,
sorting, filtering, tree state, pagination and positioning) remain JavaScript
responsibilities. Applications that depended on undocumented `.lay-*` widget
markup or CSS selectors must move to daisyUI classes and native HTML.

## Component conversion

All exported UI component modules in `src/components` now render using native
HTML controls/semantics and daisyUI classes. That includes layer/popup/dropdown,
form, menu/navigation/breadcrumb/collapse/tabs, pagination, table/tree-table,
tree/transfer/upload, date and color pickers, progress/rate/slider/carousel,
flow/floatbar and code display. Popup positioning still uses Floating UI; that
is behavior, not a legacy widget rendering dependency.

## Verification status

- [x] Work isolated on `feat/daisyui-adapter`; `main` is not the target branch.
- [x] ESM package entry and source exports.
- [x] No build/bundle script or Rollup/PostCSS/Tailwind CLI dependency.
- [x] Browser import map for `jquery` and `@floating-ui/dom` documented.
- [x] Component renderers converted to native HTML and daisyUI structures.
- [x] No-build example and GitHub Pages showcase source added.
- [ ] Automated CI run on this branch.
- [ ] Browser-level interaction coverage and cross-browser visual review.

A green lint/unit workflow is necessary but not sufficient to prove full
behavioral compatibility. The existing Jest suite is small, so API parity must
continue to be validated against the original Layui examples and downstream use.
