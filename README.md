# Layui × daisyUI

Layui 的浏览器原生 ES Modules 实验分支。保留 Layui JavaScript API，组件视觉层整体采用 daisyUI 5 与原生 HTML。

**无需 Node.js、npm、node_modules、构建工具或编译步骤。** 浏览器通过 `type="module"` 和 `importmap` 直接加载源码。

## 在线展示

GitHub Pages：在仓库设置 Pages 指向此分支根目录后，直接访问站点即可。

## 本地运行

在仓库根目录启动静态 HTTP 服务：

```sh
python -m http.server 8000
```

打开：

- 组件展示页：`http://localhost:8000/`
- 最小使用示例：`http://localhost:8000/examples/native/`

请使用 HTTP，不要通过 `file://` 打开。

## 直接使用

页面引入 daisyUI、Tailwind 浏览器运行时和 importmap：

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
  import { form, layer, table } from "./src/index.js";
  form.render();
</script>
```

## 文档

- [使用说明](./docs/daisyui-usage.md)
- [迁移与架构说明](./docs/daisyui-migration.md)

## 许可

[MIT](./LICENSE)
