# Using the experimental daisyUI theme

The daisyUI theme is an opt-in build and does not replace the default Layui
stylesheet yet.

After installing dependencies and building:

```sh
npm run build:css:daisyui
```

Load the generated theme after the Layui JavaScript bundle:

```html
<link rel="stylesheet" href="dist/css/daisyui.css">
```

This entry is experimental. Component-level compatibility is being migrated
incrementally; use the existing `layui.css` for production until the migration
checklist and visual regression tests are complete.
