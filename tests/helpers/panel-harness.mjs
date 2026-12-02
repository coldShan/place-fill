// 在 happy-dom 里挂载真实的面板控制器，测试通过点击和读取 DOM 验证行为，
// 不再用正则匹配源码。chrome.* 用内存实现替代，只覆盖面板实际调用的部分。
import { Window } from "happy-dom";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const extensionRoot = join(dirname(fileURLToPath(import.meta.url)), "../../extension");

function loadGenerated(name) {
  const globalName = {
    "data-records-api.js": "ChromeTestDataDataRecords",
    "offline-form-snapshot-api.js": "ChromeTestDataOfflineFormSnapshot",
    "system-scope-api.js": "ChromeTestDataSystemScope"
  }[name];
  if (!globalThis[globalName]) vm.runInThisContext(readFileSync(join(extensionRoot, "generated", name), "utf8"));
  return globalThis[globalName];
}

export const modules = {
  editableTarget: require("../../extension/src/editable-target.js"),
  elementFormControl: require("../../extension/src/element-form-control.js"),
  fieldMeta: require("../../extension/src/field-meta.js"),
  generators: require("../../extension/src/generators.js"),
  iconAssets: require("../../extension/src/icon-assets.js"),
  panel: require("../../extension/src/content-script-panel.js"),
  panelState: require("../../extension/src/panel-state.js"),
  shadowMount: require("../../extension/src/shadow-mount.js"),
  siteFeatureToggle: require("../../extension/src/site-feature-toggle.js"),
  storageMirror: require("../../extension/src/storage-mirror.js")
};

function createEvent() {
  const listeners = [];
  return {
    listeners,
    addListener(listener) { listeners.push(listener); },
    removeListener(listener) {
      const index = listeners.indexOf(listener);
      if (index >= 0) listeners.splice(index, 1);
    },
    emit(...args) { listeners.slice().forEach((listener) => listener(...args)); }
  };
}

function pickKeys(values, keys) {
  if (keys == null) return { ...values };
  const list = Array.isArray(keys) ? keys : typeof keys === "string" ? [keys] : Object.keys(keys);
  const result = {};
  list.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) result[key] = values[key];
  });
  return result;
}

export function createChromeStub(options = {}) {
  const values = { ...(options.storage || {}) };
  const onChanged = createEvent();
  const sentMessages = [];
  const messageHandler = options.onMessage || (() => ({}));
  function notify(changes) {
    if (Object.keys(changes).length) onChanged.emit(changes, "local");
  }
  const local = {
    values,
    get(keys, callback) {
      const result = pickKeys(values, keys);
      if (callback) { callback(result); return undefined; }
      return Promise.resolve(result);
    },
    set(next, callback) {
      const changes = {};
      Object.keys(next).forEach((key) => {
        changes[key] = { oldValue: values[key], newValue: next[key] };
        values[key] = next[key];
      });
      notify(changes);
      if (callback) { callback(); return undefined; }
      return Promise.resolve();
    },
    remove(keys, callback) {
      const changes = {};
      [].concat(keys).forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(values, key)) return;
        changes[key] = { oldValue: values[key] };
        delete values[key];
      });
      notify(changes);
      if (callback) { callback(); return undefined; }
      return Promise.resolve();
    }
  };
  return {
    runtime: {
      lastError: null,
      onMessage: createEvent(),
      getManifest: () => ({ version: options.version || "0.9.9" }),
      getURL: (path) => "chrome-extension://test/" + path,
      sendMessage(message, callback) {
        sentMessages.push(message);
        const response = Promise.resolve(messageHandler(message));
        if (callback) { response.then((value) => callback(value)); return undefined; }
        return response;
      }
    },
    sentMessages,
    storage: { local, onChanged }
  };
}

export async function flush(rounds = 6) {
  for (let i = 0; i < rounds; i += 1) await new Promise((resolve) => setImmediate(resolve));
}

export async function createPanelHarness(options = {}) {
  const window = new Window({ url: options.url || "https://crm.example.com/form" });
  const document = window.document;
  document.title = options.title || "客户管理";
  if (options.pageHtml) document.body.innerHTML = options.pageHtml;

  const chrome = createChromeStub(options);
  const previous = {
    chrome: globalThis.chrome,
    dataRecords: globalThis.ChromeTestDataDataRecords,
    storageMirror: globalThis.ChromeTestDataStorageMirror
  };
  globalThis.chrome = chrome;
  globalThis.ChromeTestDataStorageMirror = modules.storageMirror;
  // 面板复制走全局 navigator.clipboard；记录写入内容，failClipboard 时模拟被浏览器拒绝
  const clipboardWrites = [];
  const previousClipboard = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  Object.defineProperty(globalThis.navigator, "clipboard", {
    configurable: true,
    value: {
      writeText(text) {
        if (options.failClipboard) return Promise.reject(new Error("denied"));
        clipboardWrites.push(text);
        return Promise.resolve();
      }
    }
  });
  loadGenerated("offline-form-snapshot-api.js");
  loadGenerated("data-records-api.js");

  let shadowRoot = null;
  const shadowMountApi = {
    ...modules.shadowMount,
    createShadowMount(doc, mountOptions) {
      const mount = modules.shadowMount.createShadowMount(doc, {
        ...mountOptions,
        fetch: () => Promise.resolve({ ok: true, text: () => Promise.resolve(".ctdp-root{}") }),
        runtime: chrome.runtime
      });
      shadowRoot = mount.root;
      return mount;
    }
  };

  let scope = options.scope || "host:crm.example.com";
  const scopeClient = options.scopeClient || {
    getResolution: () => options.resolution || { fallbackScope: scope, marker: null, scope, system: null },
    getScope: () => scope,
    listSystems: () => Promise.resolve(options.systems || []),
    selectSystem: () => Promise.resolve(null),
    setSiteFeatureEnabled: () => Promise.resolve()
  };

  const smartFillApi = {
    MANUAL_FIELD_OVERRIDE_NONE: "__none__",
    getSupportedFieldKeys: () => modules.fieldMeta.getFieldKeys(),
    inferFieldKeyForSmartFill: options.inferFieldKey || (() => ""),
    replaceManualFieldOverrides: options.replaceManualFieldOverrides || (() => Promise.resolve(true)),
    ...(options.smartFillApi || {})
  };

  const controller = modules.panel.createContentScriptPanelController({
    canRenderPanel: true,
    document,
    editableTargetApi: modules.editableTarget,
    elementFormControlApi: modules.elementFormControl,
    fieldMetaApi: modules.fieldMeta,
    generators: modules.generators,
    iconAssetsApi: modules.iconAssets,
    onOverridesImported: options.onOverridesImported,
    onSiteFeatureEnabledChanged: options.onSiteFeatureEnabledChanged,
    panelStateApi: modules.panelState,
    scopeClient,
    shadowMountApi,
    siteFeatureToggleApi: modules.siteFeatureToggle,
    smartFillApi,
    systemScopeApi: loadGenerated("system-scope-api.js"),
    window
  });
  controller.mount();
  await flush();

  const harness = {
    chrome,
    clipboardWrites,
    controller,
    document,
    window,
    get root() {
      return shadowRoot ? shadowRoot.querySelector(".ctdp-root") : null;
    },
    get host() {
      return document.querySelector("ctdp-host[data-ctdp-host=\"panel\"]");
    },
    role(name) {
      return harness.root.querySelector("[data-role=\"" + name + "\"]");
    },
    roles(name) {
      return Array.from(harness.root.querySelectorAll("[data-role=\"" + name + "\"]"));
    },
    async waitFor(predicate, timeoutMs = 3000) {
      const started = Date.now();
      while (!predicate()) {
        if (Date.now() - started > timeoutMs) throw new Error("waitFor timed out");
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    },
    async click(nameOrElement) {
      const element = typeof nameOrElement === "string" ? harness.role(nameOrElement) : nameOrElement;
      if (!element) throw new Error("missing element " + nameOrElement);
      element.click();
      await flush();
      return element;
    },
    async change(nameOrElement, value) {
      const element = typeof nameOrElement === "string" ? harness.role(nameOrElement) : nameOrElement;
      if (typeof value === "boolean") element.checked = value;
      else element.value = value;
      element.dispatchEvent(new window.Event("change", { bubbles: true }));
      await flush();
      return element;
    },
    setScope(next) {
      scope = next;
    },
    sent(type) {
      return chrome.sentMessages.filter((message) => message && message.type === type);
    },
    async dispose() {
      await window.happyDOM.close();
      if (previousClipboard) Object.defineProperty(globalThis.navigator, "clipboard", previousClipboard);
      else delete globalThis.navigator.clipboard;
      globalThis.chrome = previous.chrome;
      globalThis.ChromeTestDataStorageMirror = previous.storageMirror;
    }
  };
  return harness;
}

// 输入框旁浮层：同样挂到 Shadow DOM，用真实的 editable-target 填值
export async function createSmartFillHarness(options = {}) {
  const window = new Window({ url: options.url || "https://crm.example.com/form" });
  const document = window.document;
  document.body.innerHTML = options.pageHtml || '<input name="mobile"><input name="unknown">';
  const smartFill = require("../../extension/src/smart-fill.js");
  const filled = [];
  const favoriteRequests = [];
  let enabled = options.enabled !== false;
  let shadowRoot = null;
  const controller = require("../../extension/src/content-script-smartfill.js").createContentScriptSmartFillController({
    document,
    editableTargetApi: modules.editableTarget,
    getCurrentScope: () => "host:crm.example.com",
    getFieldValue: options.getFieldValue || ((fieldKey) => "value-of-" + fieldKey),
    iconAssetsApi: modules.iconAssets,
    isEnabled: () => enabled,
    listRecommendedProfiles: () => Promise.resolve(options.favorites || []),
    onAddCurrentPageToFavorites: () => {
      favoriteRequests.push(true);
      return Promise.resolve(options.addFavoriteResult || null);
    },
    onFieldFilled: (fieldKey) => filled.push(fieldKey),
    shadowMountApi: {
      ...modules.shadowMount,
      createShadowMount(doc, mountOptions) {
        const mount = modules.shadowMount.createShadowMount(doc, {
          ...mountOptions,
          fetch: () => Promise.resolve({ ok: true, text: () => Promise.resolve(".ctdp-smartfill{}") }),
          runtime: { getURL: (path) => path }
        });
        shadowRoot = mount.root;
        return mount;
      }
    },
    smartFillApi: {
      MANUAL_FIELD_OVERRIDE_NONE: smartFill.MANUAL_FIELD_OVERRIDE_NONE,
      formatSmartFillButtonLabel: smartFill.formatSmartFillButtonLabel,
      getFieldIconName: smartFill.getFieldIconName,
      getSupportedFieldKeys: smartFill.getSupportedFieldKeys,
      inferFieldKeyForSmartFill: options.inferFieldKey || ((target) => (target.name === "unknown" ? "" : target.name))
    },
    window
  });
  controller.mount();
  await flush();
  const harness = {
    controller,
    document,
    favoriteRequests,
    filled,
    window,
    get button() {
      return shadowRoot.querySelector(".ctdp-smartfill");
    },
    input(name) {
      return document.querySelector('[name="' + name + '"]');
    },
    role(name) {
      return shadowRoot.querySelector('[data-role="' + name + '"]');
    },
    roles(name) {
      return Array.from(shadowRoot.querySelectorAll('[data-role="' + name + '"]'));
    },
    async focus(name) {
      const target = harness.input(name);
      target.focus();
      controller.syncTarget(target);
      await flush();
      return target;
    },
    async click(nameOrElement) {
      const element = typeof nameOrElement === "string" ? harness.role(nameOrElement) : nameOrElement;
      element.click();
      await flush();
    },
    setEnabled(value) {
      enabled = value;
    },
    async dispose() {
      await window.happyDOM.close();
    }
  };
  return harness;
}
