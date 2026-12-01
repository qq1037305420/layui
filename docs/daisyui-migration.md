# Layui + daisyUI migration

## Goal

Replace the built-in visual layer of every Layui component with daisyUI/Tailwind
styling while preserving the existing public JavaScript API and component
behavior. The migration is additive until compatibility and visual parity are
verified; the default `main` branch and legacy stylesheet remain untouched.

## Architecture

- Keep `src/core/**`, component public methods, events, options, lifecycle,
  data handling, validation, upload, and table behavior as the compatibility
  contract.
- Introduce an opt-in stylesheet entry at `src/css/daisyui.css`, built
  independently as `dist/css/daisyui.css`.
- Migrate component render templates to semantic daisyUI classes in small
  groups, retaining Layui structural/data attributes and selectors required
  by existing behavior.
- Do not remove legacy styles or selectors until the corresponding component
  passes API, interaction, accessibility, and visual regression tests.
- Components requiring behavior not supplied by daisyUI (date/time picker,
  tree, transfer, upload, table data operations, color picker, layer lifecycle)
  retain or receive dedicated JavaScript behavior; daisyUI supplies their
  visual primitives.

## Compatibility rules

1. Preserve module exports, method signatures, event names, callback order,
   configuration keys, DOM data attributes, and documented return values.
2. Keep stable Layui classes used as JS hooks. Add daisyUI classes alongside
   them rather than renaming hooks.
3. Keep the existing CSS entry and build untouched during migration.
4. Add tests for each component before removing its old visual implementation.
5. Avoid a global Tailwind preflight reset from leaking into host applications;
   review/reset strategy before declaring the theme production-ready.

## Migration order

1. Build/tooling and opt-in theme entry.
2. Shared primitives: buttons, inputs, select, checkbox, radio, badges,
   alerts, loading and popup primitives.
3. Form, tabs, menu/navigation, breadcrumb, collapse and progress.
4. Layer/dialog, dropdown, pagination and carousel.
5. Table/tree table, tree, transfer, upload and date/color pickers.
6. Remaining components, visual regression coverage, documentation and release.

## Status

- [x] Create isolated feature branch.
- [x] Add opt-in daisyUI stylesheet entry and dedicated PostCSS config.
- [ ] Install dependencies and verify the dedicated CSS build in CI.
- [ ] Add component compatibility and visual parity tests.
- [ ] Migrate all component templates and styles.
- [ ] Publish migration and usage documentation.
