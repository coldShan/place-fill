(function (rootScope) {
  "use strict";

  // 面板和输入框旁浮层挂在独立的 Shadow DOM 中：页面样式不会影响插件 UI，插件样式也不会泄漏到页面。
  // 只有作用于页面自身输入框的聚焦高亮（page-focus.css）仍以全局样式注入。
  const HOST_TAG = "ctdp-host";
  const HOST_ATTRIBUTE = "data-ctdp-host";
  const DEFAULT_STYLESHEET_PATH = "src/sidepanel.css";

  const stylesheetTextCache = new Map();

  function getRuntime(options) {
    if (options && options.runtime) return options.runtime;
    return typeof chrome !== "undefined" && chrome.runtime ? chrome.runtime : null;
  }

  function loadStylesheetText(path, options) {
    if (stylesheetTextCache.has(path)) return stylesheetTextCache.get(path);
    const runtime = getRuntime(options);
    const fetchFn = options && typeof options.fetch === "function"
      ? options.fetch
      : (typeof fetch === "function" ? fetch : null);
    if (!runtime || typeof runtime.getURL !== "function" || !fetchFn) return Promise.resolve("");
    const promise = Promise.resolve()
      .then(function () {
        return fetchFn(runtime.getURL(path));
      })
      .then(function (response) {
        return response && response.ok !== false && typeof response.text === "function" ? response.text() : "";
      })
      .catch(function () {
        return "";
      })
      .then(function (text) {
        // 失败时不缓存，下次挂载可以重试
        if (!text) stylesheetTextCache.delete(path);
        return text;
      });
    stylesheetTextCache.set(path, promise);
    return promise;
  }

  function isOwnHost(node) {
    return !!(node && typeof node.getAttribute === "function" && node.getAttribute(HOST_ATTRIBUTE));
  }

  // 页面级事件的 target 会被重定向到宿主元素；同时兼容未使用 Shadow DOM 时的旧结构
  function isOwnUiNode(node) {
    if (!node) return false;
    if (isOwnHost(node)) return true;
    return typeof node.closest === "function" && !!node.closest(".ctdp-root, .ctdp-smartfill, [" + HOST_ATTRIBUTE + "]");
  }

  function createShadowMount(doc, options) {
    const opts = options || {};
    if (!doc || !doc.documentElement || typeof doc.createElement !== "function") return null;
    const host = doc.createElement(HOST_TAG);
    host.setAttribute(HOST_ATTRIBUTE, opts.kind || "ui");
    const canAttach = typeof host.attachShadow === "function";
    const root = canAttach ? host.attachShadow({ mode: "closed" }) : host;
    const stylesheetPath = opts.stylesheetPath || DEFAULT_STYLESHEET_PATH;

    // 样式加载完成前隐藏宿主，避免闪现无样式的内容
    if (host.style && typeof host.style.setProperty === "function") host.style.setProperty("display", "none", "important");
    const ready = loadStylesheetText(stylesheetPath, opts).then(function (text) {
      if (text && typeof doc.createElement === "function") {
        const style = doc.createElement("style");
        style.textContent = text;
        if (typeof root.insertBefore === "function" && root.firstChild) root.insertBefore(style, root.firstChild);
        else root.appendChild(style);
      }
      if (host.style && typeof host.style.removeProperty === "function") host.style.removeProperty("display");
      return !!text;
    });

    doc.documentElement.appendChild(host);
    return {
      host: host,
      isShadow: canAttach,
      ready: ready,
      root: root
    };
  }

  const api = {
    DEFAULT_STYLESHEET_PATH,
    HOST_ATTRIBUTE,
    HOST_TAG,
    createShadowMount,
    isOwnHost,
    isOwnUiNode
  };

  rootScope.ChromeTestDataShadowMount = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
