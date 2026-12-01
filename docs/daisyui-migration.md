# Layui native ESM + daisyUI rewrite

## Direction

The UI layer is being replaced, not adapted. New component implementations
create native HTML and daisyUI component structures directly. Old Layui widget
markup and CSS are not the target rendering layer.

The public Layui JavaScript API remains the compatibility boundary: exported
names, major method signatures, configuration keys, event names, callbacks and
return-value semantics are retained where practical. This does not mean the old
DOM structure, CSS selectors, skins or visual behaviors are kept.

## Runtime architecture

- Browser-native ES modules loaded from `src/index.js`.
- Consumers use `<script type="module">` and an `importmap` for bare imports.
- daisyUI 5 is loaded from its precompiled no-build CDN stylesheet.
- The package ships source modules and CSS directly; no Rollup, PostCSS,
  Tailwind CLI or `dist/` bundle is generated.
- The legacy widget styles are no longer imported by the new CSS entry.
- Native form controls stay native; the form module does not build proxy select,
  checkbox or radio widgets.

## Compatibility boundary

Keep Layui JavaScript API contracts where possible, including `form.render()`,
`form.val()`, `form.getValue()`, `form.verify()`, `form.validate()` and
`form.on()`. The appearance and DOM contract are intentionally replaced.
Applications that depended on undocumented `.lay-*` widget markup or CSS
selectors must move to daisyUI classes and native HTML.

## Component rewrite order

1. Forms and shared native controls.
2. Dialog/layer, dropdown and popup.
3. Buttons, menus, navigation, tabs and breadcrumbs.
4. Pagination, progress, rate, slider and carousel.
5. Table and tree table.
6. Tree, transfer and upload.
7. Date/time picker, color picker and remaining components.

Every component is rewritten around daisyUI classes and native browser
interaction. Features daisyUI does not implement (data operations, file upload,
date calculations, tree state, sorting, filtering, pagination and positioning)
remain JavaScript responsibilities.

## Status

- [x] Isolated feature branch.
- [x] Replace bundle entry with native ESM package exports.
- [x] Remove compilation scripts from the package workflow.
- [x] Add no-build daisyUI stylesheet entry.
- [x] Replace the legacy form widget renderer with native controls.
- [ ] Rewrite the remaining component modules and templates.
- [ ] Add browser-level API and interaction tests.
- [ ] Verify the full example page in supported browsers.
