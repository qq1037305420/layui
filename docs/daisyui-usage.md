# 原生浏览器使用

Layui 以浏览器原生 ES Modules 运行，不需要 Node.js、npm、node_modules 或构建步骤。

## 本地预览

在仓库根目录启动任意静态 HTTP 服务，例如：

```sh
python -m http.server 8000
```

打开 `http://localhost:8000/` 查看完整组件展台，或访问
`http://localhost:8000/examples/native/` 查看最小表单示例。

请通过 HTTP 服务访问，不要使用 `file://`。

## CDN 与 importmap

页面引入 daisyUI 5、Tailwind 浏览器运行时及 Layui 样式，再通过 importmap
解析两个外部模块依赖：

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/daisyui@5" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
<link rel="stylesheet" href="./src/css/index.css" />

<script type="importmap">
{
  "imports": {
    "jquery": "https://code.jquery.com/jquery-4.0.0.module.min.js",
    "@floating-ui/dom": "https://cdn.jsdelivr.net/npm/@floating-ui/dom@1.7.6/+esm"
  }
}
</script>

<script type="module">
  import { form } from "./src/index.js";
  form.render();
</script>
```

daisyUI 提供组件样式，Tailwind 浏览器运行时为示例页提供 utility classes。
生产环境可自行固定或托管 CDN 资源，并替换为预编译的 utility stylesheet；
Layui 的 ES Modules 源码无需改变。

## 原生表单

在 `.lay-form` 中使用标准 HTML 控件，表单 API 负责校验、取值与事件：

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
