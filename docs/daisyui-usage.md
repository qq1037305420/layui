# Native browser usage

Layui is loaded as source ES modules. No bundler or compilation step is needed.

## Example

Serve the repository root over HTTP (ES modules and import maps are not loaded
reliably from `file://` URLs):

```sh
npm run dev
```

Open [examples/native/](../examples/native/).

The example uses an import map to resolve Layui's bare dependencies and imports
the source entry directly:

```html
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

The daisyUI 5 stylesheet is precompiled and served from jsDelivr. This avoids
the Tailwind Play CDN runtime and avoids a local CSS compilation step. For
production deployments, self-host or pin the daisyUI CSS version and the two
ES module dependencies according to your own CDN and CSP policy.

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
