# 原生浏览器使用

Layui 以浏览器原生 ES Modules 运行，不需要 Node.js、npm、node_modules 或构建步骤。

## 本地预览

在仓库根目录启动任意静态 HTTP 服务，例如：

```sh
python -m http.server 8000
```

打开 `http://localhost:8000/docs/` 查看组件展台，或访问
`http://localhost:8000/docs/components/form.html` 查看独立表单示例。

请通过 HTTP 服务访问，不要使用 `file://`。

## CDN 与 importmap

页面引入 daisyUI 5 与 Tailwind 浏览器运行时，再通过 importmap
解析 jQuery 这一项外部模块依赖：

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daisyui@5" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>

<script type="importmap">
{
  "imports": {
    "jquery": "https://code.jquery.com/jquery-4.0.0.module.min.js"
  }
}
</script>

<script type="module">
  import { form } from "./src/index.js";
  form.render();
</script>
```

daisyUI 提供组件样式，Tailwind 浏览器运行时为示例页提供 utility classes。Layui 不附带或覆盖任何组件 CSS。
生产环境可自行固定或托管 CDN 资源，并替换为预编译的 utility stylesheet；
Layui 的 ES Modules 源码无需改变。

## 原生表单

在 ``data-component="form"`` 中使用标准 HTML 控件，表单 API 负责校验、取值与事件：

```html
<form data-component="form" lay-filter="profile" class="space-y-4">
  <fieldset class="fieldset">
    <legend class="fieldset-legend">Profile</legend>
    <label class="label" for="profile-name">Name</label>
    <input id="profile-name" class="input w-full" name="name" type="text" lay-verify="required" />
    <label class="label" for="profile-email">Email</label>
    <input id="profile-email" class="input w-full" name="email" type="email" lay-verify="required|email" />
    <label class="label" for="profile-role">Role</label>
    <select id="profile-role" class="select w-full" name="role">
      <option value="designer">Designer</option>
      <option value="developer">Developer</option>
    </select>
  </fieldset>
  <button class="btn btn-primary" type="submit">Save</button>
</form>
```
