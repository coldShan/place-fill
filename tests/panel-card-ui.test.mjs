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

test("blue action buttons and text use the shared brand blue", () => {
  assert.match(themeStyles, /--place-fill-accent-rgb:\s*43 127 216;/);
  assert.match(panelStyles, /\.ctdp-btn-action\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
  assert.match(panelStyles, /\.ctdp-switch-input:checked \+ \.ctdp-switch-track\s*\{[\s\S]*?background:\s*rgb\(var\(--place-fill-accent-rgb\)\);/);
  assert.match(panelStyles, /\.ctdp-dock-action\s*\{[\s\S]*?color:\s*#314566;/);
  assert.doesNotMatch(panelStyles, /rgba\(74,\s*111,\s*165,/);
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

test("settings accordion keeps only the toggled group open", () => {
  const sections = [{ open: true }, { open: true }, { open: false }];
  closeOtherSettingsSections(sections, sections[1]);
  assert.deepEqual(sections.map(function (section) { return section.open; }), [false, true, false]);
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

test("settings show the recognized system with a manage link", () => {
  const markup = renderSystemScopeMarkup(
    { candidates: [], fallbackScope: "host:crm.example.com", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } },
    { systems: [] }
  );

  assert.match(markup, /data-role="system-scope-label">当前系统：客户管理</);
  assert.match(markup, /data-role="open-system-manager">管理系统</);
  assert.doesNotMatch(markup, /system-scope-select|切换系统/, "no switch without any system to pick");
});

test("unrecognized pages offer to register a system, except pages without a host", () => {
  const markup = renderSystemScopeMarkup(
    { candidates: [], fallbackScope: "host:example.com:8080", marker: null, scope: "host:example.com:8080", system: null },
    { systems: [] }
  );
  assert.match(markup, /未识别（host:example\.com:8080）/);
  assert.match(markup, /data-role="open-system-manager">登记系统</);

  const file = renderSystemScopeMarkup({ candidates: [], fallbackScope: "file:local", marker: null, scope: "file:local", system: null }, { systems: [] });
  assert.doesNotMatch(file, /open-system-manager/);
});

test("pages covered equally by several systems name them and ask for a pick", () => {
  const candidates = [{ id: "a", name: "客户管理" }, { id: "b", name: "<订单>" }];
  const markup = renderSystemScopeMarkup(
    { candidates, fallbackScope: "host:localhost:5173", marker: null, scope: "host:localhost:5173", system: null },
    { systems: candidates }
  );
  assert.match(markup, /环境相同的系统有多个：客户管理、&lt;订单&gt;，请在下方选择/);
  assert.match(markup, /data-role="open-system-manager">管理系统</);
  assert.match(markup, /data-role="system-scope-select"/);
});

test("the system switch offers automatic recognition and keeps the manual pick selected", () => {
  const automatic = renderSystemScopeMarkup(
    { fallbackScope: "host:crm.example.com", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } },
    { systems: [{ id: "a", name: "客户管理" }, { id: "b", name: "<订单>" }] }
  );
  assert.match(automatic, /<span class="ctdp-settings-row-note">切换系统<\/span>/);
  assert.match(automatic, /<select class="ctdp-settings-select" data-role="system-scope-select" aria-label="切换系统">/);
  assert.match(automatic, /<option value="" selected>自动识别<\/option>/);
  assert.match(automatic, /<option value="a">客户管理<\/option>/);
  assert.match(automatic, /<option value="b">&lt;订单&gt;<\/option>/);

  const manual = renderSystemScopeMarkup(
    { fallbackScope: "host:localhost:5173", marker: { id: "c", manual: true, name: "报表" }, scope: "system:c", system: { id: "c", name: "报表" } },
    { systems: [] }
  );
  assert.match(manual, /<option value="">自动识别<\/option>/);
  assert.match(manual, /<option value="c" selected>报表<\/option>/);
});

test("the current-site settings render the system row below the toggle and route actions through the scope client", () => {
  assert.match(panelScript, /renderSettingsSectionMarkup\(\s*"site"[\s\S]*?renderSiteFeatureToggleMarkup\(\) \+ renderSystemScopeRowMarkup\(\)/);
  assert.match(panelScript, /class="ctdp-settings-row ctdp-settings-row-static ctdp-system-scope" data-role="system-scope"/);
  assert.match(panelScript, /type: "open-data-manager-page",\s*scope: getCurrentScopeKey\(\),\s*view: "systems",\s*systemId: link \? link\.systemId : ""/);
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

// 面板与浮层的交互见 panel-dom.test.mjs / smartfill-dom.test.mjs；
// content-script.js 只做装配，没有 DOM 行为测试，这里守住它与各控制器之间的接线
test("content script wires panel, smart fill, reminders and annotation messages together", () => {
  assert.match(orchestratorScript, /createContentScriptPanelController/);
  assert.match(orchestratorScript, /createContentScriptSmartFillController/);
  assert.match(orchestratorScript, /panelController\.mount\(\)/);
  assert.match(orchestratorScript, /smartFillController\.mount\(\)/);
  assert.match(orchestratorScript, /panelController\.toggleVisible\(\)/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"focusin",[\s\S]*?panelController\.handleDocumentFocusIn\(event\.target\)/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"pointerdown",[\s\S]*?panelController\.handleDocumentPointerDown\(event\.target\);[\s\S]*?smartFillController\.handleDocumentPointerDown\(event\.target\)/);
  assert.match(orchestratorScript, /smartFillController\.resolveManualOverrideTarget\(\)/);
  assert.match(orchestratorScript, /document\.addEventListener\(\s*"contextmenu"/);
  assert.match(orchestratorScript, /sync-site-feature-context-menu/);
  assert.match(orchestratorScript, /onAddCurrentPageToFavorites:\s*panelController\.addCurrentPageToFavorites/);
  assert.match(orchestratorScript, /listRecommendedProfiles:/);
  assert.match(orchestratorScript, /getCurrentScope:\s*scopeClient\.getScope,/);
  assert.match(orchestratorScript, /isEnabled:\s*panelController\.isSiteFeatureEnabled/);
  assert.match(orchestratorScript, /onSiteFeatureEnabledChanged/);
  assert.match(orchestratorScript, /message\.type === "apply-smart-fill-override"[\s\S]*?smartFillController\.fillTarget\(target,\s*message\.fieldKey\)/);
  assert.match(orchestratorScript, /message\.type === "suppress-smart-fill-recognition"[\s\S]*?smartFillApi\.MANUAL_FIELD_OVERRIDE_NONE/);
  assert.match(orchestratorScript, /message\.type === "clear-smart-fill-override"[\s\S]*?clearManualFieldOverride/);
  assert.match(orchestratorScript, /message\.type === "add-current-page-to-favorites"[\s\S]*?panelController\.addCurrentPageToFavorites\(\)/);
  assert.match(orchestratorScript, /type:\s*"read-backup-reminder-state"/);
  assert.match(orchestratorScript, /message \|\| "该备份数据啦！"[\s\S]*?panelController\.exportFullBackup\(\)\.then\(dismissBackupReminder\)/);
  assert.match(orchestratorScript, /message\.type === "hide-backup-reminder"[\s\S]*?panelController\.hideDismissibleDockMessage\(\)/);
  assert.match(orchestratorScript, /prepare-local-annotation-file/);
  assert.match(orchestratorScript, /showLocalAnnotationPermissionReminder\(\)/);
  assert.match(orchestratorScript, /本地数据目录需要重新授权/);
});

test("local backup permission page keeps the previous folder when changing directories", () => {
  assert.match(localAnnotationPermissionScript, /get\("mode"\) === "change"/);
  assert.match(localAnnotationPermissionScript, /api\.changeDirectory\(directoryHandle, undefined, preserveExisting\)/);
  assert.match(localAnnotationPermissionScript, /自动备份继续使用原目录/);
  assert.match(localAnnotationPermissionScript, /isPersistentDirectoryPermissionSupported\(\)/);
  assert.match(localAnnotationPermissionScript, /mode: "readwrite"/);
  assert.match(localAnnotationPermissionScript, /取消：保留并恢复已有本地备份/);
});

// DOM 测试不计算样式，这几条 CSS 直接决定交互是否可用
test("panel styles keep hover-revealed shortcuts and the stop button clickable", () => {
  assert.match(panelStyles, /\.ctdp-dock-launcher:hover \.ctdp-dock-actions,\s*\.ctdp-dock-launcher:focus-within \.ctdp-dock-actions\s*\{[^}]*visibility:\s*visible;[^}]*pointer-events:\s*auto;/);
  assert.match(panelStyles, /\.ctdp-autofill-stop\s*\{[^}]*pointer-events:\s*auto;/);
  assert.match(panelStyles, /\.ctdp-dock-message-action:focus-visible/);
  assert.match(panelStyles, /\.ctdp-dock-message-close:focus-visible/);
  assert.match(panelStyles, /\[data-floating-icon-size="large"\]/);
  assert.match(panelStyles, /\[data-floating-icon-size="small"\]/);
});
