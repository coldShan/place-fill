import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const systemScopeSandbox = { URLSearchParams };
vm.runInNewContext(readFileSync(join(here, "../extension/generated/system-scope-api.js"), "utf8"), systemScopeSandbox);
const systemScopeApi = systemScopeSandbox.ChromeTestDataSystemScope;
const scopeClientPkg = await import("../extension/src/content-script-scope.js");
const { createScopeClient, MARKER_STORAGE_KEY } = scopeClientPkg.default || scopeClientPkg;

const SYSTEM_A = { candidates: [], fallbackScope: "host:localhost:5173", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } };
const FALLBACK = { candidates: [], fallbackScope: "host:localhost:5173", marker: null, scope: "host:localhost:5173", system: null };

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

function createSessionStorage(initial, options) {
  const values = new Map(Object.entries(initial || {}));
  const opts = options || {};
  return {
    values,
    getItem(key) {
      if (opts.throws) throw new Error("SecurityError");
      return values.has(key) ? values.get(key) : null;
    },
    removeItem(key) {
      if (opts.throws) throw new Error("SecurityError");
      values.delete(key);
    },
    setItem(key, value) {
      if (opts.throws) throw new Error("SecurityError");
      values.set(key, String(value));
    }
  };
}

function createEnv(options) {
  const opts = options || {};
  const timers = [];
  const navigationListeners = {};
  const windowListeners = {};
  const runtimeListeners = [];
  const messages = [];
  const documentListeners = {};
  const document = {
    addEventListener(type, listener) {
      documentListeners[type] = listener;
    },
    documentElement: { id: "html" },
    head: { id: "head" },
    prerendering: opts.prerendering === true
  };
  const window = {
    addEventListener(type, listener) {
      if (opts.windowListenerThrows) throw new Error("blocked");
      windowListeners[type] = listener;
    },
    clearTimeout(id) {
      const timer = timers.find(function (item) { return item.id === id; });
      if (timer) timer.cleared = true;
    },
    navigation: opts.navigation === null ? undefined : {
      addEventListener(type, listener) { navigationListeners[type] = listener; }
    },
    location: Object.assign({
      hostname: "localhost",
      origin: "http://localhost:5173",
      pathname: "/users",
      port: "5173",
      protocol: "http:",
      search: ""
    }, opts.location || {}),
    sessionStorage: opts.sessionStorage || createSessionStorage(),
    setTimeout(fn, delay) {
      const timer = { cleared: false, delay, fn, id: timers.length + 1 };
      timers.push(timer);
      return timer.id;
    }
  };
  const respond = opts.respond || function () { return null; };
  const client = createScopeClient({
    addRuntimeMessageListener(listener) {
      runtimeListeners.push(listener);
    },
    document,
    isTopFrame: opts.isTopFrame !== false,
    sendRuntimeMessage(message) {
      messages.push(JSON.parse(JSON.stringify(message)));
      return Promise.resolve().then(function () { return respond(message); });
    },
    systemScopeApi,
    window
  });
  return {
    client,
    document,
    documentListeners,
    dispatchRuntimeMessage(message) {
      runtimeListeners.forEach(function (listener) { listener(message); });
    },
    messages,
    navigationListeners,
    runTimers() {
      timers.splice(0).forEach(function (timer) {
        if (!timer.cleared) timer.fn();
      });
    },
    timers,
    window,
    windowListeners
  };
}

test("start sends the stored marker with resolve-page-scope and writes back the resolved marker", async () => {
  const stored = { id: "a", manual: false, name: "客户管理" };
  const sessionStorage = createSessionStorage({ [MARKER_STORAGE_KEY]: JSON.stringify(stored) });
  const env = createEnv({
    respond(message) {
      return message.type === "resolve-page-scope" ? { ...SYSTEM_A, marker: { id: "a", manual: false, name: "客户管理（新）" } } : null;
    },
    sessionStorage
  });

  const resolution = await env.client.start();

  assert.equal(MARKER_STORAGE_KEY, "ctdp.system");
  assert.equal(env.messages[0].type, "resolve-page-scope");
  assert.deepEqual(env.messages[0].marker, stored);
  assert.equal(env.messages[0].info.hostname, "localhost");
  assert.equal(env.messages[0].info.port, "5173");
  assert.deepEqual(env.messages[0].info, { hostname: "localhost", lastPath: "users", port: "5173", protocol: "http:", query: {} });
  assert.equal(resolution.scope, "system:a");
  assert.equal(env.client.getScope(), "system:a");
  assert.deepEqual(JSON.parse(sessionStorage.values.get(MARKER_STORAGE_KEY)), { id: "a", manual: false, name: "客户管理（新）" });
});

test("start removes the marker when the resolution carries none", async () => {
  const sessionStorage = createSessionStorage({ [MARKER_STORAGE_KEY]: JSON.stringify({ id: "gone", name: "旧系统" }) });
  const env = createEnv({ respond() { return FALLBACK; }, sessionStorage });

  await env.client.start();

  assert.equal(sessionStorage.values.has(MARKER_STORAGE_KEY), false);
  assert.equal(env.client.getScope(), "host:localhost:5173");
});

test("start completes when sessionStorage access throws", async () => {
  const env = createEnv({
    respond() { return SYSTEM_A; },
    sessionStorage: createSessionStorage({}, { throws: true })
  });

  const resolution = await env.client.start();

  assert.equal(env.messages[0].marker, null);
  assert.equal(resolution.scope, "system:a");
});

test("start falls back to the page's own scope when messaging fails and never rejects", async () => {
  const env = createEnv({
    respond() { throw new Error("Extension context invalidated"); }
  });

  assert.equal(env.client.getScope(), "host:localhost:5173");
  const resolution = await env.client.start();

  assert.deepEqual(resolution, FALLBACK);
  assert.deepEqual(env.client.getResolution(), FALLBACK);
});

test("an SPA route change re-resolves once after the debounce and notifies listeners", async () => {
  const env = createEnv({
    respond(message) {
      if (message.type !== "resolve-page-scope") return null;
      return message.info.lastPath === "crm" ? SYSTEM_A : FALLBACK;
    }
  });
  const changes = [];

  await env.client.start();
  env.client.onChange(function (resolution) { changes.push(resolution.scope); });
  assert.equal(env.client.getScope(), "host:localhost:5173");

  env.window.location.pathname = "/crm";
  env.navigationListeners.currententrychange();
  env.navigationListeners.currententrychange();
  assert.equal(env.messages.length, 1);
  assert.equal(env.timers.filter(function (timer) { return !timer.cleared; }).length, 1);
  assert.equal(env.timers.at(-1).delay, 300);
  env.runTimers();
  await flush();

  assert.equal(env.messages.length, 2);
  assert.equal(env.messages[1].type, "resolve-page-scope");
  assert.equal(env.messages[1].info.lastPath, "crm");
  assert.equal(env.client.getScope(), "system:a");
  assert.deepEqual(changes, ["system:a"]);
});

test("history updates that keep the identifying URL fields do not re-resolve", async () => {
  const env = createEnv({ respond() { return SYSTEM_A; } });
  await env.client.start();

  env.window.location.pathname = "/admin/users";
  env.navigationListeners.currententrychange();
  env.runTimers();
  await flush();

  assert.equal(env.messages.length, 1);
});

test("start works without the Navigation API", async () => {
  const env = createEnv({ navigation: null, respond() { return SYSTEM_A; } });
  assert.equal((await env.client.start()).scope, "system:a");
});

test("tied candidates reach listeners even when the scope stays the same", async () => {
  let reply = FALLBACK;
  const env = createEnv({ respond() { return reply; } });
  await env.client.start();
  const changes = [];
  env.client.onChange(function (resolution) { changes.push(resolution.candidates); });
  reply = { ...FALLBACK, candidates: [{ id: "a", name: "客户管理" }, { id: "b", name: "订单中心" }] };
  env.dispatchRuntimeMessage({ type: "request-page-scope" });
  await flush();
  assert.deepEqual(changes, [reply.candidates]);
});

test("a bfcache restore re-resolves the page scope", async () => {
  const env = createEnv({ respond() { return SYSTEM_A; } });
  await env.client.start();

  env.windowListeners.pageshow({ persisted: false });
  await flush();
  assert.equal(env.messages.length, 1);

  env.windowListeners.pageshow({ persisted: true });
  await flush();
  assert.equal(env.messages.length, 2);
  assert.equal(env.messages[1].type, "resolve-page-scope");
});

test("iframes ask for the tab scope instead of resolving and follow page-scope-changed", async () => {
  const sessionStorage = createSessionStorage();
  const env = createEnv({
    isTopFrame: false,
    location: { hostname: "static.example.com", origin: "https://static.example.com", port: "", protocol: "https:" },
    respond(message) { return message.type === "get-tab-scope" ? null : SYSTEM_A; },
    sessionStorage
  });
  const changes = [];

  const resolution = await env.client.start();
  env.client.onChange(function (next) { changes.push(next.scope); });

  assert.deepEqual(env.messages.map(function (message) { return message.type; }), ["get-tab-scope"]);
  assert.equal(resolution.scope, "host:static.example.com");
  assert.deepEqual(env.navigationListeners, {});

  env.dispatchRuntimeMessage({ resolution: SYSTEM_A, type: "page-scope-changed" });
  assert.equal(env.client.getScope(), "system:a");
  assert.deepEqual(changes, ["system:a"]);
  assert.equal(sessionStorage.values.size, 0);
});

test("iframes adopt a tab scope that is already recorded", async () => {
  const env = createEnv({
    isTopFrame: false,
    respond(message) { return message.type === "get-tab-scope" ? SYSTEM_A : null; }
  });

  const resolution = await env.client.start();

  assert.equal(resolution.scope, "system:a");
});

test("iframes never send toggle writes or system selections", async () => {
  const env = createEnv({ isTopFrame: false, respond() { return null; } });
  await env.client.start();

  await env.client.setSiteFeatureEnabled(true);
  await env.client.selectSystem("b");

  assert.deepEqual(env.messages.map(function (message) { return message.type; }), ["get-tab-scope"]);
});

test("setSiteFeatureEnabled sends the current scope, page info and marker", async () => {
  const sessionStorage = createSessionStorage();
  const env = createEnv({
    respond(message) { return message.type === "set-site-feature-enabled" ? SYSTEM_A : FALLBACK; },
    sessionStorage
  });
  await env.client.start();

  const resolution = await env.client.setSiteFeatureEnabled(true);

  const message = env.messages.at(-1);
  assert.equal(message.type, "set-site-feature-enabled");
  assert.equal(message.enabled, true);
  assert.equal(message.scope, "host:localhost:5173");
  assert.equal(message.info.port, "5173");
  assert.equal(message.marker, null);
  assert.equal(resolution.scope, "system:a");
  assert.deepEqual(JSON.parse(sessionStorage.values.get(MARKER_STORAGE_KEY)), SYSTEM_A.marker);
});

test("selectSystem writes a manual marker and selectSystem(null) removes it", async () => {
  const sessionStorage = createSessionStorage();
  const manualB = { fallbackScope: "host:localhost:5173", marker: { id: "b", manual: true, name: "订单中心" }, scope: "system:b", system: { id: "b", name: "订单中心" } };
  const env = createEnv({
    respond(message) {
      if (message.type === "list-systems") return [{ id: "a", name: "客户管理" }, { id: "b", name: "订单中心" }, { name: "无 ID" }];
      if (message.type === "select-system") return message.systemId === "b" ? manualB : FALLBACK;
      return FALLBACK;
    },
    sessionStorage
  });
  await env.client.start();

  assert.deepEqual(await env.client.listSystems(), [{ id: "a", name: "客户管理" }, { id: "b", name: "订单中心" }]);
  const selected = await env.client.selectSystem("b");
  assert.equal(env.messages.at(-1).type, "select-system");
  assert.equal(env.messages.at(-1).systemId, "b");
  assert.equal(env.messages.at(-1).info.hostname, "localhost");
  assert.equal(selected.scope, "system:b");
  assert.deepEqual(JSON.parse(sessionStorage.values.get(MARKER_STORAGE_KEY)), { id: "b", manual: true, name: "订单中心" });

  const automatic = await env.client.selectSystem(null);
  assert.deepEqual(env.messages.at(-1), { info: env.messages.at(-1).info, systemId: null, type: "select-system" });
  assert.equal(automatic.scope, "host:localhost:5173");
  assert.equal(sessionStorage.values.has(MARKER_STORAGE_KEY), false);
});

test("listSystems returns an empty list when messaging fails", async () => {
  const env = createEnv({ respond() { throw new Error("offline"); } });
  assert.deepEqual(await env.client.listSystems(), []);
});

test("onChange returns an unsubscribe function", async () => {
  const env = createEnv({ isTopFrame: false, respond() { return null; } });
  await env.client.start();
  const changes = [];
  const unsubscribe = env.client.onChange(function (next) { changes.push(next.scope); });
  unsubscribe();
  env.dispatchRuntimeMessage({ resolution: SYSTEM_A, type: "page-scope-changed" });
  assert.deepEqual(changes, []);
});

test("the top frame re-resolves when the background asks for the page scope", async () => {
  const env = createEnv({ respond() { return SYSTEM_A; } });
  await env.client.start();
  assert.equal(env.messages.length, 1);

  env.dispatchRuntimeMessage({ type: "page-scope-changed", resolution: FALLBACK });
  env.dispatchRuntimeMessage({ type: "request-page-scope" });
  await flush();

  assert.deepEqual(env.messages.map(function (message) { return message.type; }), ["resolve-page-scope", "resolve-page-scope"]);
  // The top frame keeps its own resolution; page-scope-changed is for iframes only.
  assert.equal(env.client.getScope(), "system:a");
});

test("iframes ignore request-page-scope", async () => {
  const env = createEnv({ isTopFrame: false, respond() { return null; } });
  await env.client.start();
  env.dispatchRuntimeMessage({ type: "request-page-scope" });
  await flush();
  assert.deepEqual(env.messages.map(function (message) { return message.type; }), ["get-tab-scope"]);
});

test("a prerendering page resolves only after activation", async () => {
  const env = createEnv({ prerendering: true, respond() { return SYSTEM_A; } });
  let settled = false;
  const started = env.client.start().then(function (resolution) {
    settled = true;
    return resolution;
  });
  await flush();
  assert.equal(env.messages.length, 0);
  assert.equal(settled, false);
  // A background request during prerendering waits for activation as well.
  env.dispatchRuntimeMessage({ type: "request-page-scope" });
  await flush();
  assert.equal(env.messages.length, 0);

  env.document.prerendering = false;
  env.documentListeners.prerenderingchange();
  const resolution = await started;
  assert.equal(env.messages.length, 1);
  assert.equal(env.messages[0].type, "resolve-page-scope");
  assert.equal(resolution.scope, "system:a");
});

test("start never throws synchronously and falls back to the page's own scope", async () => {
  const env = createEnv({ respond() { return SYSTEM_A; }, windowListenerThrows: true });
  let started;
  assert.doesNotThrow(function () {
    started = env.client.start();
  });
  assert.deepEqual(await started, FALLBACK);
});

test("a failed manual switch restores the previous marker and resolves to null", async () => {
  const previous = { id: "a", manual: false, name: "客户管理" };
  const sessionStorage = createSessionStorage({ [MARKER_STORAGE_KEY]: JSON.stringify(previous) });
  const env = createEnv({
    respond(message) {
      if (message.type === "resolve-page-scope") return SYSTEM_A;
      return null;
    },
    sessionStorage
  });
  await env.client.start();

  const result = await env.client.selectSystem("b");

  assert.equal(result, null);
  assert.equal(env.messages.at(-1).type, "select-system");
  assert.deepEqual(JSON.parse(sessionStorage.values.get(MARKER_STORAGE_KEY)), previous);
  assert.equal(env.client.getScope(), "system:a");
});
