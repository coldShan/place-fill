var ChromeTestDataSystemScopeBundle = (function() {
  "use strict";
  const FIELD_DEFINITIONS = [
    { key: "creditCode", label: "统一社会信用代码" },
    { key: "companyName", label: "公司名称" },
    { key: "fullName", label: "姓名" },
    { key: "idNumber", label: "身份证号" },
    { key: "bankCard", label: "银行卡号" },
    { key: "account", label: "账号" },
    { key: "mobile", label: "手机号" },
    { key: "email", label: "邮箱" },
    { key: "landline", label: "固定电话" },
    { key: "address", label: "地址" },
    { key: "postalCode", label: "邮政编码" }
  ];
  const FIELD_KEYS = FIELD_DEFINITIONS.map(function(definition) {
    return definition.key;
  });
  function createEmptyProfile() {
    return Object.fromEntries(
      FIELD_KEYS.map(function(fieldKey) {
        return [fieldKey, ""];
      })
    );
  }
  function normalizeProfile(profile) {
    const nextProfile = createEmptyProfile();
    FIELD_KEYS.forEach(function(fieldKey) {
      const value = profile && typeof profile[fieldKey] === "string" ? profile[fieldKey] : "";
      nextProfile[fieldKey] = String(value || "");
    });
    return nextProfile;
  }
  const GENERATED_PROFILES_STORAGE_KEY = "ctdp.generatedProfiles.v1";
  const FAVORITE_PROFILES_STORAGE_KEY = "ctdp.favoriteProfiles.v1";
  const MAX_GENERATED_RECORDS = 30;
  function getStorageArea$1(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "storageArea")) return env.storageArea || null;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (_error) {
    }
    return null;
  }
  function readStorageValue$1(storageArea, key) {
    if (!storageArea) return Promise.resolve(void 0);
    return new Promise(function(resolve) {
      storageArea.get([key], function(result) {
        resolve(result ? result[key] : void 0);
      });
    });
  }
  function writeStorageValue$1(storageArea, key, value) {
    if (!storageArea) return Promise.resolve();
    return new Promise(function(resolve) {
      storageArea.set({ [key]: value }, function() {
        resolve();
      });
    });
  }
  function normalizeTimestamp(value) {
    const raw = String(value || "").trim();
    return /^\d+$/.test(raw) ? raw : "0";
  }
  function normalizeId(value) {
    const raw = String(value || "").trim();
    return raw || "record-0";
  }
  function createId(now, random) {
    return String(now) + "-" + Math.floor(random() * 1e6).toString(36);
  }
  function createUniqueId(now, random, usedIds) {
    const baseId = createId(now, random);
    let id = baseId;
    for (let suffix = 1; usedIds.has(id); suffix += 1) id = baseId + "-" + suffix;
    usedIds.add(id);
    return id;
  }
  function collectIds(entries) {
    return new Set(entries.map(function(entry) {
      return entry.id;
    }));
  }
  function normalizeScopeKey(value) {
    const normalized = String(value || "").trim().toLowerCase();
    if (!normalized) return "";
    if (normalized.includes("://")) return "";
    if (/[/?#]/.test(normalized)) return "";
    if (!/^[a-z0-9.\-:]+$/i.test(normalized)) return "";
    return normalized;
  }
  function normalizeGeneratedProfilesMap(rawValue) {
    if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) return {};
    const nextMap = {};
    Object.entries(rawValue).forEach(function([scope, entries]) {
      const normalizedScope = normalizeScopeKey(scope);
      if (!normalizedScope || !Array.isArray(entries)) return;
      nextMap[normalizedScope] = entries.filter(function(entry) {
        return !!entry && typeof entry === "object" && !Array.isArray(entry);
      }).map(function(entry) {
        const current = entry;
        return {
          createdAt: normalizeTimestamp(current.createdAt),
          id: normalizeId(current.id),
          profile: normalizeProfile(current.profile)
        };
      }).sort(function(left, right) {
        return Number(right.createdAt) - Number(left.createdAt);
      }).slice(0, MAX_GENERATED_RECORDS);
    });
    return nextMap;
  }
  function normalizeFavoriteProfilesMap(rawValue) {
    if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) return {};
    const nextMap = {};
    Object.entries(rawValue).forEach(function([scope, entries]) {
      const normalizedScope = normalizeScopeKey(scope);
      if (!normalizedScope || !Array.isArray(entries)) return;
      nextMap[normalizedScope] = entries.filter(function(entry) {
        return !!entry && typeof entry === "object" && !Array.isArray(entry);
      }).map(function(entry) {
        const current = entry;
        const createdAt = normalizeTimestamp(current.createdAt);
        const updatedAt = normalizeTimestamp(current.updatedAt || current.createdAt);
        return {
          createdAt,
          id: normalizeId(current.id),
          name: String(current.name || "").trim() || "常用数据",
          note: String(current.note || "").trim(),
          profile: normalizeProfile(current.profile),
          updatedAt
        };
      });
    });
    return nextMap;
  }
  function isSameProfile(left, right) {
    return FIELD_KEYS.every(function(fieldKey) {
      return left[fieldKey] === right[fieldKey];
    });
  }
  async function readGeneratedProfilesMap(env) {
    return normalizeGeneratedProfilesMap(await readStorageValue$1(getStorageArea$1(env), GENERATED_PROFILES_STORAGE_KEY));
  }
  async function writeGeneratedProfilesMap(nextMap, env) {
    await writeStorageValue$1(getStorageArea$1(env), GENERATED_PROFILES_STORAGE_KEY, nextMap);
  }
  async function readFavoriteProfilesMap(env) {
    return normalizeFavoriteProfilesMap(await readStorageValue$1(getStorageArea$1(env), FAVORITE_PROFILES_STORAGE_KEY));
  }
  async function writeFavoriteProfilesMap(nextMap, env) {
    await writeStorageValue$1(getStorageArea$1(env), FAVORITE_PROFILES_STORAGE_KEY, nextMap);
  }
  async function moveScopeRecords(fromScope, toScope, env, keepSource = false) {
    const from = normalizeScopeKey(fromScope);
    const to = normalizeScopeKey(toScope);
    if (!from || !to || from === to) return;
    const now = env && typeof env.now === "function" ? env.now() : Date.now();
    const random = env && typeof env.random === "function" ? env.random : Math.random;
    const favoritesMap = await readFavoriteProfilesMap(env);
    if (Object.prototype.hasOwnProperty.call(favoritesMap, from)) {
      const merged = (favoritesMap[to] || []).slice();
      const usedIds = collectIds(merged);
      (favoritesMap[from] || []).forEach(function(entry) {
        const exists = merged.some(function(current) {
          return isSameProfile(current.profile, entry.profile);
        });
        if (exists) return;
        merged.push(usedIds.has(entry.id) ? { ...entry, id: createUniqueId(now, random, usedIds) } : entry);
        usedIds.add(entry.id);
      });
      favoritesMap[to] = merged;
      if (!keepSource) delete favoritesMap[from];
      await writeFavoriteProfilesMap(favoritesMap, env);
    }
    const generatedMap = await readGeneratedProfilesMap(env);
    if (Object.prototype.hasOwnProperty.call(generatedMap, from)) {
      const merged = (generatedMap[to] || []).slice();
      const usedIds = collectIds(merged);
      (generatedMap[from] || []).forEach(function(entry) {
        merged.push(usedIds.has(entry.id) ? { ...entry, id: createUniqueId(now, random, usedIds) } : entry);
        usedIds.add(entry.id);
      });
      generatedMap[to] = merged.sort(function(left, right) {
        return Number(right.createdAt) - Number(left.createdAt);
      }).slice(0, MAX_GENERATED_RECORDS);
      if (!keepSource) delete generatedMap[from];
      await writeGeneratedProfilesMap(generatedMap, env);
    }
  }
  const FILE_SCOPE = "file:local";
  const SCOPE_PREFIXES = ["system:", "host:", "legacy:", "file:"];
  const IPV4_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/;
  const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"];
  function normalizeHostname(hostname) {
    return String(hostname || "").trim().toLowerCase();
  }
  function classifyHost(hostname) {
    const host = normalizeHostname(hostname);
    if (!host) {
      return "none";
    }
    if (LOCAL_HOSTNAMES.indexOf(host) !== -1 || host.endsWith(".localhost")) {
      return "local";
    }
    if (IPV4_PATTERN.test(host) || host.indexOf(":") !== -1) {
      return "ip";
    }
    return "domain";
  }
  function encodeHostname(hostname) {
    const host = normalizeHostname(hostname);
    if (host.indexOf(":") === -1 && host.charAt(0) !== "[") {
      return host;
    }
    const bare = host.replace(/^\[/, "").replace(/\]$/, "");
    return "v6-" + bare.replace(/:/g, "-");
  }
  function getFallbackScope(info) {
    if (classifyHost(info.hostname) === "none") {
      return FILE_SCOPE;
    }
    return "host:" + encodeHostname(info.hostname) + (info.port ? ":" + info.port : "");
  }
  function parseHostScope(scope) {
    const parsed = parseScopeKey(scope);
    if (!parsed || parsed.kind !== "host" || !parsed.value) {
      return null;
    }
    const colon = parsed.value.indexOf(":");
    const encoded = colon === -1 ? parsed.value : parsed.value.slice(0, colon);
    return {
      hostname: encoded.startsWith("v6-") ? "[" + encoded.slice(3).replace(/-/g, ":") + "]" : encoded,
      port: colon === -1 ? "" : parsed.value.slice(colon + 1)
    };
  }
  function buildSystemScope(id) {
    return "system:" + id;
  }
  function parseScopeKey(scope) {
    const text2 = String(scope || "");
    if (text2.startsWith("file://")) return null;
    for (const prefix of SCOPE_PREFIXES) {
      if (text2.startsWith(prefix)) {
        return { kind: prefix.slice(0, -1), value: text2.slice(prefix.length) };
      }
    }
    return null;
  }
  function isLegacyScopeKey(scope) {
    const text2 = String(scope || "");
    return text2 !== "" && parseScopeKey(text2) === null;
  }
  function readPageInfo(loc) {
    const query = {};
    new URLSearchParams(loc.search || "").forEach(function(value, key) {
      query[key] = value;
    });
    const segments = String(loc.pathname || "").split("/").filter(Boolean);
    return {
      protocol: loc.protocol,
      hostname: normalizeHostname(loc.hostname),
      port: loc.port || "",
      query,
      lastPath: segments.length ? segments[segments.length - 1] : ""
    };
  }
  function normalizeSessionMarker(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const record = raw;
    const id = typeof record.id === "string" ? record.id.trim() : "";
    if (!id) {
      return null;
    }
    return {
      id,
      name: typeof record.name === "string" ? record.name : "",
      manual: record.manual === true
    };
  }
  const DEFAULT_PORTS = { "http:": "80", "https:": "443" };
  function isSameHostAndPort(environment, info) {
    if (encodeHostname(environment.hostname) !== encodeHostname(info.hostname)) {
      return false;
    }
    const port = environment.port || "";
    return port === (info.port || "") || !info.port && port === DEFAULT_PORTS[info.protocol];
  }
  function environmentMatches(environment, info) {
    if (!isSameHostAndPort(environment, info)) {
      return false;
    }
    const required = environment.query || {};
    for (const key of Object.keys(required)) {
      if (info.query[key] !== required[key]) {
        return false;
      }
    }
    return !environment.lastPath || environment.lastPath === info.lastPath;
  }
  function environmentCanContinue(environment, info) {
    const required = environment.query || {};
    return isSameHostAndPort(environment, info) && Object.keys(required).every(function(key) {
      return info.query[key] === void 0 || info.query[key] === required[key];
    });
  }
  function environmentConditionCount(environment) {
    return Object.keys(environment.query || {}).length + (environment.lastPath ? 1 : 0);
  }
  function findBestEnvironmentMatches(systems, info) {
    let best = [];
    let conditions = -1;
    for (const candidate of systems) {
      for (const environment of candidate.environments) {
        if (!environmentMatches(environment, info)) {
          continue;
        }
        const count = environmentConditionCount(environment);
        if (count > conditions) {
          best = [candidate];
          conditions = count;
        } else if (count === conditions && best.indexOf(candidate) === -1) {
          best.push(candidate);
        }
      }
    }
    return { systems: best, conditions };
  }
  function decideScope(input) {
    const { systems, info, marker } = input;
    if (classifyHost(info.hostname) === "none") {
      return { action: "fallback", candidateIds: [] };
    }
    const markerSystem = marker ? systems.find(function(item) {
      return item.id === marker.id;
    }) : void 0;
    if (marker && markerSystem && marker.manual) {
      return { action: "use", systemId: markerSystem.id };
    }
    const match = findBestEnvironmentMatches(systems, info);
    if (markerSystem && markerSystem.environments.some(function(environment) {
      return environmentCanContinue(environment, info);
    }) && (match.conditions < 1 || match.systems.length !== 1)) {
      return { action: "use", systemId: markerSystem.id };
    }
    if (match.systems.length === 1) {
      return { action: "use", systemId: match.systems[0].id };
    }
    return {
      action: "fallback",
      candidateIds: match.systems.map(function(item) {
        return item.id;
      })
    };
  }
  const systemScope = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    FILE_SCOPE,
    buildSystemScope,
    classifyHost,
    decideScope,
    encodeHostname,
    getFallbackScope,
    isLegacyScopeKey,
    normalizeSessionMarker,
    parseHostScope,
    parseScopeKey,
    readPageInfo
  }, Symbol.toStringTag, { value: "Module" }));
  const SYSTEM_PROFILES_STORAGE_KEY = "ctdp.systemProfiles.v1";
  const SITE_FEATURE_STORAGE_KEY = "ctdp.siteFeatureEnabled.v1";
  const OVERRIDES_STORAGE_KEY = "ctdp.smartFillOverrides.v1";
  const AI_MAPPINGS_STORAGE_KEY = "ctdp.aiFieldMappings.v1";
  function getStorageArea(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "storageArea")) return env.storageArea || null;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (_error) {
    }
    return null;
  }
  function readStorageValue(env, key) {
    const storageArea = getStorageArea(env);
    if (!storageArea) return Promise.resolve(void 0);
    return new Promise(function(resolve) {
      storageArea.get([key], function(result) {
        resolve(result ? result[key] : void 0);
      });
    });
  }
  function writeStorageValue(env, key, value) {
    const storageArea = getStorageArea(env);
    if (!storageArea) return Promise.resolve();
    return new Promise(function(resolve) {
      storageArea.set({ [key]: value }, function() {
        resolve();
      });
    });
  }
  function currentTime(env) {
    return env && typeof env.now === "function" ? env.now() : Date.now();
  }
  function generateId(env) {
    if (env && typeof env.createId === "function") return env.createId();
    let raw = "";
    try {
      if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") raw = crypto.randomUUID();
    } catch (_error) {
    }
    if (!raw) raw = Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
    return raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
  }
  function asRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }
  function text(value) {
    return typeof value === "string" ? value : "";
  }
  function normalizeEnvironment(raw) {
    const record = asRecord(raw);
    const hostname = text(record.hostname).trim().toLowerCase();
    if (!hostname) return null;
    const query = {};
    Object.entries(asRecord(record.query)).forEach(function([key, value]) {
      if (typeof value === "string") query[key] = value;
    });
    return {
      id: text(record.id),
      hostname,
      port: text(record.port),
      query,
      lastPath: text(record.lastPath),
      createdAt: Number(record.createdAt) || 0
    };
  }
  function normalizeSystemProfile(raw) {
    const record = asRecord(raw);
    const id = text(record.id).trim();
    if (!id) return null;
    return {
      id,
      name: text(record.name),
      environments: (Array.isArray(record.environments) ? record.environments : []).map(normalizeEnvironment).filter(function(item) {
        return item !== null;
      }),
      createdAt: Number(record.createdAt) || 0,
      updatedAt: Number(record.updatedAt) || 0
    };
  }
  async function readSystems(env) {
    const stored = await readStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY);
    if (!Array.isArray(stored)) return [];
    return stored.map(normalizeSystemProfile).filter(function(item) {
      return item !== null;
    });
  }
  async function writeSystems(systems, env) {
    await writeStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY, systems);
  }
  function environmentKey(environment) {
    const query = Object.keys(environment.query).sort().map(function(key) {
      return [key, environment.query[key]];
    });
    return JSON.stringify([encodeHostname(environment.hostname), environment.port, environment.lastPath, query]);
  }
  function validateSystem(system, others) {
    if (!system.name.trim()) return { ok: false, message: "请填写系统名称" };
    for (const environment of system.environments) {
      if (classifyHost(environment.hostname) === "local") continue;
      const key = environmentKey(environment);
      const owner = others.find(function(item) {
        return item.environments.some(function(candidate) {
          return environmentKey(candidate) === key;
        });
      });
      if (owner) {
        const host = environment.hostname + (environment.port ? ":" + environment.port : "");
        return { ok: false, message: host + " 已属于系统「" + owner.name + "」，请用端口、末端 path 或标识参数区分" };
      }
    }
    return { ok: true };
  }
  function environmentFallbackScope(environment) {
    return getFallbackScope({ hostname: environment.hostname, port: environment.port });
  }
  async function saveSystem(system, env) {
    const systems = await readSystems(env);
    const index = systems.findIndex(function(item) {
      return item.id === system.id;
    });
    const previousScopes = (index === -1 ? [] : systems[index].environments).map(environmentFallbackScope);
    const others = systems.filter(function(item) {
      return item.id !== system.id;
    });
    const verdict = validateSystem(system, others);
    if (!verdict.ok) return { ok: false, message: verdict.message };
    const next = { ...system, updatedAt: currentTime(env) };
    if (index === -1) systems.push(next);
    else systems[index] = next;
    await writeSystems(systems, env);
    const adopted = [];
    for (const environment of system.environments) {
      const fallbackScope = environmentFallbackScope(environment);
      if (previousScopes.indexOf(fallbackScope) !== -1 || adopted.indexOf(fallbackScope) !== -1) continue;
      adopted.push(fallbackScope);
      await adoptFallbackScope(fallbackScope, system.id, env);
    }
    return { ok: true };
  }
  function recordHasOwn(record, key) {
    return Object.prototype.hasOwnProperty.call(record, key);
  }
  async function moveKeyPrefix(storageKey, fromScope, toScope, env, keepSource) {
    const stored = asRecord(await readStorageValue(env, storageKey));
    const fromPrefix = fromScope + "::";
    const toPrefix = toScope + "::";
    const next = {};
    const moved = {};
    let changed = false;
    Object.keys(stored).forEach(function(key) {
      if (key.startsWith(fromPrefix)) {
        moved[toPrefix + key.slice(fromPrefix.length)] = stored[key];
        changed = true;
        if (!keepSource) return;
      }
      next[key] = stored[key];
    });
    if (!changed) return;
    Object.keys(moved).forEach(function(key) {
      if (!recordHasOwn(next, key)) next[key] = moved[key];
    });
    await writeStorageValue(env, storageKey, next);
  }
  async function moveToggle(fromScope, toScope, env, keepSource) {
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    if (!recordHasOwn(stored, fromScope)) return;
    const next = { ...stored };
    if (!recordHasOwn(next, toScope)) next[toScope] = stored[fromScope];
    if (!keepSource) delete next[fromScope];
    await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
  }
  async function moveScopeData(fromScope, toScope, env, keepSource = false) {
    if (!fromScope || !toScope || fromScope === toScope) return;
    await moveScopeRecords(fromScope, toScope, env, keepSource);
    await moveKeyPrefix(OVERRIDES_STORAGE_KEY, fromScope, toScope, env, keepSource);
    await moveKeyPrefix(AI_MAPPINGS_STORAGE_KEY, fromScope, toScope, env, keepSource);
    await moveToggle(fromScope, toScope, env, keepSource);
  }
  async function deleteSystem(id, targetScope, env) {
    const systemScope2 = buildSystemScope(id);
    const enabled = await readScopeEnabled(systemScope2, env);
    await moveScopeData(systemScope2, targetScope, env);
    if (enabled) await writeScopeEnabled(targetScope, true, env);
    const systems = await readSystems(env);
    await writeSystems(
      systems.filter(function(item) {
        return item.id !== id;
      }),
      env
    );
  }
  function legacyKeyForFallbackScope(scope) {
    const host = parseHostScope(scope);
    if (!host) return "";
    return "legacy:" + (classifyHost(host.hostname) === "local" ? host.hostname : encodeHostname(host.hostname));
  }
  async function inheritLegacyHostData(fallbackScope, env) {
    const host = parseHostScope(fallbackScope);
    if (!host || classifyHost(host.hostname) === "local") return;
    const legacyKey = legacyKeyForFallbackScope(fallbackScope);
    const toggles = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    if (recordHasOwn(toggles, fallbackScope) || !recordHasOwn(toggles, legacyKey)) return;
    await moveScopeData(legacyKey, fallbackScope, env, true);
  }
  async function readScopeEnabled(scope, env) {
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    if (recordHasOwn(stored, scope)) return stored[scope] === true;
    const legacyKey = legacyKeyForFallbackScope(scope);
    return legacyKey ? stored[legacyKey] === true : false;
  }
  async function writeScopeEnabled(scope, enabled, env) {
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, { ...stored, [scope]: enabled });
  }
  async function adoptFallbackScope(fallbackScope, systemId, env) {
    const systemScope2 = buildSystemScope(systemId);
    await inheritLegacyHostData(fallbackScope, env);
    const enabled = await readScopeEnabled(fallbackScope, env);
    await moveScopeData(fallbackScope, systemScope2, env);
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    const next = { ...stored };
    if (!recordHasOwn(next, systemScope2)) next[systemScope2] = enabled;
    next[fallbackScope] = false;
    await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
  }
  async function resolvePageScope(input, env) {
    const { info, marker } = input;
    const fallbackScope = getFallbackScope(info);
    const systems = await readSystems(env);
    const decision = decideScope({ systems, info, marker });
    if (decision.action === "fallback") {
      await inheritLegacyHostData(fallbackScope, env);
      const candidates = systems.filter(function(item) {
        return decision.candidateIds.indexOf(item.id) !== -1;
      }).map(function(item) {
        return { id: item.id, name: item.name };
      });
      return { scope: fallbackScope, fallbackScope, system: null, marker: null, candidates };
    }
    const target = systems.find(function(item) {
      return item.id === decision.systemId;
    });
    return {
      scope: buildSystemScope(target.id),
      fallbackScope,
      system: { id: target.id, name: target.name },
      marker: { id: target.id, name: target.name, manual: !!marker && marker.manual && marker.id === target.id },
      candidates: []
    };
  }
  const systemRegistry = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    AI_MAPPINGS_STORAGE_KEY,
    OVERRIDES_STORAGE_KEY,
    SITE_FEATURE_STORAGE_KEY,
    SYSTEM_PROFILES_STORAGE_KEY,
    asRecord,
    deleteSystem,
    generateId,
    legacyKeyForFallbackScope,
    moveScopeData,
    normalizeSystemProfile,
    readScopeEnabled,
    readStorageValue,
    readSystems,
    recordHasOwn,
    resolvePageScope,
    saveSystem,
    validateSystem,
    writeScopeEnabled,
    writeStorageValue,
    writeSystems
  }, Symbol.toStringTag, { value: "Module" }));
  function hostnameToScope(rawHostname) {
    const fallbackScope = getFallbackScope({ hostname: rawHostname, port: "" });
    return legacyKeyForFallbackScope(fallbackScope) || fallbackScope;
  }
  function migrateAnnotationKey(key) {
    if (parseScopeKey(key) !== null) return null;
    const separator = key.indexOf("::");
    if (separator <= 0) return null;
    const pageScope = key.slice(0, separator);
    if (pageScope.indexOf("://") === -1) return null;
    let url;
    try {
      url = new URL(pageScope);
    } catch (_error) {
      return null;
    }
    const scope = getFallbackScope({ protocol: url.protocol, hostname: url.hostname, port: url.port });
    return {
      newKey: scope + key.slice(separator),
      pathless: url.pathname === "" || url.pathname === "/"
    };
  }
  function shouldReplace(challenger, incumbent, compareValue) {
    const order = compareValue(challenger.value, incumbent.value);
    if (order !== 0) return order > 0;
    if (incumbent.existing !== challenger.existing) return challenger.existing;
    if (incumbent.pathless !== challenger.pathless) return challenger.pathless;
    return challenger.originalKey < incumbent.originalKey;
  }
  function timestampOf(value) {
    const updatedAt = asRecord(value).updatedAt;
    const parsed = typeof updatedAt === "string" ? Date.parse(updatedAt) : NaN;
    return Number.isFinite(parsed) ? parsed : 0;
  }
  async function migrateAnnotationMap(storageKey, compareValue, env) {
    const stored = asRecord(await readStorageValue(env, storageKey));
    const kept = {};
    const migrated = [];
    Object.keys(stored).forEach(function(key) {
      const target = migrateAnnotationKey(key);
      if (!target) {
        kept[key] = { value: stored[key], existing: true, pathless: false, originalKey: key };
      } else {
        migrated.push({
          newKey: target.newKey,
          candidate: { value: stored[key], existing: false, pathless: target.pathless, originalKey: key }
        });
      }
    });
    if (!migrated.length) return false;
    migrated.forEach(function(item) {
      const incumbent = recordHasOwn(kept, item.newKey) ? kept[item.newKey] : void 0;
      if (!incumbent || shouldReplace(item.candidate, incumbent, compareValue)) kept[item.newKey] = item.candidate;
    });
    const next = {};
    Object.keys(kept).forEach(function(key) {
      next[key] = kept[key].value;
    });
    await writeStorageValue(env, storageKey, next);
    return true;
  }
  async function migrateFeatureToggles(env) {
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    const legacyKeys = Object.keys(stored).filter(isLegacyScopeKey);
    if (!legacyKeys.length) return false;
    const next = {};
    Object.keys(stored).forEach(function(key) {
      if (!isLegacyScopeKey(key)) next[key] = stored[key];
    });
    legacyKeys.forEach(function(key) {
      const scope = hostnameToScope(key);
      if (!recordHasOwn(next, scope)) next[scope] = stored[key];
    });
    await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
    return true;
  }
  async function collectLegacyRecordKeys(env) {
    const keys = [];
    for (const storageKey of [FAVORITE_PROFILES_STORAGE_KEY, GENERATED_PROFILES_STORAGE_KEY]) {
      const stored = asRecord(await readStorageValue(env, storageKey));
      Object.keys(stored).forEach(function(key) {
        const normalized = normalizeScopeKey(key);
        if (normalized && isLegacyScopeKey(normalized) && keys.indexOf(normalized) === -1) keys.push(normalized);
      });
    }
    return keys;
  }
  async function migrateRecords(env) {
    let changed = false;
    for (const legacyKey of await collectLegacyRecordKeys(env)) {
      const scope = hostnameToScope(legacyKey);
      if (!normalizeScopeKey(scope)) continue;
      await moveScopeRecords(legacyKey, scope, env);
      changed = true;
    }
    return changed;
  }
  function hasTitleFields(value) {
    return Array.isArray(value) && value.some(function(item) {
      const record = asRecord(item);
      return recordHasOwn(record, "titles") || recordHasOwn(record, "anomalies") || Array.isArray(record.environments) && record.environments.some(function(environment) {
        return recordHasOwn(asRecord(environment), "autoAdded");
      });
    });
  }
  async function collectPortlessHostScopes(env) {
    const scopes = /* @__PURE__ */ new Set();
    for (const storageKey of [FAVORITE_PROFILES_STORAGE_KEY, GENERATED_PROFILES_STORAGE_KEY, SITE_FEATURE_STORAGE_KEY]) {
      Object.keys(asRecord(await readStorageValue(env, storageKey))).forEach(function(key) {
        scopes.add(key);
      });
    }
    for (const storageKey of [OVERRIDES_STORAGE_KEY, AI_MAPPINGS_STORAGE_KEY]) {
      Object.keys(asRecord(await readStorageValue(env, storageKey))).forEach(function(key) {
        scopes.add(key.split("::")[0]);
      });
    }
    return Array.from(scopes).filter(function(scope) {
      const host = parseHostScope(scope);
      return !!host && !host.port && classifyHost(host.hostname) !== "local";
    });
  }
  async function migrateTitleSystems(env) {
    if (!hasTitleFields(await readStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY))) return false;
    for (const scope of await collectPortlessHostScopes(env)) {
      await moveScopeData(scope, legacyKeyForFallbackScope(scope), env);
    }
    await writeSystems(await readSystems(env), env);
    return true;
  }
  async function ensureLegacyToggles(env) {
    const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
    const next = { ...stored };
    function add(scope) {
      const parsed = parseScopeKey(scope);
      if (!parsed || parsed.kind !== "legacy" || classifyHost(parsed.value) === "local") return;
      if (!recordHasOwn(next, scope)) next[scope] = false;
    }
    for (const storageKey of [FAVORITE_PROFILES_STORAGE_KEY, GENERATED_PROFILES_STORAGE_KEY]) {
      Object.keys(asRecord(await readStorageValue(env, storageKey))).forEach(add);
    }
    for (const storageKey of [OVERRIDES_STORAGE_KEY, AI_MAPPINGS_STORAGE_KEY]) {
      Object.keys(asRecord(await readStorageValue(env, storageKey))).forEach(function(key) {
        add(key.split("::")[0]);
      });
    }
    if (Object.keys(next).length !== Object.keys(stored).length) await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
  }
  function hasLegacyScopeData(storageKey, value) {
    if (storageKey === SYSTEM_PROFILES_STORAGE_KEY) return hasTitleFields(value);
    const keys = Object.keys(asRecord(value));
    if (storageKey === FAVORITE_PROFILES_STORAGE_KEY || storageKey === GENERATED_PROFILES_STORAGE_KEY) {
      return keys.some(function(key) {
        const normalized = normalizeScopeKey(key);
        return !!normalized && isLegacyScopeKey(normalized);
      });
    }
    if (storageKey === SITE_FEATURE_STORAGE_KEY) return keys.some(isLegacyScopeKey);
    if (storageKey === OVERRIDES_STORAGE_KEY || storageKey === AI_MAPPINGS_STORAGE_KEY) {
      return keys.some(function(key) {
        return migrateAnnotationKey(key) !== null;
      });
    }
    return false;
  }
  async function migrateLegacyScopes(env) {
    const recordsChanged = await migrateRecords(env);
    const togglesChanged = await migrateFeatureToggles(env);
    const overridesChanged = await migrateAnnotationMap(OVERRIDES_STORAGE_KEY, () => 0, env);
    const mappingsChanged = await migrateAnnotationMap(
      AI_MAPPINGS_STORAGE_KEY,
      function(challenger, incumbent) {
        return timestampOf(challenger) - timestampOf(incumbent);
      },
      env
    );
    const systemsChanged = await migrateTitleSystems(env);
    const changed = recordsChanged || togglesChanged || overridesChanged || mappingsChanged || systemsChanged;
    if (changed) await ensureLegacyToggles(env);
    return { changed };
  }
  const scopeMigration = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    hasLegacyScopeData,
    migrateLegacyScopes
  }, Symbol.toStringTag, { value: "Module" }));
  const systemScopeApi = { ...systemScope, ...systemRegistry, ...scopeMigration };
  const rootScope = globalThis;
  rootScope.ChromeTestDataSystemScope = systemScopeApi;
  return systemScopeApi;
})();
