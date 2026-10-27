import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const pageDir = join(here, "../extension/src-ts/pages/data-manager");
const pageHtml = readFileSync(join(here, "../extension/data-manager.html"), "utf8");
const pageLoader = readFileSync(join(here, "../extension/src/data-manager-loader.js"), "utf8");
const buildScript = readFileSync(join(here, "../scripts/build-extension.mjs"), "utf8");

function listSourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap(function (entry) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) return listSourceFiles(fullPath);
      return /\.tsx?$/.test(entry.name) ? [fullPath] : [];
    })
    .sort();
}

const sourceFiles = listSourceFiles(pageDir);
const pageSource = sourceFiles
  .map(function (filePath) {
    return readFileSync(filePath, "utf8");
  })
  .join("\n");
const pageStyles = readFileSync(join(pageDir, "style.css"), "utf8");

function readPageFile(name) {
  return readFileSync(join(pageDir, name), "utf8");
}

test("data manager page mounts a Preact app into a dedicated node", () => {
  assert.match(buildScript, /pages\/data-manager\/main\.tsx/);
  assert.match(buildScript, /jsxImportSource:\s*"preact"/);
  assert.match(readPageFile("main.tsx"), /render\(<App \/>,\s*mountNode\)/);
  assert.match(pageHtml, /<div id="app"><\/div>/);
  assert.ok(sourceFiles.every(function (filePath) {
    return !/innerHTML/.test(readFileSync(filePath, "utf8"));
  }), "page sources should render through Preact instead of innerHTML: " + sourceFiles.map(function (filePath) {
    return relative(pageDir, filePath);
  }).join(", "));
});

test("data manager page loads every asset through the fingerprinting loader", () => {
  assert.match(pageHtml, /<script type="module" src="\.\/src\/data-manager-loader\.js"><\/script>/);
  assert.doesNotMatch(pageHtml, /<link rel="stylesheet"/);
  assert.doesNotMatch(pageHtml, /<script src=/);
});

test("data manager is built on animal-island-ui through preact/compat", () => {
  assert.match(buildScript, /find: \/\^react\$\/, replacement: "preact\/compat"/);
  assert.match(buildScript, /find: \/\^react-dom\$\/, replacement: "preact\/compat"/);
  assert.match(buildScript, /find: \/\^react\\\/jsx-runtime\$\/, replacement: "preact\/jsx-runtime"/);
  assert.match(readPageFile("main.tsx"), /import "animal-island-ui\/style";\s*import "\.\/style\.css";/);
  assert.match(pageSource, /from "animal-island-ui"/);
  assert.match(pageSource, /<Button type="primary"/);
  assert.match(pageSource, /<Background type="default" className="dm-app">/);
  assert.doesNotMatch(pageSource, /dm-(primary|secondary|danger|link)-btn/);
});

test("data manager build trims the bundled Chinese fonts and unused scene images", () => {
  assert.match(buildScript, /chinese-simplified/);
  assert.match(buildScript, /sweet-corner\|coffee-break/);
  assert.match(buildScript, /preact\/compat\/client/);
});

test("data manager is light only and styled from the animal-island tokens", () => {
  assert.match(pageStyles, /color-scheme:\s*light;/);
  assert.doesNotMatch(pageStyles, /prefers-color-scheme:\s*dark/);
  assert.match(pageStyles, /var\(--animal-primary-color/);
  assert.doesNotMatch(pageStyles, /place-fill-accent-rgb/);
  assert.doesNotMatch(pageStyles, /backdrop-filter/);
});

test("data manager replaces native confirm with the library modal", () => {
  assert.doesNotMatch(pageSource, /window\.confirm/);
  assert.match(readPageFile("components/dialog.tsx"), /<Modal\s[\s\S]*?typewriter=\{false\}/);
  assert.match(readPageFile("state/use-confirm.tsx"), /<Dialog/);
});

test("data manager shows the current site and guides users without a scope", () => {
  assert.match(pageSource, /dm-site-chip/);
  assert.match(pageSource, /未指定站点/);
});

test("records open in a detail drawer with per-field copy and search", () => {
  assert.match(pageSource, /class="dm-drawer"/);
  assert.match(pageSource, /FIELD_GROUPS\.map/);
  assert.match(pageSource, /dm-copy-cell/);
  assert.match(pageSource, /matchesQuery/);
  assert.match(pageSource, /type="search"/);
  assert.match(pageSource, /COLUMN_PREFERENCES_STORAGE_KEY = "ctdp\.dataManagerColumns\.v1"/);
});

test("favorites are edited in the drawer with advisory validation and an unsaved-changes guard", () => {
  assert.match(pageLoader, /\{ kind: "script", path: "src\/generators\.js" \}/);
  assert.match(pageSource, /getFieldWarning/);
  assert.match(pageSource, /generateFieldValue/);
  assert.match(pageSource, /放弃未保存的修改/);
  assert.match(pageSource, /addEventListener\("beforeunload"/);
  assert.match(pageSource, /已存在相同数据/);
  assert.doesNotMatch(pageSource, /class="dm-modal/);
});

test("history marks favorited records and only favorites can be copied to other sites", () => {
  assert.match(pageSource, /已收藏/);
  assert.match(pageSource, /copyFavoriteToScopes/);
  assert.match(pageSource, /复制到其他站点/);
  assert.doesNotMatch(readPageFile("components/history-table.tsx"), /复制到其他站点|onCopyToSites/);
});

test("data manager refreshes on storage changes and imports or exports favorites only", () => {
  assert.match(pageSource, /chrome\.storage\.onChanged\.addListener/);
  assert.match(pageSource, /chrome\.storage\.onChanged\.removeListener/);
  assert.match(pageSource, /importFavoriteProfiles/);
  assert.match(pageSource, /buildExportPayload\(scope, records\.favorites/);
  assert.doesNotMatch(readPageFile("lib/import-export.ts"), /history/);
});

test("data manager keeps top tabs instead of a left sidebar layout", () => {
  assert.match(pageSource, /role="tablist"/);
  assert.match(pageSource, /role="tab"/);
  assert.doesNotMatch(pageSource, /dm-sidebar/);
});

test("favorites stay sortable by drag and keyboard", () => {
  assert.match(pageSource, /reorderFavoriteProfiles/);
  assert.match(pageSource, /draggable/);
  assert.match(pageSource, /ArrowUp/);
  assert.match(pageSource, /ArrowDown/);
});

test("icons come from naive-icons through a single name map", () => {
  const icon = readPageFile("components/icon.tsx");
  assert.match(icon, /from "naive-icons\/icons\/[A-Za-z]+Icon"/);
  assert.match(icon, /export type IconName = keyof typeof ICONS;/);
  assert.doesNotMatch(pageSource, /ChromeTestDataIconAssets/);
  assert.doesNotMatch(pageSource, /<svg/);
  assert.doesNotMatch(pageLoader, /icon-assets\.js|theme\.css/);
});

test("table headers stay sticky while the table body scrolls", () => {
  assert.match(pageStyles, /\.dm-table th\s*\{[\s\S]*position:\s*sticky/);
  assert.match(pageStyles, /\.dm-table th\s*\{[\s\S]*top:\s*0/);
  assert.match(pageStyles, /\.dm-table-shell\s*\{[\s\S]*overflow:\s*auto/);
});

test("data manager toolbar offers a global systems tab next to favorites and history", () => {
  const toolbar = readPageFile("components/toolbar.tsx");
  assert.match(toolbar, /systems: "系统标注"/);
  assert.match(toolbar, /favorites: "常用数据"/);
  assert.match(toolbar, /history: "生成记录"/);
  assert.match(readPageFile("app.tsx"), /systems: systemsState\.systems\.length/);
});

test("systems tab lists, edits and deletes systems through background registry messages", () => {
  const app = readPageFile("app.tsx");
  const hook = readPageFile("state/use-systems.ts");
  // Writes go through the background queue; the page never calls the registry writers directly.
  assert.match(hook, /createSystemCommands\(sendRuntimeMessage\)/);
  assert.match(hook, /systemCommands\.save\(system\)/);
  assert.match(hook, /systemCommands\.remove\(id, targetScope\)/);
  assert.match(hook, /systemCommands\.dismiss\(id\)/);
  assert.doesNotMatch(hook, /\b(saveSystem|deleteSystem|dismissAnomalies)\b/);
  assert.match(app, /buildDataManagerPageUrl\(window\.location\.href, scope, view, systemRouteParam\)/);
  assert.match(hook, /chrome\.storage\.onChanged\.addListener/);
  assert.match(hook, /chrome\.storage\.onChanged\.removeListener/);
  assert.match(app, /showToast\(result\.message \|\| "保存失败，请重试", "danger"\)/);
  assert.match(app, /route\.view !== "systems"/);
  assert.match(app, /mode: "system-edit"/);
  assert.match(readPageFile("components/systems-table.tsx"), /复制系统 ID/);
  assert.match(readPageFile("components/system-editor.tsx"), /添加环境/);
  assert.match(readPageFile("components/system-editor.tsx"), /添加参数/);
  assert.match(readPageFile("components/system-editor.tsx"), /自动/);
  assert.match(readPageFile("components/system-anomalies.tsx"), /忽略/);
  // A system row opens the editor directly; anomalies are shown inside the editor.
  assert.match(app, /onSelect=\{function \(id\) \{[\s\S]*?startEditSystem\(system\)/);
  assert.match(app, /notice=\{editingSystemLive \? \(\s*<SystemAnomalies/);
  assert.doesNotMatch(app, /view: "systems", id/);
  assert.doesNotMatch(readPageFile("components/systems-table.tsx"), /icon="pencil"/);
  assert.match(readPageFile("components/delete-system-dialog.tsx"), /<Radio\b/);
});

test("scopes are displayed through formatScopeLabel in the header and copy dialog", () => {
  assert.match(readPageFile("components/header.tsx"), /formatScopeLabel\(props\.scope, props\.systems\)/);
  assert.match(readPageFile("components/copy-to-sites-dialog.tsx"), /formatScopeLabel\(site\.scope, props\.systems\)/);
});

test("data manager styles avoid native CSS nesting for Chrome 109", () => {
  assert.doesNotMatch(pageStyles, /\{[^{}]*&[^{}]*\{/);
});
