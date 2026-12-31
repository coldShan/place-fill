(function (rootScope) {
  "use strict";

  const STORAGE_KEY = "ctdp.siteFeatureEnabled.v1";

  function getDefaultSiteFeatureEnabled() {
    return false;
  }

  function isSiteFeatureEnabled(value) {
    return value === true;
  }

  function getStorageArea(env) {
    if (env && env.storageArea) return env.storageArea;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (_) {}
    return null;
  }

  function getScope(env) {
    return env && typeof env.scope === "string" ? env.scope.trim() : "";
  }

  function isLocalHostname(hostname) {
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".localhost")
    );
  }

  // Mirrors `legacyKeyForFallbackScope` in system-registry.ts: a `host:<hostname>[:port]` scope without
  // its own record falls back to the host's port-less `legacy:<hostname>` record.
  function getLegacyKeyForFallbackScope(scope) {
    if (scope.indexOf("host:") !== 0) return "";
    const encoded = scope.slice("host:".length).split(":")[0];
    if (!encoded) return "";
    const hostname = encoded.indexOf("v6-") === 0 ? "[" + encoded.slice(3).replace(/-/g, ":") + "]" : encoded;
    return "legacy:" + (isLocalHostname(hostname) ? hostname : encoded);
  }

  function normalizeSiteFeatureEnabledMap(rawValue) {
    if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) return {};
    return Object.fromEntries(
      Object.entries(rawValue)
        .map(function ([scope, enabled]) {
          return [String(scope || "").trim(), enabled === true];
        })
        .filter(function ([scope]) {
          return Boolean(scope);
        })
    );
  }

  function readSiteFeatureEnabledMap(env) {
    const storageArea = getStorageArea(env);
    if (!storageArea || typeof storageArea.get !== "function") {
      return Promise.resolve({});
    }

    return new Promise(function (resolve) {
      storageArea.get([STORAGE_KEY], function (result) {
        resolve(normalizeSiteFeatureEnabledMap(result && result[STORAGE_KEY]));
      });
    });
  }

  // Synchronous lookup against an already-normalized map (the background keeps one cached).
  function isScopeEnabledInMap(enabledMap, scope) {
    const map = enabledMap || {};
    if (!scope) return getDefaultSiteFeatureEnabled();
    if (Object.prototype.hasOwnProperty.call(map, scope)) return isSiteFeatureEnabled(map[scope]);
    const legacyKey = getLegacyKeyForFallbackScope(scope);
    if (legacyKey && Object.prototype.hasOwnProperty.call(map, legacyKey)) return isSiteFeatureEnabled(map[legacyKey]);
    return getDefaultSiteFeatureEnabled();
  }

  async function readSiteFeatureEnabled(env) {
    const scope = getScope(env);
    if (!scope) return getDefaultSiteFeatureEnabled();
    return isScopeEnabledInMap(await readSiteFeatureEnabledMap(env), scope);
  }

  async function writeSiteFeatureEnabled(enabled, env) {
    const storageArea = getStorageArea(env);
    const scope = getScope(env);
    const normalizedEnabled = isSiteFeatureEnabled(enabled);
    if (!scope) return normalizedEnabled;
    if (!storageArea || typeof storageArea.set !== "function") return normalizedEnabled;

    const enabledMap = await readSiteFeatureEnabledMap(env);
    enabledMap[scope] = normalizedEnabled;

    return new Promise(function (resolve) {
      storageArea.set({ [STORAGE_KEY]: enabledMap }, function () {
        resolve(normalizedEnabled);
      });
    });
  }

  const api = {
    STORAGE_KEY,
    getDefaultSiteFeatureEnabled,
    isScopeEnabledInMap,
    isSiteFeatureEnabled,
    normalizeSiteFeatureEnabledMap,
    readSiteFeatureEnabled,
    readSiteFeatureEnabledMap,
    writeSiteFeatureEnabled
  };

  rootScope.ChromeTestDataSiteFeatureToggle = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
