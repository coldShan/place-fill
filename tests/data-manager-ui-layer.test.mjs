// ui/ 与 style.css 当前这套界面（animal-island-ui 动森风格）专属的约束；换界面时随 ui/ 一起替换。
// 与界面无关的页面约束放在 data-manager-page-ui.test.mjs 和 data-manager-dom.test.mjs。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const pageDir = join(here, "../extension/src-ts/pages/data-manager");
const buildScript = readFileSync(join(here, "../scripts/build-extension.mjs"), "utf8");
const bundle = readFileSync(join(here, "../extension/generated/data-manager.js"), "utf8");
const bundleStyles = readFileSync(join(here, "../extension/generated/data-manager.css"), "utf8");
const pageStyles = readFileSync(join(pageDir, "style.css"), "utf8");

function readUiFile(name) {
  return readFileSync(join(pageDir, "ui", name), "utf8");
}

test("the ui layer is built on animal-island-ui through preact/compat", () => {
  assert.match(buildScript, /find: \/\^react\$\/, replacement: "preact\/compat"/);
  assert.match(buildScript, /find: \/\^react-dom\$\/, replacement: "preact\/compat"/);
  assert.match(buildScript, /find: \/\^react\\\/jsx-runtime\$\/, replacement: "preact\/jsx-runtime"/);
  assert.match(readUiFile("styles.ts"), /import "animal-island-ui\/style";\s*import "\.\.\/style\.css";/);
  assert.match(readUiFile("button.tsx"), /from "animal-island-ui"/);
});

test("the build trims the bundled Chinese fonts and unused scene images", () => {
  assert.match(buildScript, /chinese-simplified/);
  assert.match(buildScript, /sweet-corner\|coffee-break/);
  assert.match(buildScript, /preact\/compat\/client/);
  assert.doesNotMatch(bundleStyles, /chinese-simplified/);
});

test("the page loads nothing from the network", () => {
  const urls = (bundle + bundleStyles).match(/https?:\/\/[\w./-]+/g) || [];
  assert.deepEqual(urls.filter(function (url) { return !url.startsWith("http://www.w3.org/"); }), []);
  assert.doesNotMatch(bundleStyles, /@import/);
});

test("data manager is light only and styled from the animal-island tokens", () => {
  assert.match(pageStyles, /color-scheme:\s*light;/);
  assert.doesNotMatch(pageStyles, /prefers-color-scheme:\s*dark/);
  assert.match(pageStyles, /var\(--animal-primary-color/);
  assert.doesNotMatch(pageStyles, /place-fill-accent-rgb/);
  assert.doesNotMatch(pageStyles, /backdrop-filter/);
});

test("dialogs use the library modal without the typewriter effect", () => {
  assert.match(readUiFile("dialog.tsx"), /<Modal\s[\s\S]*?typewriter=\{false\}/);
});

test("icons come from naive-icons through the semantic name map", () => {
  assert.match(readUiFile("icon.tsx"), /const ICONS: Record<IconName, /);
  readdirSync(join(pageDir, "ui")).forEach(function (name) {
    assert.doesNotMatch(readUiFile(name), /<svg/, name);
    if (name !== "icon.tsx" && name !== "README.md") assert.doesNotMatch(readUiFile(name), /naive-icons/, name);
  });
});
