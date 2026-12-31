# 数据管理页的界面层

页面（`app.tsx`、`components/`、`state/`）只从 `ui/index.ts` 引入组件，不直接写控件样式，也不引用组件库。换一套界面时只改这些地方：

- 本目录下的组件实现与本文件
- `../style.css`
- `tests/data-manager-ui-layer.test.mjs`（当前界面专属的约束）
- 需要组件库时，再加上依赖、`tsconfig.json` 和 `scripts/build-extension.mjs`

`types.ts` 是页面与界面层的约定，各套界面共用；`index.ts` 是唯一入口。新增基础组件时先在 `types.ts` 定义属性，再实现并从 `index.ts` 导出。`tests/data-manager-page-ui.test.mjs` 检查页面没有绕过本层，`tests/data-manager-dom.test.mjs` 按可见文字操作真实页面，换界面后应原样通过。

## 当前实现

- 自写样式，跟随系统暗色模式；颜色来自 `style.css` 的 `--dm-*` 和 `extension/src/theme.css`。
- 图标是本地 Lucide 文件，`icon.tsx` 把语义名映射到 `extension/src/icon-assets.js` 中的图标名。
- 弹窗打开时聚焦带 `autoFocus` 的按钮，关闭后还原焦点。
