# Native browser usage

Layui is loaded as source ES modules. There is no bundler or local compilation
step. Serve the repository root over HTTP (browser modules and import maps are
not loaded reliably from `file://` URLs):

```sh
npm run dev
```

Open [examples/native/](../examples/native/) for the minimal form example or
[the component showcase](../index.html) for the full interactive gallery.

## CDN and import map

Load the daisyUI component stylesheet once, then the Tailwind browser utility
runtime and Layui's small stylesheet. The two bare module dependencies are
resolved with an import map:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daisyui@5" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<link rel="stylesheet" href="../../src/css/index.css" />

<script type="importmap">
{
  "imports": {
    "jquery": "https://code.jquery.com/jquery-4.0.0.module.min.js",
    "@floating-ui/dom": "https://cdn.jsdelivr.net/npm/@floating-ui/dom@1.7.6/+esm"
  }
}
</script>

<script type="module">
  import { form } from "../../src/index.js";
  form.render();
</script>
```

The daisyUI 5 component stylesheet is precompiled and served from jsDelivr.
Tailwind's browser runtime discovers utility classes in the page, so this setup
has no local CLI, Rollup, PostCSS or output bundle. The browser runtime is a
demo/development convenience, not a production build pipeline; for production,
replace its utility layer with a precompiled stylesheet while keeping these ESM
modules unchanged. Pin or self-host CDN assets and dependencies according to
your CSP policy.

## Native form controls

Use standard HTML controls inside `.lay-form`. The public form API handles
validation, values and events; the renderer adds daisyUI component classes to
the native elements without generating replacement widgets.

```html
<form class="lay-form" lay-filter="profile">
  <label>
    <span>Name</span>
    <input name="name" type="text" lay-verify="required" />
  </label>
  <label>
    <span>Email</span>
    <input name="email" type="email" lay-verify="required|email" />
  </label>
  <label>
    <span>Role</span>
    <select name="role">
      <option value="designer">Designer</option>
      <option value="developer">Developer</option>
    </select>
  </label>
  <button type="submit">Save</button>
</form>
```
