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
  if (id === "floatbar") return `<div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3"><div><p class="font-semibold">固定快捷操作栏</p><p class="text-sm opacity-60">在右侧滚动内容区体验帮助、分享、反馈和回到顶部。</p></div><span class="badge badge-outline">真实 floatbar 实例</span></div>
    <div id="floatbar-demo-mount" class="relative overflow-hidden rounded-2xl border border-base-300 bg-base-100 p-4">
      <div class="mb-3 flex items-center justify-between gap-3"><span class="text-sm font-semibold">可滚动内容区域</span><span class="text-xs opacity-50">向下滚动后显示回到顶部</span></div>
      <div id="floatbar-demo-scroll" class="h-72 overflow-y-auto overscroll-contain rounded-xl border border-base-300 bg-base-200/50 p-4 pr-20">
        <div class="space-y-4">
          <article class="rounded-xl border border-base-300 bg-base-100 p-4"><div class="mb-2 flex items-center gap-2"><span class="badge badge-primary">指南 01</span><b>组件导航</b></div><p class="text-sm leading-7 opacity-70">悬浮工具栏适合放置页面级快捷操作。滚动容器与页面主体可以分离，回到顶部按钮会跟随指定的 scroll 元素工作。</p></article>
          <article class="rounded-xl border border-base-300 bg-base-100 p-4"><div class="mb-2 flex items-center gap-2"><span class="badge badge-secondary">指南 02</span><b>快捷帮助</b></div><p class="text-sm leading-7 opacity-70">点击问号按钮会触发 help 类型回调。业务侧可以在回调中打开帮助弹窗、跳转文档或展示提示。</p></article>
          <article class="rounded-xl border border-base-300 bg-base-100 p-4"><div class="mb-2 flex items-center gap-2"><span class="badge badge-accent">指南 03</span><b>分享与反馈</b></div><p class="text-sm leading-7 opacity-70">自定义 bars 可声明多个操作类型；本示例通过 onClick 统一接收 item，实际项目中可以按 type 分发业务逻辑。</p></article>
          <article class="rounded-xl border border-base-300 bg-base-100 p-4"><div class="mb-2 flex items-center gap-2"><span class="badge badge-info">指南 04</span><b>滚动阈值</b></div><p class="text-sm leading-7 opacity-70">回到顶部按钮只有在滚动距离超过 scrollThreshold 后才显示。继续向下滚动，再点击工具栏最下方的向上箭头。</p></article>
          <article class="rounded-xl border border-base-300 bg-base-100 p-4"><div class="mb-2 flex items-center gap-2"><span class="badge badge-success">指南 05</span><b>实例生命周期</b></div><p class="text-sm leading-7 opacity-70">路由离开时会销毁 floatbar 实例并解绑滚动事件，避免重复进入页面后产生重复工具栏或残留监听。</p></article>
        </div>
      </div>
      <p id="floatbar-demo-output" class="mt-3 min-h-6 text-sm text-base-content/60" aria-live="polite">点击右侧悬浮按钮查看对应事件。</p>
    </div>
    <pre class="overflow-x-auto rounded-xl bg-neutral p-4 text-xs leading-6 text-neutral-content"><code>floatbar.render({
  elem: "#floatbar-demo-mount",
  scroll: "#floatbar-demo-scroll",
  bars: [{ type: "help" }, { type: "share" }, { type: "feedback" }],
  showDefaultBar: true,
  scrollThreshold: 80,
  onClick({ item }) { /* 按 item.type 处理操作 */ }
});</code></pre>
  </div>`;

  if (id === "flow") return `<div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3"><div><p class="font-semibold">滚动触底追加数据</p><p class="text-sm opacity-60">自动模式由 IntersectionObserver 触发；手动模式使用组件提供的加载按钮。</p></div><span class="badge badge-outline">真实 flow 实例</span></div>
    <div class="flex flex-wrap items-center gap-2">
      <button id="flow-mode-auto" type="button" class="btn btn-primary btn-sm" aria-pressed="true">自动加载</button>
      <button id="flow-mode-manual" type="button" class="btn btn-outline btn-sm" aria-pressed="false">手动加载</button>
      <button id="flow-reset" type="button" class="btn btn-ghost btn-sm">重新开始</button>
      <span id="flow-demo-mode" class="ml-auto text-xs text-base-content/60">自动模式：滚动到底部加载</span>
    </div>
    <div class="overflow-hidden rounded-xl border border-base-300 bg-base-100">
      <div class="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3"><span class="text-sm font-semibold">活动记录</span><span id="flow-demo-count" class="text-xs text-base-content/60">尚未加载数据</span></div>
      <div id="flow-demo-scroll" class="h-[26rem] overflow-y-auto overscroll-contain bg-base-200/40 p-4">
        <div id="flow-demo-list" class="space-y-3"></div>
      </div>
    </div>
    <p class="text-xs text-base-content/60">连续加载 4 批数据后进入结束状态。切换模式或重新开始会销毁旧实例并重置列表。</p>
    <pre class="overflow-x-auto rounded-xl bg-neutral p-4 text-xs leading-6 text-neutral-content"><code>flow.render({
  elem: "#flow-demo-list",
  isAuto: true,
  scrollElem: "#flow-demo-scroll",
  done({ page, next }) {
    next(renderRows(page), page >= 4);
  }
});</code></pre>
  </div>`;
  if (id.includes('button')) return `<div class="space-y-4"><div class="flex flex-wrap gap-2"><button class="btn btn-primary">主按钮</button><button class="btn">默认按钮</button><button class="btn btn-secondary">次要按钮</button><button class="btn btn-outline">描边按钮</button><button class="btn btn-ghost">幽灵按钮</button><button class="btn" disabled>禁用</button></div><div class="flex flex-wrap items-center gap-3"><button class="btn btn-primary btn-xs">极小</button><button class="btn btn-primary btn-sm">小号</button><button class="btn btn-primary">默认</button><button class="btn btn-primary btn-lg">大号</button><button class="btn btn-square btn-outline" aria-label="设置">⚙</button><button class="btn btn-circle btn-outline" aria-label="添加">＋</button></div></div>`;
  if (id.includes('form')) return `<div class="max-w-xl space-y-4"><form id="route-form" data-component="form" lay-filter="profile"><label class="grid gap-2"><span class="label-text">昵称</span><input class="input input-bordered w-full" name="nickname" placeholder="输入昵称" lay-verify="required"></label><label class="grid gap-2"><span class="label-text">邮箱</span><input class="input input-bordered w-full" name="email" type="email" placeholder="name@example.com" lay-verify="required|email"></label><label class="grid gap-2"><span class="label-text">角色</span><select class="select select-bordered w-full" name="role"><option value="developer">Developer</option><option value="designer">Designer</option><option value="product">Product</option></select></label><label class="flex items-center gap-2"><input class="checkbox checkbox-primary" type="checkbox" name="updates" value="yes" checked><span class="text-sm">接收项目更新</span></label><div class="flex flex-wrap gap-2"><button class="btn btn-primary btn-sm" type="submit">提交校验</button><button class="btn btn-outline btn-sm" type="button" id="route-form-read">读取 form.val()</button></div></form><pre id="route-form-output" class="min-h-10 whitespace-pre-wrap break-words rounded-xl bg-base-200 p-3 text-xs" aria-live="polite">提交表单或点击读取按钮…</pre></div>`;
  if (id.includes('treetable')) return `<div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3"><div><p class="font-semibold">组织架构与项目资源</p><p class="text-sm opacity-60">层级数据、负责人和团队状态</p></div><span class="badge badge-primary">4 个部门 · 61 人</span></div>
    <div class="overflow-x-auto rounded-box border border-base-300 bg-base-100"><table class="table table-zebra"><thead><tr><th>组织节点</th><th>负责人</th><th>人数</th><th>状态</th></tr></thead><tbody>
    <tr><th>产品中心</th><td>林晓</td><td>12</td><td><span class="badge badge-success">运行中</span></td></tr><tr><td>　└─ 产品规划</td><td>周宁</td><td>8</td><td><span class="badge badge-info">规划中</span></td></tr><tr><td>　└─ 体验设计</td><td>陈悦</td><td>4</td><td><span class="badge badge-success">运行中</span></td></tr>
    <tr><th>研发中心</th><td>王磊</td><td>28</td><td><span class="badge badge-success">运行中</span></td></tr><tr><td>　├─ Web 前端</td><td>赵凯</td><td>9</td><td><span class="badge badge-success">运行中</span></td></tr><tr><td>　├─ 服务端</td><td>孙浩</td><td>13</td><td><span class="badge badge-success">运行中</span></td></tr><tr><td>　└─ QA 测试</td><td>吴敏</td><td>6</td><td><span class="badge badge-warning">迭代中</span></td></tr>
    <tr><th>市场中心</th><td>许佳</td><td>16</td><td><span class="badge badge-success">运行中</span></td></tr><tr><th>财务中心</th><td>郑敏</td><td>5</td><td><span class="badge badge-info">正常</span></td></tr>
    </tbody></table></div>
  </div>`;
  if (id.includes('table')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">真实 table 实例：列配置、数据渲染与 Layui 表格 API。</p><div id="route-table-demo" class="min-w-0 w-full"></div></div>`;
  if (id.includes('tree')) return `<div class="space-y-4"><div><p class="font-semibold">公司组织结构</p><p class="text-sm text-base-content/60">部门、团队与项目节点；支持勾选、展开与收起。</p></div><div id="route-tree-demo" class="rounded-xl border border-base-300 bg-base-100 p-4"></div></div>`;
  if (id.includes('layout')) return `<div class="mockup-window border border-base-300"><div class="flex min-h-64 bg-base-200"><aside class="w-36 bg-neutral text-neutral-content p-3"><p class="font-bold mb-3">侧边栏</p><ul class="menu menu-sm"><li><a>概览</a></li><li><a>组件</a></li><li><a>设置</a></li></ul></aside><section class="flex-1 p-5"><div class="navbar bg-base-100 rounded-lg mb-4"><span class="font-bold">管理后台</span></div><div class="grid grid-cols-2 gap-3"><div class="stat bg-base-100 rounded-lg"><div class="stat-title">访问量</div><div class="stat-value text-primary">2.4k</div></div><div class="stat bg-base-100 rounded-lg"><div class="stat-title">组件</div><div class="stat-value">25</div></div></div></section></div></div>`;
  if (id.includes('date')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">浏览器原生日期输入与 Layui datePicker API。</p><div id="route-date-demo" class="min-w-0"></div></div>`;
  if (id.includes('color')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">颜色、预设色板与透明度。</p><div id="route-color-demo" class="min-w-0"></div></div>`;
  if (id.includes('slider')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">拖动滑块或输入数值，体验双向数值控制。</p><div id="route-slider-demo" class="min-w-0"></div></div>`;
  if (id.includes('progress')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">任务进度与百分比状态。</p><div id="route-progress-demo" class="max-w-xl"></div></div>`;
  if (id.includes('rate')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">点击星级进行评分。</p><div id="route-rate-demo"></div><p id="route-rate-output" class="text-sm text-base-content/60">当前评分：4</p></div>`;
  if (id.includes('tabs')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">切换不同内容面板，保留 Layui tabs API。</p><div id="route-tabs-demo"></div></div>`;
  if (id.includes('collapse')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">手风琴面板，展开一项时自动收起其他项。</p><div id="route-collapse-demo" class="space-y-2"><details class="collapse collapse-arrow border border-base-300 bg-base-100"><summary class="collapse-title font-semibold">组件 API</summary><div class="collapse-content text-sm">保留配置、实例与事件接口。</div></details><details class="collapse collapse-arrow border border-base-300 bg-base-100"><summary class="collapse-title font-semibold">视觉层</summary><div class="collapse-content text-sm">统一使用 daisyUI 与原生 HTML。</div></details></div></div>`;
  if (id.includes('transfer')) return `<div class="space-y-3"><p class="text-sm text-base-content/60">搜索并在左右列表之间移动条目。</p><div id="route-transfer-demo" class="min-w-0"></div></div>`;
  if (id.includes('upload')) return `<div class="flex flex-wrap items-center gap-3"><input id="route-file" type="file" class="file-input file-input-bordered w-full max-w-sm"><span id="file-name" class="text-sm opacity-70">尚未选择文件</span></div>`;
  if (id.includes('carousel')) return `<div class="space-y-3">
    <div id="route-carousel-demo" class="w-full overflow-hidden rounded-2xl border border-base-300 bg-neutral shadow-xl" aria-label="组件特性轮播">
      <div carousel-item><div class="hero min-h-72 bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-700 text-white md:min-h-96"><div class="hero-content w-full justify-start px-10 py-12 md:px-20"><div class="max-w-2xl"><div class="mb-4 flex flex-wrap gap-2"><span class="badge badge-outline border-white/40 text-white">01 / NATIVE WEB</span><span class="badge badge-success">原生模块</span></div><h2 class="text-3xl font-black leading-tight tracking-tight sm:text-5xl">从组件，到原生体验。</h2><p class="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">保留熟悉的 Layui API，用原生 HTML 与浏览器能力驱动交互，让页面更轻、更直接。</p><div class="mt-7 flex flex-wrap gap-2"><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">HTML</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">ES Modules</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Browser APIs</span></div></div></div></div></div>
      <div carousel-item><div class="hero min-h-72 bg-gradient-to-br from-cyan-950 via-teal-900 to-emerald-700 text-white md:min-h-96"><div class="hero-content w-full justify-start px-10 py-12 md:px-20"><div class="max-w-2xl"><div class="mb-4 flex flex-wrap gap-2"><span class="badge badge-outline border-white/40 text-white">02 / DESIGN SYSTEM</span><span class="badge badge-success">daisyUI 5</span></div><h2 class="text-3xl font-black leading-tight tracking-tight sm:text-5xl">一致的视觉，顺手的交互。</h2><p class="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">按钮、表单、导航与反馈统一由 daisyUI 主题体系呈现，组件行为仍由 Layui API 组织。</p><div class="mt-7 flex flex-wrap gap-2"><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Themes</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Accessible</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Responsive</span></div></div></div></div></div>
      <div carousel-item><div class="hero min-h-72 bg-gradient-to-br from-fuchsia-950 via-violet-900 to-indigo-700 text-white md:min-h-96"><div class="hero-content w-full justify-start px-10 py-12 md:px-20"><div class="max-w-2xl"><div class="mb-4 flex flex-wrap gap-2"><span class="badge badge-outline border-white/40 text-white">03 / ZERO BUILD</span><span class="badge badge-success">No Bundle</span></div><h2 class="text-3xl font-black leading-tight tracking-tight sm:text-5xl">打开浏览器，就是运行时。</h2><p class="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">通过 importmap 直接加载 ES Modules，无需打包流程，也不需要额外的开发服务器构建步骤。</p><div class="mt-7 flex flex-wrap gap-2"><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Import Maps</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">GitHub Pages</span><span class="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold">Zero Build</span></div></div></div></div></div>
    </div>
    <p class="text-xs text-base-content/50">daisyUI carousel 结构由 Layui carousel API 包装，支持自动播放、箭头与圆点指示器。</p>
  </div>`;
  if (id.includes('router')) return `<div class="alert alert-info">当前路由：<code id="current-route"></code></div><p class="mt-3 text-sm">点击左侧任意页面，地址栏 hash 会同步变化；GitHub Pages 可直接使用。</p>`;
  if (id.includes('i18n')) return `<div class="flex items-center gap-3"><select id="locale-select" class="select select-bordered"><option value="zh-CN">简体中文</option><option value="en-US">English</option><option value="ja-JP">日本語</option></select><span id="locale-output" class="badge badge-outline">你好，世界</span></div>`;
  if (id === 'menu') return `<div class="space-y-3"><p class="text-sm text-base-content/60">多级菜单、展开状态与当前选中项。</p><ul id="route-menu-demo" class="menu menu-md w-full max-w-sm rounded-box border border-base-300 bg-base-100"><li><a class="active">组件概览</a></li><li><details open><summary>表单与输入</summary><ul><li><a>按钮</a></li><li><a>表单</a></li><li><a>日期选择</a></li></ul></details></li><li><details><summary>数据展示</summary><ul><li><a>数据表格</a></li><li><a>树形组件</a></li></ul></details></li></ul></div>`;
  if (id.includes('dropdown') || id.includes('nav')) return `<div class="dropdown"><div tabindex="0" role="button" class="btn btn-primary">打开菜单</div><ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow"><li><a>菜单项一</a></li><li><a>菜单项二</a></li><li><a>菜单项三</a></li></ul></div>`;
  if (id.includes('layer') || id.includes('popup')) return `<div class="space-y-3"><div class="flex flex-wrap gap-2"><button id="route-toast" class="btn btn-primary">显示消息</button><button id="route-dialog" class="btn btn-outline">打开对话框</button></div><p class="text-xs text-base-content/50">由 Layui layer API 调用浏览器原生反馈界面。</p></div>`;
  if (id.includes('page')) return `<div class="space-y-3"><div id="route-page-demo"></div><p id="route-page-output" class="text-sm text-base-content/60">当前第 1 页</p></div>`;
  if (id.includes('code')) return `<div class="space-y-3"><div id="route-code-demo" class="min-w-0 overflow-hidden rounded-xl"></div><p class="text-xs text-base-content/50">支持语言标识、行号与复制。</p></div>`;
  if (id.includes('tpl') || id.includes('text-md') || id.includes('esm') || id.includes('loader') || id.includes('utils') || id.includes('base')) return `<div class="mockup-code"><pre data-prefix="$"><code>import { form, table } from './src/index.js';</code></pre><pre data-prefix=">" class="text-success"><code>Native ES Modules ready</code></pre></div><p class="mt-3 text-sm opacity-70">当前演示通过原生浏览器模块加载，无需编译或打包。</p>`;
  return `<div class="flex flex-wrap gap-3"><div class="card bg-base-200"><div class="card-body"><h3 class="card-title">原生 HTML</h3><p>语义化结构与浏览器能力。</p></div></div><div class="card bg-base-200"><div class="card-body"><h3 class="card-title">daisyUI</h3><p>统一的组件外观与主题。</p></div></div></div>`;
}

export function renderDemoRoute(route) {
  return `<section class="min-w-0 space-y-5 py-2">
    <div class="flex flex-col gap-3 border-b border-base-300 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div class="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">Component / #/${esc(route.id)}</div>
        <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">${esc(route.title)}</h1>
        <p class="mt-1.5 text-sm text-base-content/60">${esc(route.description)}</p>
      </div>
      <span class="badge badge-outline">Interactive demo</span>
    </div>
    <div class="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-6">
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="text-sm font-bold">交互演示</h2>
        <span class="text-xs text-base-content/45">Live component</span>
      </div>
      <div class="rounded-xl bg-base-200/60 p-4 sm:p-6">${demoFor(route)}</div>
    </div>
  </section>`;
}
