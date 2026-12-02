(function (rootScope) {
  "use strict";

  // 每个页面（含所有 iframe）只常驻这一小段启动逻辑：解析系统范围、读取智能功能开关。
  // 面板、浮层和字段识别等完整运行时只在当前系统已启用、或用户主动打开面板时才按需加载。
  const RUNTIME_SCRIPTS = Object.freeze([
    "src/field-meta.js",
    "src/ai-recognition.js",
    "src/generators.js",
    "src/panel-state.js",
    "src/editable-target.js",
    "src/element-form-control.js",
    "src/icon-assets.js",
    "generated/offline-form-snapshot-api.js",
    "src/smart-fill.js",
    "src/ai-form-snapshot.js",
    "src/storage-mirror.js",
    "generated/data-records-api.js",
    "src/shadow-mount.js",
    "src/page-form-fill.js",
    "src/content-script-panel.js",
    "src/content-script-smartfill.js",
    "src/content-script.js"
  ]);

  // 这些消息需要完整运行时；未加载时先排队，加载完成后按顺序交给运行时处理
  const LOADING_MESSAGE_TYPES = Object.freeze([
    "toggle-test-data-panel",
    "add-current-page-to-favorites",
    "apply-smart-fill-override",
    "suppress-smart-fill-recognition",
    "clear-smart-fill-override"
  ]);

  const SITE_FEATURE_STORAGE_KEY = "ctdp.siteFeatureEnabled.v1";

  function createContentBootstrap(options) {
    const opts = options || {};
    const scopeClient = opts.scopeClient;
    const siteFeatureToggleApi = opts.siteFeatureToggleApi;
    const sendRuntimeMessage = opts.sendRuntimeMessage;
    const importScript = opts.importScript;
    const scripts = Array.isArray(opts.scripts) ? opts.scripts : RUNTIME_SCRIPTS;
    const logError = typeof opts.logError === "function" ? opts.logError : function () {};

    let loadPromise = null;
    let runtimeHandler = null;
    let siteEnabled = false;
    const pendingMessages = [];

    function isLoaded() {
      return !!runtimeHandler;
    }

    function loadRuntime() {
      if (loadPromise) return loadPromise;
      // 依次加载，后面的模块在执行时依赖前面模块暴露的全局对象
      loadPromise = scripts.reduce(function (chain, path) {
        return chain.then(function () {
          return importScript(path);
        });
      }, Promise.resolve()).catch(function (error) {
        logError(error);
        // 加载失败时允许下次触发重新尝试
        loadPromise = null;
        pendingMessages.length = 0;
        throw error;
      });
      return loadPromise;
    }

    function refreshSiteEnabled() {
      return Promise.resolve(siteFeatureToggleApi.readSiteFeatureEnabled({ scope: scopeClient.getScope() }))
        .then(function (value) {
          siteEnabled = siteFeatureToggleApi.isSiteFeatureEnabled(value);
          if (siteEnabled && !loadPromise) return loadRuntime().catch(function () {});
          return undefined;
        })
        .catch(function () {});
    }

    // 运行时启动完成后调用：之后的消息由运行时自己的监听器处理，排队消息在这里补发
    function attachRuntime(handler) {
      runtimeHandler = typeof handler === "function" ? handler : function () {};
      const queued = pendingMessages.splice(0, pendingMessages.length);
      queued.forEach(function (message) {
        runtimeHandler(message);
      });
    }

    function handleRuntimeMessage(message) {
      if (isLoaded() || !message || LOADING_MESSAGE_TYPES.indexOf(message.type) < 0) return;
      pendingMessages.push(message);
      loadRuntime().catch(function () {});
    }

    function handleContextMenu() {
      // 运行时加载后由它同步右键菜单；之前按当前开关状态同步，避免沿用其他页面的菜单状态
      if (isLoaded()) return;
      sendRuntimeMessage({ type: "sync-site-feature-context-menu", enabled: siteEnabled || !!loadPromise });
    }

    function handleStorageChanged(changes, areaName) {
      if (isLoaded() || areaName !== "local" || !changes || !changes[SITE_FEATURE_STORAGE_KEY]) return;
      refreshSiteEnabled();
    }

    function start() {
      scopeClient.onChange(function () {
        if (!isLoaded()) refreshSiteEnabled();
      });
      return Promise.resolve(scopeClient.start())
        .catch(function () {})
        .then(refreshSiteEnabled);
    }

    return {
      attachRuntime,
      handleContextMenu,
      handleRuntimeMessage,
      handleStorageChanged,
      isLoaded,
      loadRuntime,
      scopeClient,
      sendRuntimeMessage,
      start
    };
  }

  function createChromeSendRuntimeMessage(runtimeApi) {
    return function sendRuntimeMessage(message) {
      return new Promise(function (resolve) {
        if (!runtimeApi || typeof runtimeApi.sendMessage !== "function") {
          resolve({});
          return;
        }
        try {
          runtimeApi.sendMessage(message, function (response) {
            void runtimeApi.lastError;
            resolve(response || {});
          });
        } catch (error) {
          // 扩展重新加载后旧页面里的上下文会失效
          resolve({});
        }
      });
    };
  }

  function bootInBrowser() {
    const runtimeApi = typeof chrome !== "undefined" ? chrome.runtime : null;
    const systemScopeApi = rootScope.ChromeTestDataSystemScope;
    const siteFeatureToggleApi = rootScope.ChromeTestDataSiteFeatureToggle;
    const contentScriptScopeApi = rootScope.ChromeTestDataContentScriptScope;
    if (
      !runtimeApi ||
      typeof runtimeApi.getURL !== "function" ||
      typeof document === "undefined" ||
      typeof window === "undefined" ||
      !systemScopeApi ||
      !siteFeatureToggleApi ||
      !contentScriptScopeApi ||
      rootScope.ChromeTestDataContentBootstrapContext
    ) {
      return null;
    }

    const sendRuntimeMessage = createChromeSendRuntimeMessage(runtimeApi);
    const scopeClient = contentScriptScopeApi.createScopeClient({
      document,
      isTopFrame: window.top === window,
      sendRuntimeMessage,
      systemScopeApi,
      window
    });
    const bootstrap = createContentBootstrap({
      importScript: function (path) {
        return import(runtimeApi.getURL(path));
      },
      logError: function (error) {
        console.warn("[place-fill] 运行时加载失败", error);
      },
      scopeClient,
      sendRuntimeMessage,
      siteFeatureToggleApi
    });
    rootScope.ChromeTestDataContentBootstrapContext = bootstrap;

    runtimeApi.onMessage.addListener(function (message) {
      bootstrap.handleRuntimeMessage(message);
    });
    document.addEventListener("contextmenu", bootstrap.handleContextMenu, true);
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(bootstrap.handleStorageChanged);
    }
    bootstrap.start();
    return bootstrap;
  }

  const api = {
    LOADING_MESSAGE_TYPES,
    RUNTIME_SCRIPTS,
    createChromeSendRuntimeMessage,
    createContentBootstrap
  };

  rootScope.ChromeTestDataContentBootstrap = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else bootInBrowser();
})(typeof globalThis !== "undefined" ? globalThis : this);
