import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const orchestratorScript = readFileSync(join(here, "../extension/src/content-script.js"), "utf8");
const panelScript = readFileSync(join(here, "../extension/src/content-script-panel.js"), "utf8");
const panelStyles = readFileSync(join(here, "../extension/src/sidepanel.css"), "utf8");
const themeStyles = readFileSync(join(here, "../extension/src/theme.css"), "utf8");
const smartfillScript = readFileSync(join(here, "../extension/src/content-script-smartfill.js"), "utf8");
const localAnnotationPermissionScript = readFileSync(join(here, "../extension/src/local-annotation-permission-page.js"), "utf8");
const panelControllerPkg = await import("../extension/src/content-script-panel.js");
const editableTargetPkg = await import("../extension/src/editable-target.js");
const {
  closeOtherSettingsSections,
  collectPageAutoFillTargets,
  collectPageFavoriteProfile,
  copyTextWithExecCommand,
  generateFallbackAutoFillValue,
  hasAutoFillTargetValue,
  isSensitiveFormControl,
  renderSystemScopeMarkup,
  sampleFavoriteProfiles
} = panelControllerPkg.default || panelControllerPkg;
const editableTargetApi = editableTargetPkg.default || editableTargetPkg;

test("page capture checks duplicates only on request and prevents concurrent writes", async (t) => {
  const previous = globalThis.ChromeTestDataDataRecords;
  t.after(() => { globalThis.ChromeTestDataDataRecords = previous; });
  let existing = null;
  let writes = 0;
  let scans = 0;
  let failLookup = false;
  const fields = [
    { tagName: "INPUT", type: "text", value: "张三", name: "fullName" },
    { tagName: "INPUT", type: "text", value: "13800138000", name: "mobile" },
    { tagName: "INPUT", type: "text", value: "", name: "email" },
    { tagName: "INPUT", type: "password", value: "secret", name: "password" }
  ];
  globalThis.ChromeTestDataDataRecords = {
    async findFavoriteProfile(scope, profile) {
      assert.equal(scope, "system:crm");
      assert.deepEqual(profile, { fullName: "张三", mobile: "13800138000" });
      if (failLookup) throw new Error("Storage unavailable");
      return existing;
    },
    async createFavoriteProfile(_scope, { profile }) {
      writes += 1;
      existing = { id: "saved", profile };
      return existing;
    }
  };
  const controller = (panelControllerPkg.default || panelControllerPkg).createContentScriptPanelController({
    document: { querySelectorAll(selector) {
      if (selector.includes("dialog[open]")) return [];
      scans += 1;
      return fields;
    } },
    window: { location: { hostname: "EXAMPLE.COM" } },
    scopeClient: { getScope() { return "system:crm"; } },
    generators: { generateProfile() { return {}; } },
    panelStateApi: { createPanelState() { return {}; } },
    fieldMetaApi: { getFieldKeys() { return []; } },
    siteFeatureToggleApi: { getDefaultSiteFeatureEnabled() { return true; } },
    editableTargetApi,
    smartFillApi: { inferFieldKeyForSmartFill(target) {
      assert.ok(target.value && target.type !== "password");
      return target.name;
    } }
  });
  assert.equal(scans, 0);
  const first = controller.addCurrentPageToFavorites();
  assert.equal(await controller.addCurrentPageToFavorites(), false);
  assert.equal((await first).id, "saved");
  assert.equal(scans, 1);
  assert.equal(writes, 1);
  assert.equal(await controller.addCurrentPageToFavorites(), false);
  assert.equal(writes, 1);
  existing = null;
  failLookup = true;
  assert.equal(await controller.addCurrentPageToFavorites(), false);
  assert.equal(writes, 1);
  failLookup = false;
  assert.equal((await controller.addCurrentPageToFavorites()).id, "saved");
  assert.equal(writes, 2);
});

function createFavorite(id, fullName) {
  return {
    id,
    profile: {
      creditCode: "",
      companyName: fullName + "科技",
      fullName,
      idNumber: "",
      bankCard: "",
      account: "",
      mobile: "13300000000",
      email: "",
      landline: "",
      address: ""
    }
  };
}

test("panel cards are whole-card copy targets with a single copied-state marker", () => {
  assert.match(panelScript, /copiedFieldKey:\s*null/);
  assert.match(panelScript, /data-role="copy-card"/);
  assert.match(panelScript, /data-copied="/);
  assert.match(panelScript, /ctdp-card-icon/);
  assert.match(panelScript, /ctdp-card-body/);
  assert.match(panelScript, /ctdp-card-text/);
  assert.doesNotMatch(panelScript, /data-role="copy-field"/);
  assert.doesNotMatch(panelScript, /ctdp-card-index/);
});

test("floating panel samples up to five common-data cards without mutating favorites", () => {
  const favorites = [
    createFavorite("a", "张一"),
    createFavorite("b", "李二"),
    createFavorite("c", "王三"),
    createFavorite("d", "赵四"),
    createFavorite("e", "钱五"),
    createFavorite("f", "孙六")
  ];
  const samples = sampleFavoriteProfiles(favorites, 5, [0.9, 0, 0.4, 0.7, 0].shift.bind([0.9, 0, 0.4, 0.7, 0]));

  assert.deepEqual(samples.map(function (profile) { return profile && profile.fullName; }), ["孙六", "张一", "王三", "钱五", "李二"]);
  assert.deepEqual(favorites.map(function (entry) { return entry.id; }), ["a", "b", "c", "d", "e", "f"]);
});

test("floating panel renders common-data cards only when favorites exist", () => {
  assert.deepEqual(
    sampleFavoriteProfiles([createFavorite("a", "张一")], 5, function () { return 0; }).map(function (profile) { return profile && profile.fullName; }),
    ["张一"]
  );
  assert.deepEqual(sampleFavoriteProfiles([], 5, function () { return 0; }), []);
});

test("quick favorite capture keeps the first non-empty value for every recognized field", () => {
  const nodes = [
    { nodeType: 1, tagName: "INPUT", type: "text", fieldKey: "mobile", value: "" },
    { nodeType: 1, tagName: "INPUT", type: "text", disabled: true, fieldKey: "mobile", value: "13800138000" },
    { nodeType: 1, tagName: "INPUT", type: "text", readOnly: true, fieldKey: "fullName", value: "张三" },
    { nodeType: 1, tagName: "TEXTAREA", disabled: true, fieldKey: "address", value: "郑州市金水区" },
    { nodeType: 1, tagName: "INPUT", type: "password", fieldKey: "account", value: "secret" },
    { nodeType: 1, tagName: "INPUT", type: "text", name: "api_key", fieldKey: "account", value: "sk-secret" },
    { nodeType: 1, tagName: "INPUT", type: "text", autocomplete: "one-time-code", fieldKey: "account", value: "123456" }
  ];
  const profile = collectPageFavoriteProfile(
    { querySelectorAll() { return nodes; } },
    editableTargetApi,
    { inferFieldKeyForSmartFill(node) { return node.fieldKey || null; } }
  );

  assert.deepEqual(profile, {
    address: "郑州市金水区",
    fullName: "张三",
    mobile: "13800138000"
  });
});

test("quick favorite capture limits collection to the active modal and keeps disabled or readonly values", () => {
  const pageInput = { nodeType: 1, tagName: "INPUT", type: "text", fieldKey: "companyName", value: "背景公司" };
  const disabledInput = { nodeType: 1, tagName: "INPUT", type: "text", disabled: true, fieldKey: "mobile", value: "13800138000" };
  const readonlyInput = { nodeType: 1, tagName: "INPUT", type: "text", readOnly: true, fieldKey: "fullName", value: "张三" };
  const modal = {
    hidden: false,
    getAttribute() {
      return null;
    },
    getClientRects() {
      return [{}];
    },
    querySelectorAll() {
      return [disabledInput, readonlyInput];
    }
  };
  const document = {
    querySelectorAll(selector) {
      return selector.includes("dialog[open]") ? [modal] : [pageInput, disabledInput, readonlyInput];
    }
  };

  const profile = collectPageFavoriteProfile(
    document,
    editableTargetApi,
    { inferFieldKeyForSmartFill(node, options) {
      assert.equal(options.document, document);
      assert.equal(options.includeDisabledReadonly, true);
      return node.fieldKey || null;
    } }
  );

  assert.deepEqual(profile, {
    fullName: "张三",
    mobile: "13800138000"
  });
});

test("bulk page actions reject password and credential-like controls", () => {
  assert.equal(isSensitiveFormControl({ type: "password" }), true);
  assert.equal(isSensitiveFormControl({ type: "text", autocomplete: "one-time-code" }), true);
  assert.equal(isSensitiveFormControl({ type: "text", name: "api_key" }), true);
  assert.equal(isSensitiveFormControl({ type: "text", placeholder: "请输入验证码" }), true);
  assert.equal(isSensitiveFormControl({ type: "text", name: "companyName" }), false);
});

test("floating panel renders one generated card and up to five common-data style cards", () => {
  assert.match(panelScript, /favoriteCardProfiles:\s*\[\]/);
  assert.match(panelScript, /function refreshFavoriteCardProfiles\(\)/);
  assert.match(panelScript, /function loadFavoriteProfiles\(\)/);
  assert.match(panelScript, /renderProfileCard\(state\.profile,\s*0,\s*"generated",\s*"暂无随机数据"/);
  assert.match(panelScript, /state\.favoriteCardProfiles\.forEach\(function \(profile,\s*index\)/);
  assert.match(panelScript, /renderProfileCard\(profile,\s*index \+ 1,\s*index === 0 \? "favorite-a" : "favorite-b",\s*""\)/);
  assert.match(panelScript, /sampleFavoriteProfiles\(state\.favoriteProfiles,\s*5\)/);
  assert.doesNotMatch(panelScript, /暂无常用数据/);
  assert.doesNotMatch(panelScript, /ctdp-bizcard-badge/);
  assert.match(panelScript, /function regenerateProfile\(\) \{[\s\S]*?refreshFavoriteCardProfiles\(\);[\s\S]*?loadFavoriteProfiles\(\);[\s\S]*?\}/);
  assert.match(panelScript, /if \(role === "regen"\) \{[\s\S]*?regenerateProfile\(\);/);
});

test("common-data cards keep light hover shadow instead of generated-card dark shadow", () => {
  assert.match(panelScript, /const cardKind = card && card\.getAttribute\("data-card-kind"\);/);
  assert.match(panelScript, /if \(cardKind !== "generated"\) \{[\s\S]*?0 8px 18px rgba\(31,41,55,0\.08\)[\s\S]*?return;/);
  assert.match(panelScript, /sx \+ "px " \+ sy \+ "px 22px rgba\(15,23,42,0\.14\),"/);
  assert.doesNotMatch(panelScript, /30px rgba\(0,0,0,0\.35\)/);
});

test("dock and smart-fill buttons use icon markup instead of visible text labels", () => {
  assert.match(panelScript, /renderIconMarkup\(iconAssetsApi\.PRIMARY_LOGO_ICON/);
  assert.match(smartfillScript, /data-role="smart-fill-trigger"/);
  assert.match(smartfillScript, /data-role="smart-fill-add-favorite"/);
  assert.match(smartfillScript, /renderIconMarkup\("star",\s*"ctdp-smartfill-favorite-icon",\s*label\)/);
  assert.match(smartfillScript, /data-role="smart-fill-recommend-panel"/);
  assert.match(smartfillScript, /data-role="smart-fill-recommend-item"/);
  assert.doesNotMatch(smartfillScript, /data-role="smart-fill-recommend-trigger"/);
  assert.doesNotMatch(smartfillScript, /data-role="smart-fill-item"/);
  assert.doesNotMatch(smartfillScript, /ctdp-smartfill-item-label/);
  assert.doesNotMatch(smartfillScript, /ctdp-smartfill-item-hint/);
  assert.doesNotMatch(panelScript, /展开测试数据面板">测试数据<\/button>/);
});

test("dock hover menu exposes one-click fill, full export and full import shortcuts", () => {
  assert.match(panelScript, /class="ctdp-dock-launcher"[\s\S]*?class="ctdp-dock-actions" aria-label="快捷操作"[\s\S]*?data-role="quick-auto-fill"[\s\S]*?data-role="quick-export"[\s\S]*?data-role="quick-import"/);
  assert.match(panelScript, /role === "auto-fill" \|\| role === "quick-auto-fill"[\s\S]*?autoFillPage\(\)/);
  assert.match(panelScript, /role === "quick-export"[\s\S]*?exportFullBackup\(\)/);
  assert.match(panelScript, /role === "quick-import"[\s\S]*?importMode = "quick-full-backup"[\s\S]*?importInput\.click\(\)/);
  assert.match(panelScript, /isQuickImport[\s\S]*?importFullBackupFile\(file\)/);
  assert.match(panelStyles, /\.ctdp-dock-actions\s*\{[\s\S]*?display:\s*grid;[\s\S]*?gap:\s*7px;[\s\S]*?visibility:\s*hidden;/);
  assert.match(panelStyles, /\.ctdp-dock-action\s*\{[\s\S]*?width:\s*40px;[\s\S]*?height:\s*40px;[\s\S]*?border-radius:\s*50%;/);
  assert.match(panelStyles, /\.ctdp-dock-action\[data-role="quick-auto-fill"\]\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
  assert.match(panelStyles, /\.ctdp-dock-launcher:hover \.ctdp-dock-actions,\s*\.ctdp-dock-launcher:focus-within \.ctdp-dock-actions\s*\{[\s\S]*?visibility:\s*visible;[\s\S]*?pointer-events:\s*auto;/);
});

test("panel toolbar emphasizes one-click fill and keeps utility actions secondary", () => {
  assert.match(panelScript, /<header class="ctdp-toolbar">[\s\S]*?ctdp-toolbar-group-left[\s\S]*?data-role="open-settings"[\s\S]*?data-role="open-data-manager"[\s\S]*?ctdp-toolbar-group-right[\s\S]*?data-role="auto-fill"[\s\S]*?data-role="regen"[\s\S]*?data-role="copy-all"/);
  assert.match(panelScript, /data-role="open-settings" aria-label="打开设置" title="打开设置"/);
  assert.match(panelScript, /data-role="open-data-manager" aria-label="打开数据管理" title="打开数据管理"/);
  assert.match(panelScript, /class="ctdp-btn ctdp-btn-action" type="button" data-role="auto-fill" aria-label="一键填充页面" title="一键填充页面"/);
  assert.match(panelScript, /class="ctdp-action-label">一键填充/);
  assert.match(panelScript, /class="ctdp-btn ctdp-btn-primary is-hidden" type="button" data-role="open-repository" aria-label="打开 GitHub 仓库" title="打开 GitHub 仓库"/);
  assert.match(panelScript, /data-role="regen" aria-label="重新生成全部" title="重新生成全部"/);
  assert.match(panelScript, /data-role="copy-all" aria-label="复制整组数据" title="复制整组数据"/);
  assert.doesNotMatch(panelScript, /data-role="collapse" aria-label="收起面板" title="收起面板"/);
  assert.doesNotMatch(panelScript, /ctdp-btn-text/);
});

test("blue action buttons and text use the shared brand blue", () => {
  assert.match(themeStyles, /--place-fill-accent-rgb:\s*43 127 216;/);
  assert.match(panelStyles, /\.ctdp-btn-action\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
  assert.match(panelStyles, /\.ctdp-switch-input:checked \+ \.ctdp-switch-track\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
  assert.match(panelStyles, /\.ctdp-dock-action\s*\{[\s\S]*?color:\s*#314566;/);
  assert.doesNotMatch(panelStyles, /rgba\(74,\s*111,\s*165,/);
});

test("single-card copy does not trigger panel-wide flash feedback", () => {
  assert.match(panelScript, /copyText\(profile\[key\],\s*\{\s*flashTone:\s*null,\s*manualFlashTone:\s*null\s*\}\)/);
  assert.match(panelScript, /copyText\(generators\.formatProfileForCopy\(state\.profile\)\)/);
});

test("single-card copy only syncs copied state instead of rerendering the full grid", () => {
  assert.match(panelScript, /function syncCopiedCardState\(\)/);
  assert.match(panelScript, /async function copyField\(key,\s*profileIndex\)\s*\{[\s\S]*?syncCopiedCardState\(\);[\s\S]*?\}/);
});

test("auto fill toggles a page aura overlay while filling targets", () => {
  assert.match(panelScript, /class="ctdp-autofill-aura" data-role="autofill-aura"/);
  assert.match(panelScript, /class="ctdp-autofill-status"/);
  assert.match(panelScript, /data-role="autofill-status-text">填写中…/);
  assert.match(panelScript, /function setAutoFillPageAuraState\(running\)/);
  assert.match(panelScript, /root\.setAttribute\("data-autofill-running",\s*String\(running\)\)/);
  assert.match(panelScript, /setAutoFillPageAuraState\(true\)[\s\S]*?try\s*\{/);
  assert.match(panelScript, /finally\s*\{[\s\S]*?setAutoFillPageAuraState\(false\)/);
});

test("auto fill status strip has a stop button that ends a stuck fill", () => {
  assert.match(panelScript, /data-role="autofill-status-text">填写中…<\/span>',\s*'\s*<button class="ctdp-autofill-stop" type="button" data-role="stop-auto-fill" aria-label="停止填充"/);
  assert.match(panelScript, /role === "stop-auto-fill"[\s\S]*?stopAutoFill\(\)/);
  assert.match(panelScript, /function stopAutoFill\(\)\s*\{[\s\S]*?autoFillAborted = true;[\s\S]*?resolveAutoFillStopped\(\)/);
  assert.match(panelScript, /await untilAutoFillStopped\(elementFormControlApi\.fillElementControl\(/);
  assert.match(panelStyles, /\.ctdp-autofill-stop\s*\{[^}]*pointer-events:\s*auto;/);
});

test("auto fill records the values it actually filled into generated history", () => {
  assert.match(panelScript, /function recordGeneratedProfile\(profile\)\s*\{[\s\S]*?profile \|\| state\.profile/);
  assert.match(panelScript, /filledProfile\[entry\.fieldKey\] = value;[\s\S]*?regenerateFieldValue\(entry\.fieldKey\)/);
  assert.match(panelScript, /finally\s*\{[\s\S]*?if \(Object\.keys\(filledProfile\)\.length\) recordGeneratedProfile\(filledProfile\);/);
});

test("one-click fill collects only empty native controls without requiring semantic matches", () => {
  const form = {};
  const rootNode = {};
  const textInput = {
    nodeType: 1,
    tagName: "INPUT",
    type: "text",
    disabled: false,
    readOnly: false,
    value: ""
  };
  const select = {
    nodeType: 1,
    tagName: "SELECT",
    disabled: false,
    value: "",
    options: []
  };
  const radioA = {
    nodeType: 1,
    tagName: "INPUT",
    type: "radio",
    name: "gender",
    form,
    getRootNode() {
      return rootNode;
    }
  };
  const radioB = {
    ...radioA,
    getRootNode() {
      return rootNode;
    }
  };
  const checkbox = {
    nodeType: 1,
    tagName: "INPUT",
    type: "checkbox",
    name: "",
    form
  };
  const filledTextInput = { ...textInput, value: "已有姓名" };
  const unknownTextInput = { ...textInput, name: "notes" };
  const unknownNumberInput = { ...textInput, type: "number", min: "10", max: "20", step: "2" };
  const passwordInput = { ...textInput, type: "password", name: "password" };
  const otpInput = { ...textInput, name: "verification_code" };
  const apiKeyInput = { ...textInput, name: "api_key" };
  const filledSelect = { ...select, value: "software" };
  const filledRadio = { ...radioA, name: "savedGender", checked: true };
  const filledCheckbox = { ...checkbox, name: "savedTags", checked: true };
  const document = {
    querySelectorAll() {
      return [textInput, unknownTextInput, unknownNumberInput, passwordInput, otpInput, apiKeyInput, filledTextInput, select, filledSelect, radioA, radioB, filledRadio, checkbox, filledCheckbox];
    }
  };

  const targets = collectPageAutoFillTargets(
    document,
    editableTargetApi,
    {
      inferFieldKeyForSmartFill(node) {
        return node === textInput || node === filledTextInput ? "fullName" : null;
      }
    }
  );

  assert.equal(targets.length, 6);
  assert.equal(targets.find((entry) => entry.fieldKey === "fullName")?.target, textInput);
  assert.deepEqual(targets.filter((entry) => entry.kind === "fallback").map((entry) => entry.target), [unknownTextInput, unknownNumberInput]);
  assert.equal(targets.find((entry) => entry.kind === "select")?.target, select);
  assert.equal(targets.find((entry) => entry.kind === "radio")?.targets.length, 2);
  assert.equal(targets.find((entry) => entry.kind === "checkbox")?.targets.length, 1);
  assert.equal(targets.some((entry) => entry.target === filledTextInput || entry.target === filledSelect), false);
  assert.equal(targets.some((entry) => entry.target === passwordInput), false);
  assert.equal(targets.some((entry) => entry.target === otpInput || entry.target === apiKeyInput), false);
  assert.equal(targets.some((entry) => entry.targets.includes(filledRadio) || entry.targets.includes(filledCheckbox)), false);
});

test("one-click fill excludes extension settings controls", () => {
  const pageInput = {
    nodeType: 1,
    tagName: "INPUT",
    type: "text",
    disabled: false,
    readOnly: false,
    value: "",
    closest() {
      return null;
    }
  };
  const extensionToggle = {
    nodeType: 1,
    tagName: "INPUT",
    type: "checkbox",
    checked: false,
    closest(selector) {
      return selector === ".ctdp-root" ? {} : null;
    }
  };
  const document = {
    querySelectorAll() {
      return [pageInput, extensionToggle];
    }
  };

  const targets = collectPageAutoFillTargets(
    document,
    editableTargetApi,
    { inferFieldKeyForSmartFill() { return "fullName"; } }
  );

  assert.deepEqual(targets.map((entry) => entry.target), [pageInput]);
});

test("one-click fill generates type-safe fallback values for unknown fields", () => {
  assert.equal(generateFallbackAutoFillValue({ type: "text", placeholder: "日" }, function () { return 0; }), "1");
  assert.equal(generateFallbackAutoFillValue({ type: "number", labels: [{ textContent: "还款日" }] }, function () { return 0.999999; }), "31");
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "10", max: "20", step: "2" }, function () { return 0.5; }), "16");
  assert.equal(generateFallbackAutoFillValue({ type: "number" }, function () { return 0.999999; }), "999");
  assert.equal(generateFallbackAutoFillValue({ type: "tel" }, function () { return 0.5; }), "550000");
  assert.equal(generateFallbackAutoFillValue({ type: "email" }, function () { return 0.5; }), "test550000@example.com");
  assert.equal(generateFallbackAutoFillValue({ type: "url" }, function () { return 0.5; }), "https://example.com/550000");
  assert.equal(generateFallbackAutoFillValue({ type: "text", maxLength: 4 }, function () { return 0.5; }), "测试55");
  assert.equal(generateFallbackAutoFillValue({ type: "text", name: "contractAmount" }, function () { return 0.5; }), "550000");
  assert.equal(generateFallbackAutoFillValue({ type: "text", placeholder: "请输入建筑面积" }, function () { return 0.5; }), "550000");
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "占用比例" }], maxLength: 3 }, function () { return 0.5; }), "51");
  assert.equal(generateFallbackAutoFillValue({ type: "text", placeholder: "额外说明" }, function () { return 0.5; }), "测试550000");
  assert.match(panelScript, /entry\.kind === "fallback"[\s\S]*?fillEditableTarget\(entry\.target, value\)/);
});

test("one-click fill matches English numeric keywords as whole words", () => {
  const fill = (name) => generateFallbackAutoFillValue({ type: "text", name }, function () { return 0.5; });
  assert.equal(fill("registrationNo"), "测试550000");
  assert.equal(fill("operationDesc"), "测试550000");
  assert.equal(fill("remarkTextarea"), "测试550000");
  assert.equal(fill("areaName"), "测试550000");
  assert.equal(fill("area_code"), "测试550000");
  assert.equal(fill("buildingArea"), "550000");
  assert.equal(fill("unit_price"), "550000");
  assert.equal(fill("totalQty"), "550000");
  assert.equal(fill("interestRate"), "51");
  assert.equal(fill("createTime"), "测试550000");
});

test("one-click fill keeps percent and day fallbacks within a sensible range", () => {
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "税率" }] }, function () { return 0.999999; }), "100");
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "日利率" }] }, function () { return 0.5; }), "51");
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "日限额" }] }, function () { return 0.5; }), "550000");
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "生日" }] }, function () { return 0.5; }), "测试550000");
  assert.equal(generateFallbackAutoFillValue({ type: "text", labels: [{ textContent: "日期" }] }, function () { return 0.5; }), "测试550000");
  assert.equal(generateFallbackAutoFillValue({ type: "number", labels: [{ textContent: "百分比" }] }, function () { return 0.999999; }), "100");
});

test("one-click fill respects number min/max even for day fields", () => {
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "1", max: "7", labels: [{ textContent: "账单日" }] }, function () { return 0.999999; }), "7");
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "1000" }, function () { return 0; }), "1000");
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "1000" }, function () { return 0.999999; }), "1999");
  assert.equal(generateFallbackAutoFillValue({ type: "number", max: "-5" }, function () { return 0.999999; }), "-5");
  assert.equal(generateFallbackAutoFillValue({ type: "number", max: "-5" }, function () { return 0; }), "-1004");
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "0", max: "1", step: "0.25" }, function () { return 0.5; }), "0.5");
  assert.equal(generateFallbackAutoFillValue({ type: "number", min: "-Infinity", max: "Infinity" }, function () { return 0.999999; }), "999");
});

test("one-click fill treats Element UI input-number and spinbutton inputs as numbers", () => {
  const elementUiInput = {
    type: "text",
    min: "1",
    max: "10",
    closest(selector) { return selector === ".el-input-number" ? {} : null; }
  };
  assert.equal(generateFallbackAutoFillValue(elementUiInput, function () { return 0.999999; }), "10");
  const spinbutton = {
    type: "text",
    getAttribute(name) {
      return { role: "spinbutton", "aria-valuemin": "5", "aria-valuemax": "8" }[name] || null;
    }
  };
  assert.equal(generateFallbackAutoFillValue(spinbutton, function () { return 0; }), "5");
});

test("one-click fill uses disconnected Element form labels for numeric fallback", () => {
  const previousApi = globalThis.ChromeTestDataOfflineFormSnapshot;
  globalThis.ChromeTestDataOfflineFormSnapshot = {
    buildOfflineFormFieldSnapshot(target) {
      return {
        ariaLabel: "",
        id: "",
        labelledByTexts: [target.formLabel],
        labels: [],
        name: "",
        placeholder: "请输入"
      };
    }
  };
  try {
    assert.equal(generateFallbackAutoFillValue({ type: "text", formLabel: "房屋建筑面积" }, function () { return 0.5; }), "550000");
    assert.equal(generateFallbackAutoFillValue({ type: "text", formLabel: "房屋总价" }, function () { return 0.5; }), "550000");
  } finally {
    if (previousApi) globalThis.ChromeTestDataOfflineFormSnapshot = previousApi;
    else delete globalThis.ChromeTestDataOfflineFormSnapshot;
  }
});

test("one-click fill limits targets to the active modal form", () => {
  const pageSearch = {
    nodeType: 1,
    tagName: "INPUT",
    type: "search",
    disabled: false,
    readOnly: false,
    value: ""
  };
  const modalInput = {
    nodeType: 1,
    tagName: "INPUT",
    type: "text",
    disabled: false,
    readOnly: false,
    value: ""
  };
  const modal = {
    hidden: false,
    getAttribute() {
      return null;
    },
    getClientRects() {
      return [{}];
    },
    querySelectorAll() {
      return [modalInput];
    }
  };
  const document = {
    querySelectorAll(selector) {
      return selector.includes("dialog[open]") ? [modal] : [pageSearch, modalInput];
    }
  };

  const targets = collectPageAutoFillTargets(
    document,
    editableTargetApi,
    {
      inferFieldKeyForSmartFill(node) {
        return node === modalInput ? "fullName" : "mobile";
      }
    }
  );

  assert.equal(targets.length, 1);
  assert.equal(targets[0].target, modalInput);
  assert.equal(targets.some((entry) => entry.target === pageSearch), false);
});

test("one-click fill detects existing values for text, choices and Element controls", () => {
  assert.match(panelScript, /var entry = targets\[i\];\s*if \(hasAutoFillTargetValue\(entry\)\) continue;/);
  assert.equal(hasAutoFillTargetValue({ target: { value: "已有值" }, targets: [] }), true);
  assert.equal(hasAutoFillTargetValue({ target: { isContentEditable: true, textContent: "已有内容" }, targets: [] }), true);
  assert.equal(hasAutoFillTargetValue({ kind: "radio", targets: [{ checked: false }, { checked: true }] }), true);
  assert.equal(hasAutoFillTargetValue({ kind: "temporal", targets: [{ value: "2026-08-28" }] }), true);
  assert.equal(hasAutoFillTargetValue({
    adapter: "element",
    kind: "select",
    root: {
      querySelector(selector) {
        return selector === ".el-tag" ? {} : null;
      }
    },
    targets: []
  }), true);
  assert.equal(hasAutoFillTargetValue({ target: { value: "" }, targets: [] }), false);
});

test("one-click fill deduplicates Element component internals into one adapter target", () => {
  const selectRoot = {};
  const selectInput = { id: "select-input" };
  const selectSearchInput = { id: "select-search-input" };
  const elementEntry = {
    adapter: "element",
    kind: "select",
    root: selectRoot,
    target: selectInput,
    targets: [selectRoot]
  };
  const targets = collectPageAutoFillTargets(
    {
      querySelectorAll() {
        return [selectInput, selectSearchInput];
      }
    },
    editableTargetApi,
    {
      inferFieldKeyForSmartFill() {
        return null;
      }
    },
    {
      describeElementControl(node) {
        return node === selectInput || node === selectSearchInput ? elementEntry : null;
      }
    }
  );

  assert.deepEqual(targets, [elementEntry]);
});

test("dock reuses one text bubble and keeps backup reminders until dismissed", () => {
  assert.match(panelScript, /data-role="dock-message"[^>]*hidden/);
  assert.match(panelScript, /data-role="run-dock-message-action" aria-live="polite" disabled/);
  assert.match(panelScript, /data-role="dismiss-dock-message" aria-label="关闭提醒"/);
  assert.match(panelScript, /function showDockMessage\(message,\s*ensureVisible,\s*dismissible,\s*onDismiss,\s*onAction,\s*actionTitle\)/);
  assert.match(panelScript, /showDockMessage\("填完啦！"\)/);
  assert.match(panelScript, /if \(!snap\.visible\) panelState\.toggleCollapsed\(\)/);
  assert.match(panelScript, /if \(!dismissible\) dockMessageTimer = win\.setTimeout\(hideDockMessage,\s*4000\)/);
  assert.match(panelScript, /const actionTrigger = event\.target\.closest\('\[data-role="run-dock-message-action"\]'\)[\s\S]*?if \(actionTrigger && dockMessageAction\)[\s\S]*?Promise\.resolve\(\)\.then\(dockMessageAction\)[\s\S]*?const trigger = event\.target\.closest\("\[data-role\]"\)/);
  assert.match(panelScript, /role === "dismiss-dock-message"[\s\S]*?const onDismiss = dockMessageDismiss;[\s\S]*?hideDockMessage\(\);[\s\S]*?if \(onDismiss\) onDismiss\(\)/);
  assert.match(orchestratorScript, /type:\s*"read-backup-reminder-state"/);
  assert.match(orchestratorScript, /showDockMessage\([\s\S]*?message \|\| "该备份数据啦！"[\s\S]*?panelController\.exportFullBackup\(\)\.then\(dismissBackupReminder\)/);
  assert.match(panelScript, /function hideDismissibleDockMessage\(\)\s*\{[\s\S]*?if \(dockMessageDismiss\) hideDockMessage\(\)/);
  assert.match(orchestratorScript, /message\.type === "hide-backup-reminder"[\s\S]*?panelController\.hideDismissibleDockMessage\(\)/);
  assert.match(panelStyles, /\.ctdp-dock-message-action:not\(:disabled\)\s*\{[\s\S]*?cursor:\s*pointer;/);
  assert.match(panelStyles, /\.ctdp-dock-message-action:focus-visible/);
  assert.match(panelStyles, /\.ctdp-dock-message\s*\{[\s\S]*?right:\s*64px;/);
  assert.match(panelStyles, /\.ctdp-dock-message-close\s*\{[\s\S]*?top:\s*-8px;[\s\S]*?left:\s*-8px;/);
  assert.match(panelStyles, /\.ctdp-dock-message-close:focus-visible/);
});

test("collapsing hides the dock when the site or global floating icon setting is disabled", () => {
  assert.match(panelScript, /function collapse\(\)\s*\{[\s\S]*?if \(shouldShowFloatingIcon\(\)\) panelState\.collapse\(\);[\s\S]*?else panelState\.hide\(\);[\s\S]*?updatePanelState\(\);[\s\S]*?\}/);
});

test("panel footer renders version info and update trigger while keeping fallback copy hidden by default", () => {
  assert.doesNotMatch(panelScript, /ctdp-status-text/);
  assert.doesNotMatch(panelScript, /ctdp-status-time/);
  assert.doesNotMatch(panelScript, /data-role="status"/);
  assert.doesNotMatch(panelScript, /data-role="status-time"/);
  assert.doesNotMatch(panelScript, /<footer class="ctdp-footer">[\s\S]*?data-role="copy-all"/);
  assert.match(panelScript, /<footer class="ctdp-footer" data-role="footer">/);
  assert.match(panelScript, /data-role="panel-version"/);
  assert.match(panelScript, /class="ctdp-footer-status is-hidden" data-role="version-status" data-tone="muted"/);
  assert.match(panelScript, /class="ctdp-btn ctdp-footer-btn is-hidden" type="button" data-role="check-update" aria-label="检查更新" title="检查更新"/);
  assert.doesNotMatch(panelScript, /data-role="footer" hidden/);
});

test("github button, check-update button and version-status are hidden by default and controlled by runtime probe", () => {
  assert.match(panelScript, /class="[^"]*\bis-hidden\b[^"]*"[^>]*data-role="open-repository"/);
  assert.match(panelScript, /class="[^"]*\bis-hidden\b[^"]*"[^>]*data-role="check-update"/);
  assert.match(panelScript, /class="[^"]*\bis-hidden\b[^"]*"[^>]*data-role="version-status"/);
  assert.doesNotMatch(panelScript, /navigator\.onLine/);
  assert.doesNotMatch(panelScript, /addEventListener\("online"/);
  assert.doesNotMatch(panelScript, /addEventListener\("offline"/);
  assert.doesNotMatch(panelScript, /requestGithubControlsRefresh/);
  assert.doesNotMatch(panelScript, /refreshGithubControls/);
  assert.doesNotMatch(panelScript, /shouldRevealGithubControls/);
  assert.match(panelScript, /async function checkForUpdates\(\)/);
});

test("panel footer adds a settings entry and the panel includes a dedicated settings view", () => {
  assert.match(panelScript, /<header class="ctdp-toolbar"[\s\S]*?data-role="open-settings"/);
  assert.doesNotMatch(panelScript, /<footer class="ctdp-footer"[\s\S]*?data-role="open-settings"/);
  assert.match(panelScript, /data-role="settings-view"/);
  assert.match(panelScript, /data-role="settings-back" aria-label="返回主面板" title="返回主面板"/);
  assert.doesNotMatch(panelScript, /按类型展开设置，一次专注一组|ctdp-settings-subtitle/);
  assert.match(panelScript, /data-role="site-feature-toggle"/);
  assert.match(panelScript, /data-role="site-feature-status"/);
  assert.match(panelScript, /data-role="floating-icon-toggle"/);
  assert.match(panelScript, /显示悬浮图标/);
  assert.match(panelScript, /开启后仅在已启用的站点自动显示/);
  assert.match(panelScript, /data-role="floating-icon-size"/);
  assert.match(panelScript, /<option value="large"[\s\S]*?>大号<\/option>[\s\S]*?<option value="medium"[\s\S]*?>中号<\/option>[\s\S]*?<option value="small"[\s\S]*?>小号<\/option>/);
  assert.match(panelScript, /data-site-feature-enabled/);
  assert.match(panelScript, /root\.setAttribute\("data-site-feature-enabled",\s*String\(state\.siteFeatureEnabled\)\)/);
  assert.match(panelScript, /当前站点已启用智能识别和右键标注/);
  assert.match(panelScript, /当前站点已停用智能识别和右键标注/);
  assert.doesNotMatch(panelScript, /关闭后，当前站点不启用智能识别和右键标注，其余功能不受影响/);
  assert.doesNotMatch(panelScript, /填充项选择|field-visibility|visibleFieldKeys/);
  assert.doesNotMatch(panelScript, /导出标注数据|导入标注数据|脱敏导出/);
  assert.match(panelScript, /renderSettingsActionMarkup\("export-full-backup"/);
  assert.match(panelScript, /renderSettingsActionMarkup\("import-full-backup"/);
  assert.match(panelScript, /data-role="import-file"/);
});

test("floating icon preference restores only on enabled sites and syncs across open tabs", () => {
  assert.match(panelScript, /FLOATING_ICON_ENABLED_STORAGE_KEY\s*=\s*"ctdp\.floatingIconEnabled\.v1"/);
  assert.match(panelScript, /floatingIconEnabled:\s*true/);
  assert.match(panelScript, /return state\.floatingIconEnabled && state\.siteFeatureEnabled/);
  assert.match(panelScript, /shouldShowFloatingIcon\(\) && !snap\.visible[\s\S]*?panelState\.showCollapsed\(\)/);
  assert.match(panelScript, /!shouldShowFloatingIcon\(\) && snap\.collapsed[\s\S]*?panelState\.hide\(\)/);
  assert.match(panelScript, /loadFloatingIconEnabled\(\)\.then\(loadSiteFeatureEnabled\)/);
  assert.match(panelScript, /chrome\.storage\.onChanged\.addListener/);
  assert.match(panelScript, /changes\[FLOATING_ICON_ENABLED_STORAGE_KEY\]\.newValue/);
  assert.match(panelScript, /changes\[SITE_FEATURE_ENABLED_STORAGE_KEY\][\s\S]*?loadSiteFeatureEnabled\(\)/);
  assert.match(panelScript, /if \(shouldShowFloatingIcon\(\)\) panelState\.collapse\(\);[\s\S]*?else panelState\.hide\(\)/);
  assert.match(panelScript, /if \(ensureVisible && shouldShowFloatingIcon\(\)\)/);
  assert.match(panelScript, /if \(panelState\.snapshot\(\)\.collapsed\) panelState\.expand\(\);[\s\S]*?else panelState\.toggleVisible\(\)/);
});

test("floating logo size defaults to medium and supports large medium and small", () => {
  assert.match(panelScript, /FLOATING_ICON_SIZE_STORAGE_KEY\s*=\s*"ctdp\.floatingIconSize\.v1"/);
  assert.match(panelScript, /floatingIconSize:\s*"medium"/);
  assert.match(panelScript, /size === "large" \|\| size === "small" \? size : "medium"/);
  assert.match(panelScript, /changes\[FLOATING_ICON_SIZE_STORAGE_KEY\]\.newValue/);
  assert.match(panelStyles, /\.ctdp-dock-icon\s*\{[\s\S]*?width:\s*34px;[\s\S]*?height:\s*34px;/);
  assert.match(panelStyles, /data-floating-icon-size="large"[\s\S]*?width:\s*42px;[\s\S]*?height:\s*42px;/);
  assert.match(panelStyles, /data-floating-icon-size="small"[\s\S]*?width:\s*26px;[\s\S]*?height:\s*26px;/);
});

test("settings groups use an exclusive accordion with current-site settings open by default", () => {
  assert.match(panelScript, /data-settings-section="' \+ key \+ '"'/);
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"site"[\s\S]*?true,\s*"site-feature-status"/);
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"experience"[\s\S]*?false,\s*"focus-style-note"/);
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"ai"[\s\S]*?false,\s*"ai-recognition-status"/);
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"data"[\s\S]*?false\s*\)/);
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"site"[\s\S]*?renderSettingsSectionMarkup\(\s*"data"[\s\S]*?renderSettingsSectionMarkup\(\s*"experience"[\s\S]*?renderSettingsSectionMarkup\(\s*"ai"/);
  assert.match(panelScript, /function setupSettingsAccordion\(\)/);

  const sections = [{ open: true }, { open: true }, { open: false }];
  closeOtherSettingsSections(sections, sections[1]);
  assert.deepEqual(sections.map(function (section) { return section.open; }), [false, true, false]);
});

test("AI switch is off by default and only reveals its configuration while enabled", () => {
  assert.match(panelScript, /aiRecognitionConfig:\s*\{[\s\S]*?enabled:\s*false/);
  assert.match(panelScript, /data-role="ai-recognition-config"' \+ \(config\.enabled \? "" : " hidden"\)/);
  assert.match(panelScript, /aiRecognitionConfigPanel\.hidden = !state\.aiRecognitionConfig\.enabled/);
  assert.match(panelScript, /role="ai-recognition-toggle"/);
  assert.match(panelScript, /toggleAiRecognitionEnabled\(aiRecognitionTrigger\.checked\)/);
});

test("data settings keep backup and restore visible while nesting annotation tools", () => {
  assert.match(panelScript, /自动备份全部数据到本地/);
  assert.match(panelScript, /Chrome 122 以下请使用手动备份与恢复/);
  assert.match(panelScript, /state\.localAnnotationFileSupported \? "" : " disabled"/);
  assert.match(panelScript, /data-role="local-annotation-file-toggle"/);
  assert.match(panelScript, /open-local-annotation-permission/);
  assert.match(panelScript, /enable-local-annotation-file/);
  assert.match(panelScript, /已恢复本地全量数据自动备份/);
  assert.match(panelScript, /reauthorize-local-annotation-file/);
  assert.match(panelScript, /恢复目录权限/);
  assert.match(panelScript, /目录权限需要重新确认/);
  assert.match(panelScript, /data-role="change-local-annotation-file-directory"' \+ \(canChangeLocalAnnotationFileDirectory\(\) \? "" : " hidden"\) \+ '>更换目录<\/button>/);
  assert.match(panelScript, /localAnnotationFileChangeDirectoryButton\.hidden = !canChangeLocalAnnotationFileDirectory\(\)/);
  assert.match(panelScript, /type: "open-local-annotation-permission", mode: "change"/);
  assert.match(localAnnotationPermissionScript, /get\("mode"\) === "change"/);
  assert.match(localAnnotationPermissionScript, /api\.changeDirectory\(directoryHandle, undefined, preserveExisting\)/);
  assert.match(localAnnotationPermissionScript, /自动备份继续使用原目录/);
  assert.match(panelScript, /本地目录不可用，已关闭全量数据自动备份/);
  assert.match(localAnnotationPermissionScript, /id: "place-fill-user-data"/);
  assert.match(localAnnotationPermissionScript, /isPersistentDirectoryPermissionSupported\(\)/);
  assert.match(localAnnotationPermissionScript, /mode: "readwrite"/);
  assert.match(localAnnotationPermissionScript, /startIn: "documents"/);
  assert.match(localAnnotationPermissionScript, /queryPermission\(\{ mode: "readwrite" \}\) === "prompt"/);
  assert.match(localAnnotationPermissionScript, /window\.confirm/);
  assert.match(localAnnotationPermissionScript, /取消：保留并恢复已有本地备份/);
  assert.match(orchestratorScript, /prepare-local-annotation-file/);
  assert.match(orchestratorScript, /本地数据目录需要重新授权/);
  assert.match(orchestratorScript, /showLocalAnnotationPermissionReminder/);
  assert.match(orchestratorScript, /open-local-annotation-permission/);
  assert.match(readFileSync(join(here, "..\/extension\/src\/smart-fill.js"), "utf8"), /sync-local-annotation-file/);
  assert.match(panelScript, /renderSettingsActionMarkup\("export-full-backup"[\s\S]*?renderSettingsActionMarkup\("import-full-backup"/);
  assert.doesNotMatch(panelScript, /export-overrides|import-overrides|export-sanitized-overrides/);
});

test("settings view supports full data backup and restore", () => {
  // 读写细节在 storage-mirror.js（见 storage-mirror.test.mjs），面板只负责下载与恢复后的刷新
  assert.match(panelScript, /userDataBackupApi\.readFullBackupPayload\(\)/);
  assert.match(panelScript, /userDataBackupApi\.applyFullBackupPayload\(payload/);
  assert.match(panelScript, /function exportFullBackup\(\)/);
  assert.match(panelScript, /function importFullBackupFile\(file\)/);
  assert.match(panelScript, /place-fill-full-backup\.json/);
});

test("panel renders and copies every supported field category", () => {
  assert.match(panelScript, /const visBodyKeys = fieldKeys\.filter/);
  assert.match(panelScript, /HIDDEN_BIZCARD_FIELD_KEYS\s*=\s*\["account"\]/);
  assert.match(panelScript, /formatProfileForCopy\(state\.profile\)/);
  assert.doesNotMatch(panelScript, /visibleFieldKeys|fieldVisibilityApi/);
});

test("manual copy fallback uses accurate failure wording instead of browser support wording", () => {
  assert.match(panelScript, /自动复制失败时，按 <strong>Ctrl\/Cmd \+ C<\/strong> 手动复制/);
  assert.doesNotMatch(panelScript, /自动复制被阻止时/);
});

test("panel copy falls back to execCommand before showing the manual copy box", () => {
  assert.match(panelScript, /catch \(_\) \{\}\s*\}\s*if \(copyTextWithExecCommand\(text, document\)\) \{\s*hideFallback\(\);/);
});

test("execCommand copy fallback copies via a temporary textarea and restores focus", () => {
  function createFakeDocument(execResult) {
    const appended = [];
    const doc = {
      copiedValue: null,
      focusRestored: 0,
      body: {
        appendChild(node) { appended.push(node); node.parent = appended; }
      },
      createElement(tagName) {
        return {
          tagName,
          value: "",
          style: {},
          attributes: {},
          setAttribute(name, value) { this.attributes[name] = value; },
          select() { doc.selected = this; },
          remove() { appended.splice(appended.indexOf(this), 1); }
        };
      },
      execCommand(command) {
        if (execResult instanceof Error) throw execResult;
        if (command === "copy") doc.copiedValue = doc.selected.value;
        return execResult;
      }
    };
    doc.activeElement = { focus() { doc.focusRestored += 1; } };
    doc.appended = appended;
    return doc;
  }

  const okDoc = createFakeDocument(true);
  assert.equal(copyTextWithExecCommand("张三", okDoc), true);
  assert.equal(okDoc.copiedValue, "张三");
  assert.equal(okDoc.selected.attributes.readonly, "");
  assert.equal(okDoc.appended.length, 0);
  assert.equal(okDoc.focusRestored, 1);

  const rejectedDoc = createFakeDocument(false);
  assert.equal(copyTextWithExecCommand("张三", rejectedDoc), false);
  assert.equal(rejectedDoc.appended.length, 0);

  const throwingDoc = createFakeDocument(new Error("blocked"));
  assert.equal(copyTextWithExecCommand("张三", throwingDoc), false);
  assert.equal(throwingDoc.appended.length, 0);

  assert.equal(copyTextWithExecCommand("张三", null), false);
});

test("smart fill menu supports right-click manual annotation and regenerates only the used field", () => {
  assert.match(panelScript, /ChromeTestDataDataRecords/);
  assert.match(panelScript, /recordGeneratedProfile/);
  assert.match(panelScript, /function regenerateFieldValue\(fieldKey\)/);
  assert.match(panelScript, /siteFeatureEnabled:\s*siteFeatureToggleApi\.getDefaultSiteFeatureEnabled\(\)/);
  assert.match(panelScript, /readSiteFeatureEnabled\(\{ scope: getCurrentScopeKey\(\) \}\)/);
  assert.match(panelScript, /scopeClient\.setSiteFeatureEnabled/);
  assert.match(smartfillScript, /function renderSmartFillMenuMarkup\(primaryFieldKey\)/);
  assert.match(smartfillScript, /function resolveFocusTargetSurfaceColor\(target\)/);
  assert.match(smartfillScript, /--ctdp-smartfocus-surface/);
  assert.match(smartfillScript, /const FOCUS_RING_FADE_OUT_MS = 120/);
  assert.match(smartfillScript, /function scheduleFocusTargetMarkerClear\(target\)/);
  assert.match(smartfillScript, /target\.setAttribute\("data-ctdp-smartfocus-visible", "true"\)/);
  assert.match(smartfillScript, /target\.removeAttribute\("data-ctdp-smartfocus-visible"\)/);
  assert.match(smartfillScript, /const isEnabled = typeof opts\.isEnabled === "function"/);
  assert.match(smartfillScript, /if \(!isEnabled\(\)\) \{\s*hideSmartButton\(\);\s*return;\s*\}/);
  assert.match(smartfillScript, /fillCurrentTarget\(fieldKey\)[\s\S]*?onFieldFilled\(fieldKey\)/);
  assert.match(smartfillScript, /function fillTarget\(target,\s*fieldKey\)/);
  assert.match(smartfillScript, /function renderAddFavoriteTriggerMarkup\(\)/);
  assert.match(smartfillScript, /data-role="smart-fill-add-favorite"/);
  assert.match(smartfillScript, /const noteAttributes = item\.noteText/);
  assert.match(smartfillScript, /data-note="' \+ escapeHtml\(item\.noteText\) \+ '"/);
  assert.match(smartfillScript, /data-recommend-note-popover/);
  assert.doesNotMatch(smartfillScript, /title="' \+ escapeHtml\(item\.noteText\) \+ '"/);
  assert.match(smartfillScript, /Promise\.resolve\(onAddCurrentPageToFavorites\(\)\)/);
  assert.doesNotMatch(smartfillScript, /currentFavoriteId|favoriteByTarget|getCurrentPageFavorite|onRemoveFavorite/);
  assert.match(panelScript, /showDockMessage\("数据重复，已收藏", true\)/);
  assert.match(panelScript, /showDockMessage\("收藏成功", true\)/);
  assert.match(smartfillScript, /function buildRecommendationItems\(fieldKey,\s*favoriteProfiles\)/);
  assert.match(smartfillScript, /function refreshRecommendationItems\(target,\s*fieldKey\)/);
  assert.match(smartfillScript, /if \(showRecommendations !== false\) refreshRecommendationItems\(target,\s*fieldKey\);/);
  assert.doesNotMatch(smartfillScript, /smart-fill-recommend-trigger/);
  assert.match(smartfillScript, /if \(!fieldKey \|\| !smartFillApi\.getSupportedFieldKeys\(\)\.includes\(fieldKey\)\)/);
  assert.match(smartfillScript, /if \(role === "smart-fill-trigger"\) \{[\s\S]*?fillCurrentTarget\(activeSmartFieldKey\)/);
  assert.doesNotMatch(smartfillScript, /if \(role === "smart-fill-item"\)/);
  assert.doesNotMatch(smartfillScript, /已填充推荐数据/);
  assert.doesNotMatch(smartfillScript, /data-role="smart-fill-status"/);
  assert.doesNotMatch(smartfillScript, /function showStatusMessage\(/);
  assert.doesNotMatch(smartfillScript, /setSmartButtonExpanded|data-expanded|addEventListener\("mouseenter"|addEventListener\("mouseleave"/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"contextmenu"/);
  assert.match(orchestratorScript, /sync-site-feature-context-menu/);
  assert.match(orchestratorScript, /onAddCurrentPageToFavorites:\s*panelController\.addCurrentPageToFavorites/);
  assert.match(orchestratorScript, /listRecommendedProfiles:/);
  assert.match(orchestratorScript, /getCurrentScope:\s*scopeClient\.getScope,/);
  assert.match(orchestratorScript, /message\.type === "apply-smart-fill-override"/);
  assert.match(orchestratorScript, /message\.type === "suppress-smart-fill-recognition"/);
  assert.match(orchestratorScript, /message\.type === "clear-smart-fill-override"/);
  assert.match(orchestratorScript, /message\.type === "add-current-page-to-favorites"/);
  assert.match(orchestratorScript, /panelController\.addCurrentPageToFavorites\(\)/);
  assert.match(orchestratorScript, /onSiteFeatureEnabledChanged/);
  assert.match(orchestratorScript, /isEnabled:\s*panelController\.isSiteFeatureEnabled/);
  assert.match(orchestratorScript, /setManualFieldOverride/);
  assert.match(orchestratorScript, /smartFillApi\.MANUAL_FIELD_OVERRIDE_NONE/);
  assert.match(orchestratorScript, /smartFillController\.fillTarget\(target,\s*message\.fieldKey\)/);
  assert.match(orchestratorScript, /clearManualFieldOverride/);
  assert.match(orchestratorScript, /syncTarget/);
  assert.doesNotMatch(smartfillScript, /focusRing\.className\s*=\s*"ctdp-smartfocus"/);
  assert.doesNotMatch(smartfillScript, /function setFocusRingPosition/);
  assert.doesNotMatch(smartfillScript, /function showFocusRing/);
  assert.doesNotMatch(smartfillScript, /let smartCollapseTimer = null/);
  assert.doesNotMatch(smartfillScript, /function scheduleSmartButtonCollapse\(\)/);
  assert.doesNotMatch(smartfillScript, /function cancelSmartButtonCollapse\(\)/);
});

test("content script is reduced to orchestration across dedicated controllers", () => {
  assert.match(orchestratorScript, /createContentScriptPanelController/);
  assert.match(orchestratorScript, /createContentScriptSmartFillController/);
  assert.match(orchestratorScript, /panelController\.mount\(\)/);
  assert.match(orchestratorScript, /smartFillController\.mount\(\)/);
  assert.match(orchestratorScript, /panelController\.toggleVisible\(\)/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"focusin",[\s\S]*?panelController\.handleDocumentFocusIn\(event\.target\)/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"pointerdown",[\s\S]*?panelController\.handleDocumentPointerDown\(event\.target\);[\s\S]*?smartFillController\.handleDocumentPointerDown\(event\.target\)/);
  assert.match(smartfillScript, /function handleDocumentPointerDown\(target\)[\s\S]*?if \(!smartButton \|\| smartButton\.hidden \|\| isInteractionTarget\(target\)\) return;[\s\S]*?if \(editableTarget === activeSmartTarget\) return;[\s\S]*?hideSmartButton\(\);[\s\S]*?focusedTarget\.blur\(\)/);
  assert.match(orchestratorScript, /smartFillController\.resolveManualOverrideTarget\(\)/);
});

test("clear user data requires confirmation, clears only annotations and handles failure", async () => {
  let confirmed = false;
  let writes = 0;
  let refreshes = 0;
  let fail = false;
  let release;
  const controller = (panelControllerPkg.default || panelControllerPkg).createContentScriptPanelController({
    document: {},
    window: { confirm(message) {
      assert.match(message, /所有站点的自定义标注/);
      assert.match(message, /不会清空/);
      return confirmed;
    } },
    generators: { generateProfile() { return {}; } },
    panelStateApi: { createPanelState() { return {}; } },
    fieldMetaApi: { getFieldKeys() { return []; } },
    siteFeatureToggleApi: { getDefaultSiteFeatureEnabled() { return false; } },
    onOverridesImported() { refreshes += 1; },
    smartFillApi: { async replaceManualFieldOverrides(value) {
      assert.deepEqual(value, {});
      writes += 1;
      if (fail) return false;
      await new Promise(resolve => { release = resolve; });
      return true;
    } }
  });
  assert.equal(await controller.clearUserData(), false);
  assert.equal(writes, 0);
  confirmed = true;
  const pending = controller.clearUserData();
  assert.equal(await controller.clearUserData(), false);
  release();
  assert.equal(await pending, true);
  assert.equal(writes, 1);
  assert.equal(refreshes, 1);
  fail = true;
  assert.equal(await controller.clearUserData(), false);
  assert.equal(refreshes, 1);
});

test("settings show the recognized system with a manage link and no switch on non-local hosts", () => {
  const markup = renderSystemScopeMarkup(
    { fallbackScope: "host:crm.example.com", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } },
    { isLocalHost: false, systems: [{ id: "a", name: "客户管理" }] }
  );

  assert.match(markup, /data-role="system-scope-label">当前系统：客户管理</);
  assert.match(markup, /data-role="open-system-manager">管理系统</);
  assert.doesNotMatch(markup, /system-scope-select|切换系统/);
});

test("settings show the fallback scope for unrecognized pages without a manage link", () => {
  const markup = renderSystemScopeMarkup(
    { fallbackScope: "host:example.com", marker: null, scope: "host:example.com", system: null },
    { isLocalHost: false }
  );

  assert.match(markup, /未识别（host:example\.com）/);
  assert.doesNotMatch(markup, /open-system-manager|管理系统/);
});

test("local hosts get a system switch with automatic recognition and the manual pick selected", () => {
  const automatic = renderSystemScopeMarkup(
    { fallbackScope: "host:localhost:5173", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } },
    { isLocalHost: true, systems: [{ id: "a", name: "客户管理" }, { id: "b", name: "<订单>" }] }
  );
  assert.match(automatic, /<span class="ctdp-settings-row-note">切换系统<\/span>/);
  assert.match(automatic, /<select class="ctdp-settings-select" data-role="system-scope-select" aria-label="切换系统">/);
  assert.match(automatic, /<option value="" selected>自动识别<\/option>/);
  assert.match(automatic, /<option value="a">客户管理<\/option>/);
  assert.match(automatic, /<option value="b">&lt;订单&gt;<\/option>/);

  const manual = renderSystemScopeMarkup(
    { fallbackScope: "host:localhost:5173", marker: { id: "c", manual: true, name: "报表" }, scope: "system:c", system: { id: "c", name: "报表" } },
    { isLocalHost: true, systems: [] }
  );
  assert.match(manual, /<option value="">自动识别<\/option>/);
  assert.match(manual, /<option value="c" selected>报表<\/option>/);

  const unrecognized = renderSystemScopeMarkup(
    { fallbackScope: "host:localhost:5173", marker: null, scope: "host:localhost:5173", system: null },
    { isLocalHost: true, systems: [] }
  );
  assert.match(unrecognized, /未识别（host:localhost:5173）/);
  assert.match(unrecognized, /data-role="system-scope-select"/);
});

test("the current-site settings render the system row below the toggle and route actions through the scope client", () => {
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"site"[\s\S]*?renderSiteFeatureToggleMarkup\(\) \+ renderSystemScopeRowMarkup\(\)/);
  assert.match(panelScript, /class="ctdp-settings-row ctdp-settings-row-static ctdp-system-scope" data-role="system-scope"/);
  assert.match(panelScript, /systemScopeApi\.classifyHost\(win\.location\.hostname\) === "local"/);
  assert.match(panelScript, /type: "open-data-manager-page",\s*scope: getCurrentScopeKey\(\),\s*view: "systems",\s*systemId: resolution && resolution\.system && resolution\.system\.id \? resolution\.system\.id : ""/);
  assert.match(panelScript, /closest\('\[data-role="system-scope-select"\]'\)[\s\S]*?selectSystem\(systemScopeTrigger\.value\)/);
  // A rejected switch (null from the scope client) re-renders the row and surfaces 「切换系统失败」.
  assert.match(panelScript, /const selected = await scopeClient\.selectSystem\(systemId \|\| null\);\s*syncSystemScopeRow\(\);\s*if \(!selected\) throw new Error\("切换系统失败"\);/);
  assert.match(panelScript, /if \(scopeClient\) await scopeClient\.setSiteFeatureEnabled\(enabled\)/);
  assert.match(panelStyles, /\.ctdp-system-scope-link\s*\{/);
  assert.match(panelStyles, /\.ctdp-system-scope-switch\s*\{/);
  assert.doesNotMatch(panelStyles, /\.ctdp-system-scope[^{]*\{[^}]*&/);
});

test("the panel reads the site toggle under the scope client's current scope", async () => {
  const toggleScopes = [];
  let scope = "host:localhost:5173";
  const controller = (panelControllerPkg.default || panelControllerPkg).createContentScriptPanelController({
    document: {},
    window: { location: { hostname: "localhost" } },
    generators: { generateProfile() { return {}; } },
    panelStateApi: { createPanelState() { return { hide() {}, showCollapsed() {}, snapshot() { return { collapsed: false, visible: false }; } }; } },
    fieldMetaApi: { getFieldKeys() { return []; } },
    scopeClient: { getScope() { return scope; } },
    siteFeatureToggleApi: {
      getDefaultSiteFeatureEnabled() { return false; },
      isSiteFeatureEnabled(value) { return value === true; },
      readSiteFeatureEnabled(env) {
        toggleScopes.push(env && env.scope);
        return Promise.resolve(true);
      }
    },
    smartFillApi: {}
  });

  await controller.loadSiteFeatureEnabled();
  scope = "system:a";
  await controller.loadSiteFeatureEnabled();

  assert.deepEqual(toggleScopes, ["host:localhost:5173", "system:a"]);
  assert.equal(controller.isSiteFeatureEnabled(), true);
  // Unmounted panels (iframes) keep reloadScope a no-op.
  assert.equal(typeof controller.reloadScope, "function");
  await controller.reloadScope();
});
