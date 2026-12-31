# 数据管理页的界面层

页面（`app.tsx`、`components/`、`state/`）只从 `ui/index.ts` 引入组件，不直接写控件样式，也不引用组件库。换一套界面时只改这些地方：

- 本目录下的组件实现与本文件
- `../style.css`
- `tests/data-manager-ui-layer.test.mjs`（当前界面专属的约束）
- 需要组件库时，再加上依赖、`tsconfig.json` 和 `scripts/build-extension.mjs`

`types.ts` 是页面与界面层的约定，各套界面共用；`index.ts` 是唯一入口。新增基础组件时先在 `types.ts` 定义属性，再实现并从 `index.ts` 导出。`tests/data-manager-page-ui.test.mjs` 检查页面没有绕过本层，`tests/data-manager-dom.test.mjs` 按可见文字操作真实页面，换界面后应原样通过。

## 当前实现

动森风格，仅浅色，基于 React 组件库 `animal-island-ui` 和配套图标 `naive-icons`。

- 不引入 React：`scripts/build-extension.mjs` 把 `react`、`react-dom`、`react/jsx-runtime` 指向 `preact/compat` 与 `preact/jsx-runtime`，`tsconfig.json` 的 `paths` 同步映射。
- 构建时由 `trimAnimalIslandAssets` 去掉库自带的 Noto Sans SC 中文字体（中文回落到系统字体，保留 Nunito 与拉丁子集）和未使用的 `Background` 插画，并替换库内的 `react-dom/client` 垫片。所有资源打包进 `generated/data-manager.*`，不联网加载。
- 颜色取自库的 `--animal-*` 令牌，在 `style.css` 中汇总为 `--dm-*`。
- 表格、拖动排序和详情抽屉沿用页面自己的结构，不使用库的 `Table`、`Drawer`；浮层和更多菜单与默认界面共用实现，只换样式。
- `icon.tsx` 把语义名映射到 `naive-icons`，`dialog.tsx` 在库的 `Modal` 之上补充了默认聚焦按钮。
