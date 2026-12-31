// ui/ 与 style.css 当前这套界面专属的约束；换界面时随 ui/ 一起替换。
// 与界面无关的页面约束放在 data-manager-page-ui.test.mjs 和 data-manager-dom.test.mjs。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const pageDir = join(here, "../extension/src-ts/pages/data-manager");
const themeStyles = readFileSync(join(here, "../extension/src/theme.css"), "utf8");
const pageStyles = readFileSync(join(pageDir, "style.css"), "utf8");

function readUiFile(name) {
  return readFileSync(join(pageDir, "ui", name), "utf8");
}

test("data manager blue actions use the shared brand blue", () => {
  assert.match(themeStyles, /--place-fill-accent-rgb:\s*43 127 216;/);
  assert.match(pageStyles, /\.dm-primary-btn\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
});

test("data manager follows the system dark mode through design tokens", () => {
  assert.match(pageStyles, /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{[\s\S]*?color-scheme:\s*dark;[\s\S]*?--dm-surface:/);
  assert.doesNotMatch(pageStyles, /dm-ambient/);
  assert.doesNotMatch(pageStyles, /backdrop-filter/);
});

test("dialogs expose modal semantics", () => {
  assert.match(readUiFile("dialog.tsx"), /role="dialog"/);
  assert.match(readUiFile("dialog.tsx"), /aria-modal="true"/);
});

test("icons are rendered from local Lucide assets through the icon asset map", () => {
  const icon = readUiFile("icon.tsx");
  const iconAssets = readFileSync(join(here, "../extension/src/icon-assets.js"), "utf8");
  assert.match(icon, /ChromeTestDataIconAssets/);
  assert.match(icon, /--ctdp-icon-url/);
  assert.doesNotMatch(icon, /<svg/);
  const names = Array.from(icon.matchAll(/^ {2}[a-z]+: "([a-z0-9-]+)",?$/gm), function (match) { return match[1]; });
  assert.ok(names.length >= 18);
  names.forEach(function (name) {
    assert.ok(iconAssets.includes("assets/icons/lucide/" + name + ".svg"), name);
  });
});
