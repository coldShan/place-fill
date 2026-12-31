import test from "node:test";
import assert from "node:assert/strict";

import {
  deleteSystem,
  moveScopeData,
  normalizeSystemProfile,
  readScopeEnabled,
  readSystems,
  resolvePageScope,
  saveSystem,
  validateSystem,
  writeScopeEnabled,
  writeSystems,
  SITE_FEATURE_STORAGE_KEY,
  SYSTEM_PROFILES_STORAGE_KEY
} from "../extension/src-ts/shared/system-registry";
import {
  FAVORITE_PROFILES_STORAGE_KEY,
  GENERATED_PROFILES_STORAGE_KEY,
  readFavoriteProfiles,
  readGeneratedProfiles
} from "../extension/src-ts/shared/data-records";
import type { PageInfo, SystemEnvironment, SystemProfile } from "../extension/src-ts/shared/system-scope";

const OVERRIDES_KEY = "ctdp.smartFillOverrides.v1";
const AI_MAPPINGS_KEY = "ctdp.aiFieldMappings.v1";

function createStorageArea(initialState: Record<string, unknown> = {}) {
  const state: Record<string, unknown> = { ...initialState };
  return {
    state,
    get(keys: string[] | string, callback: (result: Record<string, unknown>) => void) {
      const keyList = Array.isArray(keys) ? keys : [keys];
      callback(Object.fromEntries(keyList.map((key) => [key, state[key]])));
    },
    set(value: Record<string, unknown>, callback?: () => void) {
      Object.assign(state, value);
      if (callback) callback();
    }
  };
}

function createEnv(initialState: Record<string, unknown> = {}, ids: string[] = ["id1", "id2", "id3", "id4"]) {
  const storageArea = createStorageArea(initialState);
  let index = 0;
  return {
    storageArea,
    env: {
      storageArea,
      now: () => 5000,
      createId: () => ids[index++] || "id" + (index + 10)
    }
  };
}

function environment(hostname: string, port = "", extra: Partial<SystemEnvironment> = {}): SystemEnvironment {
  return { id: "env-" + hostname + port, hostname, port, query: {}, lastPath: "", createdAt: 1, ...extra };
}

function system(id: string, name: string, environments: SystemEnvironment[]): SystemProfile {
  return { id, name, environments, createdAt: 1, updatedAt: 1 };
}

function pageInfo(overrides: Partial<PageInfo> = {}): PageInfo {
  return {
    protocol: "http:",
    hostname: "localhost",
    port: "5173",
    query: {},
    lastPath: "",
    ...overrides
  };
}

function profile(index: number) {
  return {
    address: "地址" + index,
    bankCard: "6222" + index,
    account: "acc" + index,
    companyName: "公司" + index,
    creditCode: "code" + index,
    email: "u" + index + "@example.com",
    fullName: "用户" + index,
    idNumber: "id" + index,
    landline: "021" + index,
    mobile: "138" + index,
    postalCode: "2000" + index
  };
}

test("readScopeEnabled falls back to the legacy local-host default only without an own entry", async () => {
  const { env } = createEnv({ [SITE_FEATURE_STORAGE_KEY]: { "legacy:localhost": true } });
  assert.equal(await readScopeEnabled("host:localhost:5173", env), true);
  assert.equal(await readScopeEnabled("host:localhost", env), true);
  assert.equal(await readScopeEnabled("host:test.crm.com", env), false);
  assert.equal(await readScopeEnabled("system:abc", env), false);

  const own = createEnv({
    [SITE_FEATURE_STORAGE_KEY]: { "legacy:localhost": true, "host:localhost:5173": false }
  });
  assert.equal(await readScopeEnabled("host:localhost:5173", own.env), false);
  assert.equal(await readScopeEnabled("host:localhost:3000", own.env), true);
});

test("readScopeEnabled maps encoded IPv6 loopback scopes to the legacy [::1] default", async () => {
  const { env } = createEnv({ [SITE_FEATURE_STORAGE_KEY]: { "legacy:[::1]": true } });
  assert.equal(await readScopeEnabled("host:v6---1:5173", env), true);
  assert.equal(await readScopeEnabled("host:v6-2001-db8--1", env), false);
});

test("writeScopeEnabled stores the value under the scope key", async () => {
  const { env, storageArea } = createEnv();
  await writeScopeEnabled("host:a.com", true, env);
  assert.deepEqual(storageArea.state[SITE_FEATURE_STORAGE_KEY], { "host:a.com": true });
  assert.equal(await readScopeEnabled("host:a.com", env), true);
});

test("readSystems/writeSystems round trip and tolerate bad storage", async () => {
  const { env } = createEnv({ [SYSTEM_PROFILES_STORAGE_KEY]: "garbage" });
  assert.deepEqual(await readSystems(env), []);
  const systems = [system("s1", "A", [environment("a.com")])];
  await writeSystems(systems, env);
  assert.deepEqual(await readSystems(env), systems);
});

test("validateSystem compares all environment fields and only allows ties on local hosts", () => {
  const owner = system("a", "A", [environment("test.crm.com", "8080"), environment("localhost", "5173")]);
  assert.deepEqual(validateSystem(system("b", "B", [environment("test.crm.com", "8080")]), [owner]), {
    ok: false,
    message: "test.crm.com:8080 已属于系统「A」，请用端口、末端 path 或标识参数区分"
  });
  for (const distinct of [
    environment("test.crm.com", "9090"),
    environment("test.crm.com", "8080", { lastPath: "wms" }),
    environment("test.crm.com", "8080", { query: { app: "wms" } }),
    environment("localhost", "5173")
  ]) {
    assert.deepEqual(validateSystem(system("b", "B", [distinct]), [owner]), { ok: true });
  }
  // Param order does not make two environments different.
  const params = system("c", "C", [environment("p.com", "", { query: { a: "1", b: "2" } })]);
  assert.equal(validateSystem(system("d", "D", [environment("p.com", "", { query: { b: "2", a: "1" } })]), [params]).ok, false);
});

test("saveSystem refuses invalid lists without writing, and treats unknown ids as new", async () => {
  const { env, storageArea } = createEnv();
  const a = system("a", "A", [environment("test.crm.com")]);
  assert.deepEqual(await saveSystem(a, env), { ok: true });

  const before = JSON.stringify(storageArea.state[SYSTEM_PROFILES_STORAGE_KEY]);
  const result = await saveSystem(system("b", "B", [environment("test.crm.com")]), env);
  assert.equal(result.ok, false);
  assert.equal(result.message, "test.crm.com 已属于系统「A」，请用端口、末端 path 或标识参数区分");
  assert.deepEqual(await saveSystem(system("n", "  ", [environment("n.com")]), env), { ok: false, message: "请填写系统名称" });
  assert.equal(JSON.stringify(storageArea.state[SYSTEM_PROFILES_STORAGE_KEY]), before);

  const renamed = { ...a, name: "A2" };
  await saveSystem(renamed, env);
  const systems = await readSystems(env);
  assert.equal(systems.length, 1);
  assert.equal(systems[0]!.name, "A2");
  assert.equal(systems[0]!.updatedAt, 5000);

  await saveSystem(system("c", "C", [environment("c.com")]), env);
  assert.deepEqual((await readSystems(env)).map((item) => item.id), ["a", "c"]);
});

test("saveSystem adopts the fallback data of newly added environments only", async () => {
  const existing = system("A", "CRM", [environment("prod.crm.com")]);
  const { env, storageArea } = createEnv({
    [SYSTEM_PROFILES_STORAGE_KEY]: [existing],
    [SITE_FEATURE_STORAGE_KEY]: { "host:staging.crm.com": true },
    [FAVORITE_PROFILES_STORAGE_KEY]: {
      "host:staging.crm.com": [{ id: "f1", name: "常用", note: "", createdAt: "10", updatedAt: "10", profile: profile(1) }],
      "host:prod.crm.com": [{ id: "f2", name: "旧", note: "", createdAt: "10", updatedAt: "10", profile: profile(2) }]
    },
    [OVERRIDES_KEY]: { "host:staging.crm.com::top::fp1": "mobile" }
  });

  const result = await saveSystem({ ...existing, environments: existing.environments.concat([environment("staging.crm.com")]) }, env);
  assert.deepEqual(result, { ok: true });
  assert.equal((await readFavoriteProfiles("system:A", env)).length, 1);
  assert.equal((await readFavoriteProfiles("host:staging.crm.com", env)).length, 0);
  // The environment that was already part of the system is not re-adopted.
  assert.equal((await readFavoriteProfiles("host:prod.crm.com", env)).length, 1);
  assert.deepEqual(storageArea.state[OVERRIDES_KEY], { "system:A::top::fp1": "mobile" });
  assert.deepEqual(storageArea.state[SITE_FEATURE_STORAGE_KEY], { "system:A": true, "host:staging.crm.com": false });

  // A brand-new system adopts its local environment and pins the port's fallback switch off.
  const local = createEnv({
    [SITE_FEATURE_STORAGE_KEY]: { "legacy:localhost": true },
    [OVERRIDES_KEY]: { "host:localhost:5173::top::fp1": "email" }
  });
  await saveSystem(system("B", "后台", [environment("localhost", "5173")]), local.env);
  assert.deepEqual(local.storageArea.state[OVERRIDES_KEY], { "system:B::top::fp1": "email" });
  assert.deepEqual(local.storageArea.state[SITE_FEATURE_STORAGE_KEY], {
    "legacy:localhost": true,
    "system:B": true,
    "host:localhost:5173": false
  });

  // A rejected save moves nothing.
  const conflict = createEnv({
    [SYSTEM_PROFILES_STORAGE_KEY]: [existing],
    [OVERRIDES_KEY]: { "host:prod.crm.com::top::fp1": "mobile" }
  });
  assert.equal((await saveSystem(system("C", "C", [environment("prod.crm.com")]), conflict.env)).ok, false);
  assert.deepEqual(conflict.storageArea.state[OVERRIDES_KEY], { "host:prod.crm.com::top::fp1": "mobile" });
});

test("normalizeSystemProfile accepts stored-shape systems and rejects garbage", () => {
  const valid = system("A", "CRM", [environment("prod.crm.com")]);
  assert.deepEqual(normalizeSystemProfile(JSON.parse(JSON.stringify(valid))), valid);
  assert.equal(normalizeSystemProfile(null), null);
  assert.equal(normalizeSystemProfile({ name: "no id" }), null);
});

test("resolvePageScope never creates or extends systems, whatever the switch says", async () => {
  const systems = [system("a", "客户管理", [environment("crm.com")])];
  const { env, storageArea } = createEnv({
    [SYSTEM_PROFILES_STORAGE_KEY]: systems,
    [SITE_FEATURE_STORAGE_KEY]: { "host:localhost:5173": true }
  });
  const result = await resolvePageScope({ info: pageInfo(), marker: null }, env);
  assert.deepEqual(result, {
    scope: "host:localhost:5173",
    fallbackScope: "host:localhost:5173",
    system: null,
    marker: null,
    candidates: []
  });
  assert.deepEqual(storageArea.state[SYSTEM_PROFILES_STORAGE_KEY], systems);
  assert.deepEqual(storageArea.state[SITE_FEATURE_STORAGE_KEY], { "host:localhost:5173": true });
});

test("resolvePageScope returns the matched system with its marker and names tied systems", async () => {
  const { env } = createEnv({
    [SYSTEM_PROFILES_STORAGE_KEY]: [
      system("a", "客户管理", [environment("192.168.1.10", "8080"), environment("localhost", "5173")]),
      system("b", "仓储管理", [environment("192.168.1.10", "8081"), environment("localhost", "5173")])
    ]
  });
  assert.deepEqual(await resolvePageScope({ info: pageInfo({ hostname: "192.168.1.10", port: "8081" }), marker: null }, env), {
    scope: "system:b",
    fallbackScope: "host:192.168.1.10:8081",
    system: { id: "b", name: "仓储管理" },
    marker: { id: "b", name: "仓储管理", manual: false },
    candidates: []
  });
  const tie = await resolvePageScope({ info: pageInfo(), marker: null }, env);
  assert.equal(tie.scope, "host:localhost:5173");
  assert.deepEqual(tie.candidates, [{ id: "a", name: "客户管理" }, { id: "b", name: "仓储管理" }]);
});

test("remote ports each inherit the host's port-less legacy data once and then stay separate", async () => {
  const favorite = { id: "f1", name: "常用", note: "", createdAt: "10", updatedAt: "10", profile: profile(1) };
  const { env, storageArea } = createEnv({
    [SITE_FEATURE_STORAGE_KEY]: { "legacy:192.168.1.10": true },
    [FAVORITE_PROFILES_STORAGE_KEY]: { "legacy:192.168.1.10": [favorite] },
    [OVERRIDES_KEY]: { "legacy:192.168.1.10::top::fp1": "mobile" }
  });
  assert.equal(await readScopeEnabled("host:192.168.1.10:8080", env), true);
  const info = pageInfo({ hostname: "192.168.1.10", port: "8080" });
  await resolvePageScope({ info, marker: null }, env);
  assert.equal((await readFavoriteProfiles("host:192.168.1.10:8080", env)).length, 1);
  assert.equal((storageArea.state[OVERRIDES_KEY] as Record<string, string>)["host:192.168.1.10:8080::top::fp1"], "mobile");

  // Once inherited, the port keeps its own state: deleted data does not come back.
  storageArea.state[FAVORITE_PROFILES_STORAGE_KEY] = { "legacy:192.168.1.10": [favorite] };
  await writeScopeEnabled("host:192.168.1.10:8080", false, env);
  await resolvePageScope({ info, marker: null }, env);
  assert.equal((await readFavoriteProfiles("host:192.168.1.10:8080", env)).length, 0);
  assert.equal(await readScopeEnabled("host:192.168.1.10:8081", env), true);

  // Registering a port that was never visited adopts the inherited copy as well.
  await saveSystem(system("w", "仓储", [environment("192.168.1.10", "8081")]), env);
  assert.equal((await readFavoriteProfiles("system:w", env)).length, 1);
  assert.equal(await readScopeEnabled("system:w", env), true);
  assert.equal(await readScopeEnabled("host:192.168.1.10:8081", env), false);
});

test("sites without legacy data are resolved without any write", async () => {
  const { env, storageArea } = createEnv();
  await resolvePageScope({ info: pageInfo({ hostname: "example.com", port: "" }), marker: null }, env);
  assert.deepEqual(storageArea.state, {});
});

test("resolvePageScope keeps manual markers and ignores unknown ones", async () => {
  const { env } = createEnv({ [SYSTEM_PROFILES_STORAGE_KEY]: [system("a", "A", [environment("a.com")])] });
  const info = pageInfo({ hostname: "other.com", port: "" });
  const manual = await resolvePageScope({ info, marker: { id: "a", name: "A", manual: true } }, env);
  assert.deepEqual(manual.marker, { id: "a", name: "A", manual: true });
  assert.equal(manual.scope, "system:a");
  const stale = await resolvePageScope({ info, marker: { id: "gone", name: "x", manual: false } }, env);
  assert.equal(stale.marker, null);
  assert.equal(stale.system, null);
});

test("moveScopeData merges records, annotations, mappings and toggles into the target", async () => {
  const { env, storageArea } = createEnv({
    [SITE_FEATURE_STORAGE_KEY]: { "host:a.com": true, "host:b.com": false, "system:t": false },
    [OVERRIDES_KEY]: {
      "host:a.com::top::fp1": "mobile",
      "host:a.com::top::fp2": "email",
      "system:t::top::fp2": "fullName"
    },
    [AI_MAPPINGS_KEY]: { "host:a.com::top::fp9": { fieldKey: "email" } }
  });
  await moveScopeData("host:a.com", "system:t", env);
  assert.deepEqual(storageArea.state[OVERRIDES_KEY], {
    "system:t::top::fp1": "mobile",
    "system:t::top::fp2": "fullName"
  });
  assert.deepEqual(storageArea.state[AI_MAPPINGS_KEY], { "system:t::top::fp9": { fieldKey: "email" } });
  // target already has its own toggle entry, so it is kept; the source entry is removed
  assert.deepEqual(storageArea.state[SITE_FEATURE_STORAGE_KEY], { "host:b.com": false, "system:t": false });
});

test("deleteSystem moves data back to the target scope and drops the system and its toggle", async () => {
  const s1 = system("s1", "A", [environment("test.crm.com")]);
  const s2 = system("s2", "B", [environment("b.com")]);
  const { env, storageArea } = createEnv({
    [SYSTEM_PROFILES_STORAGE_KEY]: [s1, s2],
    [SITE_FEATURE_STORAGE_KEY]: { "host:test.crm.com": false, "system:s1": true, "system:s2": true },
    [FAVORITE_PROFILES_STORAGE_KEY]: {
      "system:s1": [{ id: "f1", name: "常用", note: "", createdAt: "10", updatedAt: "10", profile: profile(1) }]
    },
    [OVERRIDES_KEY]: { "system:s1::top::fp1": "mobile" }
  });
  await deleteSystem("s1", "host:test.crm.com", env);
  assert.deepEqual((await readSystems(env)).map((item) => item.id), ["s2"]);
  assert.equal((await readFavoriteProfiles("host:test.crm.com", env)).length, 1);
  assert.equal((await readFavoriteProfiles("system:s1", env)).length, 0);
  assert.deepEqual(storageArea.state[OVERRIDES_KEY], { "host:test.crm.com::top::fp1": "mobile" });
  assert.deepEqual(storageArea.state[SITE_FEATURE_STORAGE_KEY], { "host:test.crm.com": true, "system:s2": true });
});
