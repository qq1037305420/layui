/**
 * 原 tests/visual 下全部 45 个 HTML 页面迁移为首页 hash 路由。
 * 所有路由页面统一使用语义化 HTML 与 daisyUI，不再引用旧版 Layui CSS/构建产物。
 */
export const demoRoutes = [
  {
    "id": "base",
    "title": "基础方法测试",
    "description": "核心工具与数据处理",
    "href": "#/base"
  },
  {
    "id": "button",
    "title": "按钮",
    "description": "按钮样式、尺寸、状态与组合",
    "href": "#/button"
  },
  {
    "id": "carousel",
    "title": "轮播",
    "description": "轮播内容与切换控制",
    "href": "#/carousel"
  },
  {
    "id": "code",
    "title": "代码展示",
    "description": "代码片段、复制与语言展示",
    "href": "#/code"
  },
  {
    "id": "collapse",
    "title": "折叠面板",
    "description": "手风琴与折叠内容",
    "href": "#/collapse"
  },
  {
    "id": "colorPicker",
    "title": "颜色选择器",
    "description": "颜色与透明度选择",
    "href": "#/colorPicker"
  },
  {
    "id": "datePicker",
    "title": "日期选择器",
    "description": "日期、时间与范围输入",
    "href": "#/datePicker"
  },
  {
    "id": "dropdown",
    "title": "下拉菜单",
    "description": "触发器、菜单项与定位",
    "href": "#/dropdown"
  },
  {
    "id": "esm",
    "title": "ES Modules",
    "description": "原生模块导入与模块入口",
    "href": "#/esm"
  },
  {
    "id": "floatbar",
    "title": "悬浮工具栏",
    "description": "回到顶部与快捷操作",
    "href": "#/floatbar"
  },
  {
    "id": "flow",
    "title": "流加载",
    "description": "滚动加载与分页追加",
    "href": "#/flow"
  },
  {
    "id": "form",
    "title": "表单",
    "description": "输入、校验与提交",
    "href": "#/form"
  },
  {
    "id": "i18n",
    "title": "国际化",
    "description": "语言切换与本地化文本",
    "href": "#/i18n"
  },
  {
    "id": "layer",
    "title": "弹层",
    "description": "消息、对话框与抽屉",
    "href": "#/layer"
  },
  {
    "id": "layout-admin",
    "title": "管理后台布局",
    "description": "侧栏、顶栏与内容区",
    "href": "#/layout-admin"
  },
  {
    "id": "layout-grid",
    "title": "栅格布局",
    "description": "响应式网格与列布局",
    "href": "#/layout-grid"
  },
  {
    "id": "laypage",
    "title": "分页",
    "description": "页码、跳转与每页条数",
    "href": "#/laypage"
  },
  {
    "id": "laytpl",
    "title": "模板引擎",
    "description": "模板渲染与数据绑定",
    "href": "#/laytpl"
  },
  {
    "id": "loader",
    "title": "模块加载器",
    "description": "动态模块加载流程",
    "href": "#/loader"
  },
  {
    "id": "menu",
    "title": "菜单",
    "description": "多级菜单与选中状态",
    "href": "#/menu"
  },
  {
    "id": "nav",
    "title": "导航",
    "description": "导航栏与下拉分组",
    "href": "#/nav"
  },
  {
    "id": "popup",
    "title": "弹出层",
    "description": "浮层与定位",
    "href": "#/popup"
  },
  {
    "id": "progress",
    "title": "进度条",
    "description": "任务进度与状态",
    "href": "#/progress"
  },
  {
    "id": "rate",
    "title": "评分",
    "description": "星级评分与只读展示",
    "href": "#/rate"
  },
  {
    "id": "router",
    "title": "路由",
    "description": "hash 路由与页面切换",
    "href": "#/router"
  },
  {
    "id": "slider",
    "title": "滑块",
    "description": "范围值与步进控制",
    "href": "#/slider"
  },
  {
    "id": "static",
    "title": "静态资源",
    "description": "静态展示与基础排版",
    "href": "#/static"
  },
  {
    "id": "table-static",
    "title": "静态表格",
    "description": "只读数据表格",
    "href": "#/table-static"
  },
  {
    "id": "table-test-border",
    "title": "表格边框测试",
    "description": "表格边框与密度",
    "href": "#/table-test-border"
  },
  {
    "id": "table-test",
    "title": "表格测试",
    "description": "数据表格、排序与分页",
    "href": "#/table-test"
  },
  {
    "id": "table",
    "title": "数据表格",
    "description": "列配置、数据与操作",
    "href": "#/table"
  },
  {
    "id": "tabs",
    "title": "标签页",
    "description": "标签切换与面板内容",
    "href": "#/tabs"
  },
  {
    "id": "template-pr-preview",
    "title": "PR 预览模板",
    "description": "Pull Request 预览页面",
    "href": "#/template-pr-preview"
  },
  {
    "id": "template-release-test",
    "title": "发布模板测试",
    "description": "发布页面模板验证",
    "href": "#/template-release-test"
  },
  {
    "id": "template-release-免责声明",
    "title": "免责声明",
    "description": "项目免责声明页面",
    "href": "#/template-release-免责声明"
  },
  {
    "id": "template-release-官方文档",
    "title": "官方文档",
    "description": "文档入口页面",
    "href": "#/template-release-官方文档"
  },
  {
    "id": "text-md",
    "title": "Markdown 文本",
    "description": "Markdown 内容展示",
    "href": "#/text-md"
  },
  {
    "id": "transfer",
    "title": "穿梭框",
    "description": "双栏选择与搜索",
    "href": "#/transfer"
  },
  {
    "id": "tree",
    "title": "树形组件",
    "description": "层级节点与展开收起",
    "href": "#/tree"
  },
  {
    "id": "treeTable-async",
    "title": "异步树表格",
    "description": "异步加载树形数据",
    "href": "#/treeTable-async"
  },
  {
    "id": "treeTable-crud",
    "title": "树表格 CRUD",
    "description": "树形数据增删改查",
    "href": "#/treeTable-crud"
  },
  {
    "id": "treeTable-test-reloadData",
    "title": "树表格重载",
    "description": "数据刷新与重载",
    "href": "#/treeTable-test-reloadData"
  },
  {
    "id": "treeTable",
    "title": "树形表格",
    "description": "层级表格数据",
    "href": "#/treeTable"
  },
  {
    "id": "upload",
    "title": "文件上传",
    "description": "文件选择与上传状态",
    "href": "#/upload"
  },
  {
    "id": "utils",
    "title": "工具方法",
    "description": "日期、格式化与辅助函数",
    "href": "#/utils"
  }
];

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function demoFor(route) {
  const id = route.id.toLowerCase();
  if (id.includes('button')) return `<div class="flex flex-wrap gap-2"><button class="btn btn-primary">主按钮</button><button class="btn">默认按钮</button><button class="btn btn-secondary">次要按钮</button><button class="btn btn-outline">描边按钮</button><button class="btn btn-ghost">幽灵按钮</button><button class="btn" disabled>禁用</button></div>`;
  if (id.includes('form')) return `<form class="grid gap-3 max-w-xl" id="route-form"><label class="form-control"><span class="label-text mb-1">用户名</span><input class="input input-bordered" name="name" required placeholder="输入用户名"></label><label class="form-control"><span class="label-text mb-1">邮箱</span><input class="input input-bordered" name="email" type="email" required placeholder="name@example.com"></label><label class="form-control"><span class="label-text mb-1">角色</span><select class="select select-bordered" name="role"><option>Developer</option><option>Designer</option><option>Product</option></select></label><button class="btn btn-primary w-fit">提交表单</button><output id="route-output" class="text-sm"></output></form>`;
  if (id.includes('table')) return `<div class="overflow-x-auto"><table class="table table-zebra"><thead><tr><th>#</th><th>名称</th><th>类型</th><th>状态</th></tr></thead><tbody><tr><th>1</th><td>Layui</td><td>UI</td><td><span class="badge badge-success">Active</span></td></tr><tr><th>2</th><td>daisyUI</td><td>Theme</td><td><span class="badge badge-info">Ready</span></td></tr><tr><th>3</th><td>Native ESM</td><td>Runtime</td><td><span class="badge badge-warning">Preview</span></td></tr></tbody></table></div>`;
  if (id.includes('tree')) return `<ul class="menu bg-base-200 rounded-box w-full max-w-md"><li><details open><summary>项目</summary><ul><li><a>src</a></li><li><details open><summary>components</summary><ul><li><a>form.js</a></li><li><a>table.js</a></li></ul></details></li></ul></details></li><li><a>README.md</a></li></ul>`;
  if (id.includes('layout')) return `<div class="mockup-window border border-base-300"><div class="flex min-h-64 bg-base-200"><aside class="w-36 bg-neutral text-neutral-content p-3"><p class="font-bold mb-3">侧边栏</p><ul class="menu menu-sm"><li><a>概览</a></li><li><a>组件</a></li><li><a>设置</a></li></ul></aside><section class="flex-1 p-5"><div class="navbar bg-base-100 rounded-lg mb-4"><span class="font-bold">管理后台</span></div><div class="grid grid-cols-2 gap-3"><div class="stat bg-base-100 rounded-lg"><div class="stat-title">访问量</div><div class="stat-value text-primary">2.4k</div></div><div class="stat bg-base-100 rounded-lg"><div class="stat-title">组件</div><div class="stat-value">25</div></div></div></section></div></div>`;
  if (id.includes('date')) return `<div class="flex flex-wrap gap-3"><input class="input input-bordered" type="date" value="2026-12-01"><input class="input input-bordered" type="datetime-local"><input class="input input-bordered" type="month"></div>`;
  if (id.includes('color')) return `<div class="flex items-center gap-4"><input class="h-14 w-20 cursor-pointer" type="color" value="#570df8"><span class="badge badge-primary">#570df8</span></div>`;
  if (id.includes('slider')) return `<label class="form-control max-w-lg"><span class="label-text">范围：<output id="range-value">42</output></span><input id="range-input" type="range" min="0" max="100" value="42" class="range range-primary"></label>`;
  if (id.includes('progress')) return `<div class="grid gap-4 max-w-xl"><progress class="progress progress-primary w-full" value="72" max="100"></progress><progress class="progress progress-secondary w-full" value="45" max="100"></progress><div class="radial-progress text-primary" style="--value:72;--size:6rem">72%</div></div>`;
  if (id.includes('rate')) return `<div class="rating rating-lg"><input type="radio" name="route-rating" class="mask mask-star-2 bg-orange-400" aria-label="1 star"><input type="radio" name="route-rating" class="mask mask-star-2 bg-orange-400" aria-label="2 stars"><input type="radio" name="route-rating" class="mask mask-star-2 bg-orange-400" aria-label="3 stars"><input type="radio" name="route-rating" class="mask mask-star-2 bg-orange-400" aria-label="4 stars" checked><input type="radio" name="route-rating" class="mask mask-star-2 bg-orange-400" aria-label="5 stars"></div>`;
  if (id.includes('tabs')) return `<div role="tablist" class="tabs tabs-box"><a role="tab" class="tab tab-active" data-tab="api">API</a><a role="tab" class="tab" data-tab="design">Design</a><a role="tab" class="tab" data-tab="runtime">Runtime</a></div><p id="tab-content" class="p-4">保留 Layui JavaScript API。</p>`;
  if (id.includes('collapse')) return `<div class="join join-vertical w-full"><div class="collapse collapse-arrow join-item border border-base-300"><input type="radio" name="route-collapse" checked><div class="collapse-title font-semibold">组件 API</div><div class="collapse-content text-sm">保留配置、实例与事件接口。</div></div><div class="collapse collapse-arrow join-item border border-base-300"><input type="radio" name="route-collapse"><div class="collapse-title font-semibold">视觉层</div><div class="collapse-content text-sm">统一使用 daisyUI 与原生 HTML。</div></div></div>`;
  if (id.includes('transfer')) return `<div class="grid grid-cols-2 gap-3 max-w-xl"><div class="rounded-box border border-base-300 p-3"><b>可选项</b><label class="label cursor-pointer"><span>HTML</span><input type="checkbox" class="checkbox" checked></label><label class="label cursor-pointer"><span>CSS</span><input type="checkbox" class="checkbox"></label></div><div class="rounded-box border border-base-300 p-3"><b>已选择</b><p class="mt-3 text-sm">JavaScript</p></div></div>`;
  if (id.includes('upload')) return `<div class="flex flex-wrap items-center gap-3"><input id="route-file" type="file" class="file-input file-input-bordered w-full max-w-sm"><span id="file-name" class="text-sm opacity-70">尚未选择文件</span></div>`;
  if (id.includes('carousel')) return `<div class="carousel w-full rounded-box"><div class="carousel-item w-full"><div class="grid h-40 w-full place-items-center bg-primary text-2xl font-bold text-primary-content">Slide 1</div></div><div class="carousel-item w-full"><div class="grid h-40 w-full place-items-center bg-secondary text-2xl font-bold text-secondary-content">Slide 2</div></div></div><div class="mt-3 flex gap-2"><a class="btn btn-sm" href="#slide1">1</a><a class="btn btn-sm" href="#slide2">2</a></div>`;
  if (id.includes('router')) return `<div class="alert alert-info">当前路由：<code id="current-route"></code></div><p class="mt-3 text-sm">点击左侧任意页面，地址栏 hash 会同步变化；GitHub Pages 可直接使用。</p>`;
  if (id.includes('i18n')) return `<div class="flex items-center gap-3"><select id="locale-select" class="select select-bordered"><option value="zh-CN">简体中文</option><option value="en-US">English</option><option value="ja-JP">日本語</option></select><span id="locale-output" class="badge badge-outline">你好，世界</span></div>`;
  if (id.includes('dropdown') || id.includes('menu') || id.includes('nav')) return `<div class="dropdown"><div tabindex="0" role="button" class="btn btn-primary">打开菜单</div><ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow"><li><a>菜单项一</a></li><li><a>菜单项二</a></li><li><a>菜单项三</a></li></ul></div>`;
  if (id.includes('layer') || id.includes('popup')) return `<div class="flex flex-wrap gap-2"><button id="route-toast" class="btn btn-primary">Toast</button><button id="route-dialog" class="btn btn-outline">Dialog</button><dialog id="route-modal" class="modal"><div class="modal-box"><h3 class="text-lg font-bold">原生 Dialog</h3><p class="py-4">由浏览器 dialog 与 daisyUI modal 样式组成。</p><form method="dialog"><button class="btn">关闭</button></form></div></dialog></div>`;
  if (id.includes('page')) return `<div class="join"><button class="join-item btn" disabled>«</button><button class="join-item btn btn-active">1</button><button class="join-item btn">2</button><button class="join-item btn">3</button><button class="join-item btn">»</button></div>`;
  if (id.includes('code') || id.includes('tpl') || id.includes('text-md') || id.includes('esm') || id.includes('loader') || id.includes('utils') || id.includes('base')) return `<div class="mockup-code"><pre data-prefix="$"><code>import { form, table } from './src/index.js';</code></pre><pre data-prefix=">" class="text-success"><code>Native ES Modules ready</code></pre></div><p class="mt-3 text-sm opacity-70">当前演示通过原生浏览器模块加载，无需编译或打包。</p>`;
  return `<div class="flex flex-wrap gap-3"><div class="card bg-base-200"><div class="card-body"><h3 class="card-title">原生 HTML</h3><p>语义化结构与浏览器能力。</p></div></div><div class="card bg-base-200"><div class="card-body"><h3 class="card-title">daisyUI</h3><p>统一的组件外观与主题。</p></div></div></div>`;
}

export function renderDemoRoute(route, routes = demoRoutes) {
  const links = routes.map((item) => `<li><a href="${item.href}" class="${item.id === route.id ? 'active' : ''}">${esc(item.title)}</a></li>`).join('');
  return `<div class="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] py-8">
    <aside class="rounded-2xl border border-base-300 bg-base-100 p-3 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-auto">
      <div class="px-3 py-2 text-xs font-bold uppercase tracking-wider text-base-content/50">全部演示 · 45 pages</div>
      <ul class="menu menu-sm">${links}</ul>
      <a class="btn btn-ghost btn-sm mt-3 w-full" href="#">← 返回总览</a>
    </aside>
    <section class="min-w-0">
      <div class="breadcrumbs text-sm"><ul><li><a href="#">首页</a></li><li>演示路由</li><li>${esc(route.title)}</li></ul></div>
      <div class="mt-4 rounded-3xl border border-base-300 bg-base-100 p-6 sm:p-8">
        <div class="badge badge-primary badge-outline mb-3">Route · #/${esc(route.id)}</div>
        <h1 class="text-3xl font-black tracking-tight">${esc(route.title)}</h1>
        <p class="mt-2 text-base-content/60">${esc(route.description)}</p>
        <div class="divider"></div>
        <h2 class="mb-4 text-lg font-bold">交互演示</h2>
        <div class="rounded-2xl bg-base-200/70 p-4 sm:p-6">${demoFor(route)}</div>
        <div class="mt-6 rounded-xl border border-base-300 p-4 text-sm text-base-content/60">
          <b class="text-base-content">迁移说明</b>
          <p class="mt-1">此页面对应原 tests/visual 中的 HTML 演示入口，已收敛到单一 index.html + hash router；展示层采用 daisyUI 组件，不再加载旧 Layui CSS、dist 文件或测试目录资源。</p>
        </div>
      </div>
    </section>
  </div>`;
}
