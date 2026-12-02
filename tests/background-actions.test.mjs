import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const script = readFileSync(join(here, "../extension/background.js"), "utf8");

test("background handles toolbar toggle and editable context menus", () => {
  assert.match(script, /chrome\.action\.onClicked\.addListener/);
  assert.match(script, /const localAnnotationFileSupported = getChromeMajorVersion\(\) >= 122/);
  assert.match(script, /if \(localAnnotationFileSupported\) backgroundImports\.push\("src\/local-annotation-file\.js"\)/);
  assert.match(script, /importScripts\.apply\(globalThis, backgroundImports\)/);
  assert.match(script, /chrome\.contextMenus\.create/);
  assert.match(script, /title:\s*"加入常用"/);
  assert.match(script, /id:\s*MENU_FAVORITE_ID,[\s\S]*?contexts:\s*\["all"\]/);
  assert.match(script, /title:\s*"无"/);
  assert.match(script, /contexts:\s*\["editable"\]/);
  assert.match(script, /chrome\.contextMenus\.onClicked\.addListener/);
  assert.match(script, /resolveContextUrl\(info, tab\)/);
  assert.match(script, /frameId:\s*info\.frameId/);
  assert.match(script, /readSiteFeatureEnabledMap/);
  assert.match(script, /siteFeatureToggleApi\.isScopeEnabledInMap/);
  assert.match(script, /sync-site-feature-context-menu/);
  assert.match(script, /message\.type === "enable-local-annotation-file"/);
  assert.match(script, /getSupportedFieldKeys\(\)/);
  assert.match(script, /if \(chrome\.storage && chrome\.storage\.onChanged\)/);
  assert.match(script, /storageMirrorApi\.STORAGE_KEYS\.some/);
  assert.match(script, /localAnnotationFileApi\.syncFromStorage\(\)/);
  assert.match(script, /apply-smart-fill-override/);
  assert.match(script, /suppress-smart-fill-recognition/);
  assert.match(script, /clear-smart-fill-override/);
  assert.match(script, /add-current-page-to-favorites/);
  assert.match(script, /check-extension-update/);
  assert.match(script, /open-extension-release-page/);
  assert.match(script, /open-extension-repository-page/);
  assert.match(script, /open-data-manager-page/);
  assert.match(script, /mirror-storage-local/);
  assert.match(script, /restore-storage-local-mirror/);
  assert.match(script, /save-ai-recognition-config/);
  assert.match(script, /read-ai-recognition-config/);
  assert.match(script, /request-ai-host-permission/);
  assert.match(script, /test-ai-recognition-config/);
  assert.match(script, /classify-form-fields/);
  assert.match(script, /buildDataManagerPageUrl/);
  assert.match(script, /message\.type === "resolve-page-scope"/);
  assert.match(script, /message\.type === "get-tab-scope"/);
  assert.match(script, /message\.type === "set-site-feature-enabled"/);
  assert.match(script, /message\.type === "select-system"/);
  assert.match(script, /message\.type === "list-systems"/);
  assert.match(script, /chrome\.tabs\.onRemoved\.addListener/);
  // 最新 Release 地址与请求细节见 extension-update.test.mjs
  assert.match(script, /"src\/extension-update\.js"/);
  assert.match(script, /chrome\.tabs\.create\(\{\s*url:/);
});

test("background safely disables directory backup when its module is unavailable", () => {
  assert.match(script, /if \(!localAnnotationFileApi\) \{\s*sendResponse\(\{ enabled: false, ok: true, supported: false \}\);/);
  assert.match(script, /if \(localAnnotationFileApi && storageMirrorApi\.STORAGE_KEYS\.some/);
});
