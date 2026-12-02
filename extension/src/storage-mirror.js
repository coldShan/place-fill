(function (rootScope) {
  "use strict";

  const DB_NAME = "place-fill-storage-mirror";
  const DB_VERSION = 1;
  const STORE_NAME = "snapshots";
  const SNAPSHOT_KEY = "chrome.storage.local";
  const MIRROR_FORMAT = "place-fill-indexeddb-storage-mirror";
  const MIRROR_VERSION = 1;
  const FULL_BACKUP_FORMAT = "place-fill-full-backup";
  const FULL_BACKUP_VERSION = 1;
  const STORAGE_KEYS = [
    "ctdp.favoriteProfiles.v1",
    "ctdp.generatedProfiles.v1",
    "ctdp.smartFillOverrides.v1",
    "ctdp.siteFeatureEnabled.v1",
    "ctdp.systemProfiles.v1",
    "ctdp.floatingIconEnabled.v1",
    "ctdp.floatingIconSize.v1",
    "ctdp.focusStyle.v1",
    "ctdp.dockTop.v1"
  ];

  const SYSTEM_PROFILES_STORAGE_KEY = "ctdp.systemProfiles.v1";
  const SMART_FILL_OVERRIDES_STORAGE_KEY = "ctdp.smartFillOverrides.v1";

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object || {}, key);
  }

  function getStorageArea(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "storageArea")) return env.storageArea || null;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (_) {}
    return null;
  }

  function getIndexedDbFactory(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "indexedDB")) return env.indexedDB || null;
    try {
      if (typeof indexedDB !== "undefined") return indexedDB;
    } catch (_) {}
    return null;
  }

  function requestToPromise(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject(request.error || new Error("IndexedDB 操作失败"));
      };
    });
  }

  function openDatabase(env) {
    const indexedDbFactory = getIndexedDbFactory(env);
    if (!indexedDbFactory || typeof indexedDbFactory.open !== "function") return Promise.reject(new Error("IndexedDB 不可用"));
    const request = indexedDbFactory.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = function () {
      const db = request.result;
      if (!db.objectStoreNames || !db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    return requestToPromise(request);
  }

  function runStoreOperation(mode, operation, env) {
    if (env && env.mirrorStore) return operation(env.mirrorStore);
    return openDatabase(env).then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = operation({
          read: function () {
            return requestToPromise(store.get(SNAPSHOT_KEY)).then(function (record) {
              return record ? record.snapshot : null;
            });
          },
          write: function (snapshot) {
            return requestToPromise(store.put({ id: SNAPSHOT_KEY, snapshot })).then(function () {
              return snapshot;
            });
          }
        });
        Promise.resolve(request).then(resolve, reject);
      }).finally(function () {
        if (db && typeof db.close === "function") db.close();
      });
    });
  }

  function readStorageValues(env) {
    const storageArea = getStorageArea(env);
    if (!storageArea || typeof storageArea.get !== "function") return Promise.resolve({});
    return new Promise(function (resolve) {
      try {
        const maybePromise = storageArea.get(STORAGE_KEYS, function (result) {
          resolve(result && typeof result === "object" ? result : {});
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(function (result) {
            resolve(result && typeof result === "object" ? result : {});
          }, function () {
            resolve({});
          });
        }
      } catch (_) {
        resolve({});
      }
    });
  }

  function writeStorageValues(values, env) {
    const storageArea = getStorageArea(env);
    if (!storageArea || typeof storageArea.set !== "function") return Promise.resolve(false);
    const nextValues = values && typeof values === "object" ? values : {};
    if (!Object.keys(nextValues).length) return Promise.resolve(false);
    return new Promise(function (resolve) {
      try {
        const maybePromise = storageArea.set(nextValues, function () {
          resolve(true);
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(function () {
            resolve(true);
          }, function () {
            resolve(false);
          });
        }
      } catch (_) {
        resolve(false);
      }
    });
  }

  function buildSnapshot(storedValues) {
    const storage = {};
    STORAGE_KEYS.forEach(function (key) {
      storage[key] = hasOwn(storedValues, key) ? storedValues[key] : null;
    });
    return {
      format: MIRROR_FORMAT,
      storage,
      updatedAt: new Date().toISOString(),
      version: MIRROR_VERSION
    };
  }

  function buildFullBackupPayload(storedValues) {
    const storage = {};
    STORAGE_KEYS.forEach(function (key) {
      storage[key] = hasOwn(storedValues, key) ? storedValues[key] : null;
    });
    return {
      exportedAt: new Date().toISOString(),
      format: FULL_BACKUP_FORMAT,
      storage,
      version: FULL_BACKUP_VERSION
    };
  }

  function assertFullBackupPayload(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("导入文件不是合法备份");
    if (payload.format !== FULL_BACKUP_FORMAT) throw new Error("导入文件不是全量备份");
    if (payload.version !== FULL_BACKUP_VERSION) throw new Error("备份版本不兼容");
    if (!payload.storage || typeof payload.storage !== "object" || Array.isArray(payload.storage)) {
      throw new Error("备份文件缺少本地数据");
    }
    if (!STORAGE_KEYS.some(function (key) { return hasOwn(payload.storage, key); })) {
      throw new Error("备份文件没有可恢复的数据");
    }
    const overrides = payload.storage["ctdp.smartFillOverrides.v1"];
    if (overrides != null && (typeof overrides !== "object" || Array.isArray(overrides))) {
      throw new Error("备份中的标注数据无效");
    }
  }

  function getFullBackupStorageChanges(payload) {
    assertFullBackupPayload(payload);
    const removeKeys = [];
    const values = {};
    STORAGE_KEYS.forEach(function (key) {
      if (!hasOwn(payload.storage, key)) {
        // Backups from before systems existed restore URL-scoped data: today's systems would
        // otherwise point at system:<id> data the restore just replaced (overwrite semantics).
        if (key === SYSTEM_PROFILES_STORAGE_KEY) removeKeys.push(key);
        return;
      }
      if (payload.storage[key] == null) removeKeys.push(key);
      else values[key] = payload.storage[key];
    });
    return { removeKeys, values };
  }

  // 导出和恢复全量备份时必须如实报告存储失败，因此这里不像镜像读写那样吞掉错误
  function callStorageAreaStrict(storageArea, method, argument, failureMessage) {
    if (!storageArea || typeof storageArea[method] !== "function") return Promise.reject(new Error("本地存储不可用"));
    return new Promise(function (resolve, reject) {
      let settled = false;
      function done(result) {
        if (settled) return;
        settled = true;
        resolve(result);
      }
      function fail(error) {
        if (settled) return;
        settled = true;
        reject(error || new Error(failureMessage));
      }
      try {
        const maybePromise = storageArea[method](argument, done);
        if (maybePromise && typeof maybePromise.then === "function") maybePromise.then(done, fail);
      } catch (error) {
        fail(error);
      }
    });
  }

  async function readFullBackupPayload(env) {
    const result = await callStorageAreaStrict(getStorageArea(env), "get", STORAGE_KEYS, "读取本地存储失败");
    return buildFullBackupPayload(result && typeof result === "object" ? result : {});
  }

  // 标注数据交给 replaceManualFieldOverrides 写入，以便同步到本地目录备份
  async function applyFullBackupPayload(payload, env) {
    const storageArea = getStorageArea(env);
    const replaceManualFieldOverrides = env && env.replaceManualFieldOverrides;
    const changes = getFullBackupStorageChanges(payload);
    const values = changes.values;
    const removeKeys = changes.removeKeys.filter(function (key) { return key !== SMART_FILL_OVERRIDES_STORAGE_KEY; });
    delete values[SMART_FILL_OVERRIDES_STORAGE_KEY];

    if (removeKeys.length) await callStorageAreaStrict(storageArea, "remove", removeKeys, "清理本地存储失败");
    if (Object.keys(values).length) await callStorageAreaStrict(storageArea, "set", values, "写入本地存储失败");
    if (hasOwn(payload.storage, SMART_FILL_OVERRIDES_STORAGE_KEY) && typeof replaceManualFieldOverrides === "function") {
      await replaceManualFieldOverrides(payload.storage[SMART_FILL_OVERRIDES_STORAGE_KEY] || {});
    }
  }

  function isSupportedSnapshot(snapshot) {
    return !!(
      snapshot &&
      typeof snapshot === "object" &&
      !Array.isArray(snapshot) &&
      snapshot.format === MIRROR_FORMAT &&
      snapshot.version === MIRROR_VERSION &&
      snapshot.storage &&
      typeof snapshot.storage === "object" &&
      !Array.isArray(snapshot.storage)
    );
  }

  function hasStoredUserData(values) {
    return STORAGE_KEYS.some(function (key) {
      return hasOwn(values, key) && values[key] != null;
    });
  }

  function getRestorableValues(snapshot) {
    const values = {};
    if (!isSupportedSnapshot(snapshot)) return values;
    STORAGE_KEYS.forEach(function (key) {
      if (hasOwn(snapshot.storage, key) && snapshot.storage[key] != null) values[key] = snapshot.storage[key];
    });
    return values;
  }

  function readIndexedDbSnapshot(env) {
    return runStoreOperation("readonly", function (mirrorStore) {
      return mirrorStore.read();
    }, env);
  }

  async function mirrorStorageLocalToIndexedDb(env) {
    const storedValues = await readStorageValues(env);
    if (!hasStoredUserData(storedValues)) {
      const existingSnapshot = await readIndexedDbSnapshot(env).catch(function () {
        return null;
      });
      if (hasStoredUserData(existingSnapshot && existingSnapshot.storage)) return existingSnapshot;
    }
    const snapshot = buildSnapshot(storedValues);
    await runStoreOperation("readwrite", function (mirrorStore) {
      return mirrorStore.write(snapshot);
    }, env);
    return snapshot;
  }

  async function restoreStorageLocalFromIndexedDbIfEmpty(env) {
    const localValues = await readStorageValues(env);
    if (hasStoredUserData(localValues)) return { restored: false };
    const snapshot = await readIndexedDbSnapshot(env);
    const values = getRestorableValues(snapshot);
    if (!Object.keys(values).length) return { restored: false };
    const ok = await writeStorageValues(values, env);
    return { restored: ok };
  }

  const api = {
    DB_NAME,
    FULL_BACKUP_FORMAT,
    FULL_BACKUP_VERSION,
    MIRROR_FORMAT,
    STORAGE_KEYS,
    applyFullBackupPayload,
    assertFullBackupPayload,
    buildFullBackupPayload,
    getFullBackupStorageChanges,
    mirrorStorageLocalToIndexedDb,
    readFullBackupPayload,
    readIndexedDbSnapshot,
    restoreStorageLocalFromIndexedDbIfEmpty
  };

  rootScope.ChromeTestDataStorageMirror = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
