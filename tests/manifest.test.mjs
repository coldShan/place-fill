import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const bootstrapApi = createRequire(import.meta.url)("../extension/src/content-script-bootstrap.js");
const manifest = JSON.parse(readFileSync(join(here, "../extension/manifest.json"), "utf8"));

test("manifest uses place-fill as the extension name and action title", () => {
  assert.equal(manifest.name, "place-fill");
  assert.equal(manifest.action.default_title, "place-fill");
});

test("manifest enables all-sites editable injection with context menu permission", () => {
  assert.equal(manifest.side_panel, undefined);
  assert.equal(manifest.action.default_popup, undefined);
  assert.equal(typeof manifest.background.service_worker, "string");
  assert.equal(manifest.permissions.includes("alarms"), true);
  assert.equal(manifest.permissions.includes("contextMenus"), true);
  assert.equal(manifest.permissions.includes("clipboardWrite"), true);
  assert.equal(manifest.permissions.includes("storage"), true);
  assert.equal(Array.isArray(manifest.content_scripts), true);
  assert.equal(manifest.content_scripts[0].matches.includes("<all_urls>"), true);
  assert.equal(manifest.content_scripts[0].all_frames, true);
  // 常驻页面的只有范围解析和开关读取，完整运行时由 bootstrap 按需加载
  assert.deepEqual(manifest.content_scripts[0].js, [
    "generated/system-scope-api.js",
    "src/site-feature-toggle.js",
    "src/content-script-scope.js",
    "src/content-script-bootstrap.js"
  ]);
  // 面板样式在 Shadow DOM 内加载，全局只注入页面输入框的聚焦高亮
  assert.deepEqual(manifest.content_scripts[0].css, ["src/page-focus.css"]);
  assert.equal(Array.isArray(manifest.host_permissions), true);
  assert.equal(manifest.host_permissions.includes("https://api.github.com/*"), true);
  assert.equal(manifest.host_permissions.includes("https://*/*"), false);
  assert.deepEqual(manifest.optional_host_permissions, ["https://*/*"]);
});

test("manifest declares local extension icons for toolbar and management pages", () => {
  assert.deepEqual(manifest.icons, {
    16: "assets/app-icons/icon-16.png",
    32: "assets/app-icons/icon-32.png",
    48: "assets/app-icons/icon-48.png",
    128: "assets/app-icons/icon-128.png"
  });
  assert.deepEqual(manifest.action.default_icon, manifest.icons);

  for (const file of Object.values(manifest.icons)) {
    assert.equal(existsSync(join(here, "..", "extension", file)), true);
  }
});

test("manifest exposes lucide svg assets and app logo png assets to injected page ui", () => {
  assert.deepEqual(manifest.web_accessible_resources, [
    {
      resources: ["assets/icons/lucide/*.svg"],
      matches: ["<all_urls>"]
    },
    {
      resources: ["assets/app-icons/*.png"],
      matches: ["<all_urls>"]
    },
    {
      resources: ["src/sidepanel.css", ...bootstrapApi.RUNTIME_SCRIPTS],
      matches: ["<all_urls>"]
    }
  ]);
});

test("manifest lazy runtime scripts exist and keep the orchestrator last", () => {
  const scripts = bootstrapApi.RUNTIME_SCRIPTS;
  assert.equal(scripts[scripts.length - 1], "src/content-script.js");
  assert.equal(new Set(scripts).size, scripts.length);
  for (const file of [...manifest.content_scripts[0].js, ...scripts]) {
    assert.equal(existsSync(join(here, "..", "extension", file)), true, file);
  }
  for (const file of manifest.content_scripts[0].js) assert.equal(scripts.includes(file), false, file);
});
