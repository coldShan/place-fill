import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const bootstrapApi = require("../extension/src/content-script-bootstrap.js");

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createHarness(options = {}) {
  const imported = [];
  const sent = [];
  const scopeListeners = [];
  const enabledByScope = { ...(options.enabledByScope || {}) };
  let scope = options.scope || "host:example.com";
  let failImports = options.failImports || 0;
  const scopeClient = {
    getScope: () => scope,
    onChange(listener) {
      scopeListeners.push(listener);
    },
    start: () => Promise.resolve()
  };
  const bootstrap = bootstrapApi.createContentBootstrap({
    importScript(path) {
      if (failImports > 0) {
        failImports -= 1;
        return Promise.reject(new Error("load failed"));
      }
      imported.push(path);
      return Promise.resolve();
    },
    scopeClient,
    scripts: ["a.js", "b.js", "c.js"],
    sendRuntimeMessage(message) {
      sent.push(message);
      return Promise.resolve({});
    },
    siteFeatureToggleApi: {
      isSiteFeatureEnabled: (value) => value === true,
      readSiteFeatureEnabled: (env) => Promise.resolve(enabledByScope[env.scope] === true)
    }
  });
  return {
    bootstrap,
    enabledByScope,
    imported,
    sent,
    changeScope(next) {
      scope = next;
      scopeListeners.forEach((listener) => listener());
    }
  };
}

test("bootstrap keeps the full runtime unloaded while the site is disabled", async () => {
  const harness = createHarness();
  await harness.bootstrap.start();
  await flush();
  assert.deepEqual(harness.imported, []);
  assert.equal(harness.bootstrap.isLoaded(), false);
});

test("bootstrap loads runtime scripts in order when the site is enabled", async () => {
  const harness = createHarness({ enabledByScope: { "host:example.com": true } });
  await harness.bootstrap.start();
  await flush();
  assert.deepEqual(harness.imported, ["a.js", "b.js", "c.js"]);
});

test("bootstrap queues the panel toggle until the runtime attaches, then replays it once", async () => {
  const harness = createHarness();
  await harness.bootstrap.start();
  harness.bootstrap.handleRuntimeMessage({ type: "toggle-test-data-panel" });
  harness.bootstrap.handleRuntimeMessage({ type: "show-backup-reminder" });
  await flush();
  assert.deepEqual(harness.imported, ["a.js", "b.js", "c.js"]);

  const handled = [];
  harness.bootstrap.attachRuntime((message) => handled.push(message.type));
  assert.deepEqual(handled, ["toggle-test-data-panel"]);

  // 运行时接管后由它自己的监听器处理，bootstrap 不再重复转发
  harness.bootstrap.handleRuntimeMessage({ type: "toggle-test-data-panel" });
  assert.deepEqual(handled, ["toggle-test-data-panel"]);
});

test("bootstrap ignores reminder messages on disabled sites", async () => {
  const harness = createHarness();
  await harness.bootstrap.start();
  harness.bootstrap.handleRuntimeMessage({ type: "show-backup-reminder" });
  harness.bootstrap.handleRuntimeMessage({ type: "request-page-scope" });
  await flush();
  assert.deepEqual(harness.imported, []);
});

test("bootstrap loads when the scope changes to an enabled system", async () => {
  const harness = createHarness({ enabledByScope: { "system:abc": true } });
  await harness.bootstrap.start();
  await flush();
  assert.deepEqual(harness.imported, []);
  harness.changeScope("system:abc");
  await flush();
  assert.deepEqual(harness.imported, ["a.js", "b.js", "c.js"]);
});

test("bootstrap loads when the toggle storage turns the current scope on", async () => {
  const harness = createHarness();
  await harness.bootstrap.start();
  harness.bootstrap.handleStorageChanged({ "ctdp.otherKey.v1": {} }, "local");
  await flush();
  assert.deepEqual(harness.imported, []);
  harness.enabledByScope["host:example.com"] = true;
  harness.bootstrap.handleStorageChanged({ "ctdp.siteFeatureEnabled.v1": {} }, "local");
  await flush();
  assert.deepEqual(harness.imported, ["a.js", "b.js", "c.js"]);
});

test("bootstrap syncs the context menu with the disabled state before loading", async () => {
  const harness = createHarness();
  await harness.bootstrap.start();
  harness.bootstrap.handleContextMenu();
  assert.deepEqual(harness.sent, [{ type: "sync-site-feature-context-menu", enabled: false }]);

  harness.bootstrap.attachRuntime(() => {});
  harness.bootstrap.handleContextMenu();
  assert.equal(harness.sent.length, 1);
});

test("bootstrap retries loading after a failed import", async () => {
  const harness = createHarness({ failImports: 1 });
  await harness.bootstrap.start();
  harness.bootstrap.handleRuntimeMessage({ type: "toggle-test-data-panel" });
  await flush();
  assert.deepEqual(harness.imported, []);
  harness.bootstrap.handleRuntimeMessage({ type: "toggle-test-data-panel" });
  await flush();
  assert.deepEqual(harness.imported, ["a.js", "b.js", "c.js"]);
  const handled = [];
  harness.bootstrap.attachRuntime((message) => handled.push(message.type));
  assert.deepEqual(handled, ["toggle-test-data-panel"]);
});
