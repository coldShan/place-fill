import test from "node:test";
import assert from "node:assert/strict";

import {
  buildSystemScope,
  classifyHost,
  decideScope,
  encodeHostname,
  getFallbackScope,
  isLegacyScopeKey,
  normalizeSessionMarker,
  parseHostScope,
  parseScopeKey,
  readPageInfo,
  type PageInfo,
  type SessionMarker,
  type SystemEnvironment,
  type SystemProfile
} from "../extension/src-ts/shared/system-scope";

let envCounter = 0;

function env(overrides: Partial<SystemEnvironment> = {}): SystemEnvironment {
  envCounter += 1;
  return {
    id: "env-" + envCounter,
    hostname: "localhost",
    port: "5173",
    query: {},
    lastPath: "",
    createdAt: 1,
    ...overrides
  };
}

function system(id: string, environments: SystemEnvironment[]): SystemProfile {
  return { id, name: id, environments, createdAt: 1, updatedAt: 1 };
}

function page(overrides: Partial<PageInfo> = {}): PageInfo {
  return {
    protocol: "http:",
    hostname: "localhost",
    port: "5173",
    query: {},
    lastPath: "",
    ...overrides
  };
}

test("classifyHost distinguishes local, ip, domain and none", () => {
  for (const host of ["localhost", "127.0.0.1", "[::1]", "0.0.0.0", "app.localhost"]) {
    assert.equal(classifyHost(host), "local", host);
  }
  for (const host of ["192.168.1.2", "10.0.0.5", "8.8.8.8", "[2001:db8::1]"]) {
    assert.equal(classifyHost(host), "ip", host);
  }
  assert.equal(classifyHost("test.crm.com"), "domain");
  assert.equal(classifyHost(""), "none");
});

test("encodeHostname lowercases and encodes IPv6", () => {
  assert.equal(encodeHostname("Test.CRM.com"), "test.crm.com");
  assert.equal(encodeHostname("[::1]"), "v6---1");
  assert.equal(encodeHostname("[2001:db8::1]"), "v6-2001-db8--1");
});

test("getFallbackScope keeps the port for every host and parseHostScope reverses it", () => {
  assert.equal(getFallbackScope({ protocol: "http:", hostname: "localhost", port: "5173" }), "host:localhost:5173");
  assert.equal(getFallbackScope({ protocol: "http:", hostname: "localhost", port: "" }), "host:localhost");
  assert.equal(getFallbackScope({ protocol: "http:", hostname: "192.168.1.2", port: "8080" }), "host:192.168.1.2:8080");
  assert.equal(getFallbackScope({ protocol: "https:", hostname: "Test.CRM.com", port: "8443" }), "host:test.crm.com:8443");
  assert.equal(getFallbackScope({ protocol: "file:", hostname: "", port: "" }), "file:local");
  assert.equal(getFallbackScope({ protocol: "http:", hostname: "[::1]", port: "3000" }), "host:v6---1:3000");
  assert.deepEqual(parseHostScope("host:192.168.1.2:8080"), { hostname: "192.168.1.2", port: "8080" });
  assert.deepEqual(parseHostScope("host:test.crm.com"), { hostname: "test.crm.com", port: "" });
  assert.deepEqual(parseHostScope("host:v6-2001-db8--1:3000"), { hostname: "[2001:db8::1]", port: "3000" });
  assert.equal(parseHostScope("system:abc"), null);
  assert.equal(parseHostScope("file:local"), null);
});

test("scope key helpers parse and classify keys", () => {
  assert.equal(buildSystemScope("abc"), "system:abc");
  assert.deepEqual(parseScopeKey("system:abc"), { kind: "system", value: "abc" });
  assert.deepEqual(parseScopeKey("host:localhost:5173"), { kind: "host", value: "localhost:5173" });
  assert.deepEqual(parseScopeKey("legacy:example.com"), { kind: "legacy", value: "example.com" });
  assert.deepEqual(parseScopeKey("file:local"), { kind: "file", value: "local" });
  assert.equal(parseScopeKey("file:///Users/x/form.html"), null);
  assert.equal(parseScopeKey("example.com"), null);
  assert.equal(parseScopeKey(""), null);
  assert.equal(isLegacyScopeKey("example.com"), true);
  assert.equal(isLegacyScopeKey("example.com/admin"), true);
  assert.equal(isLegacyScopeKey("host:example.com"), false);
  assert.equal(isLegacyScopeKey("system:abc"), false);
  assert.equal(isLegacyScopeKey("file:local"), false);
  assert.equal(isLegacyScopeKey("file:///Users/x/form.html"), true);
  assert.equal(isLegacyScopeKey(""), false);
});

test("readPageInfo keeps the identifying URL fields only", () => {
  assert.deepEqual(
    readPageInfo({ protocol: "https:", hostname: "Test.CRM.com", port: "", search: "?app=crm&token=x", pathname: "/a/b/login" }),
    { protocol: "https:", hostname: "test.crm.com", port: "", query: { app: "crm", token: "x" }, lastPath: "login" }
  );
  const root = readPageInfo({ protocol: "http:", hostname: "localhost", port: "5173", search: "", pathname: "/" });
  assert.equal(root.lastPath, "");
  assert.deepEqual(root.query, {});
});

test("normalizeSessionMarker validates shape", () => {
  assert.deepEqual(normalizeSessionMarker({ id: "a", name: "A" }), { id: "a", name: "A", manual: false });
  assert.deepEqual(normalizeSessionMarker({ id: "a", name: "A", manual: true }), { id: "a", name: "A", manual: true });
  assert.equal(normalizeSessionMarker(null), null);
  assert.equal(normalizeSessionMarker("x"), null);
  assert.equal(normalizeSessionMarker({ name: "A" }), null);
  assert.equal(normalizeSessionMarker({ id: "", name: "A" }), null);
});

function decide(systems: SystemProfile[], info: Partial<PageInfo>, marker: SessionMarker | null = null) {
  return decideScope({ systems, info: page(info), marker });
}

const NONE = { action: "fallback", candidateIds: [] };

function use(systemId: string) {
  return { action: "use", systemId };
}

test("decideScope separates systems by port on local and remote hosts alike", () => {
  for (const hostname of ["localhost", "192.168.1.10", "test.crm.com"]) {
    const systems = [
      system("CRM", [env({ hostname, port: "8080" })]),
      system("WMS", [env({ hostname, port: "8081" })])
    ];
    assert.deepEqual(decide(systems, { hostname, port: "8080" }), use("CRM"), hostname);
    assert.deepEqual(decide(systems, { hostname, port: "8081" }), use("WMS"), hostname);
    assert.deepEqual(decide(systems, { hostname, port: "8082" }), NONE, hostname);
    assert.deepEqual(decide(systems, { hostname, port: "" }), NONE, hostname);
  }
});

test("decideScope separates systems on one host by last path and query params", () => {
  const host = { hostname: "portal.test", port: "" };
  const systems = [
    system("CRM", [env({ ...host, lastPath: "crm" })]),
    system("WMS", [env({ ...host, lastPath: "wms" })]),
    system("OA", [env({ ...host, query: { app: "oa" } })])
  ];
  assert.deepEqual(decide(systems, { ...host, lastPath: "crm" }), use("CRM"));
  assert.deepEqual(decide(systems, { ...host, lastPath: "wms" }), use("WMS"));
  assert.deepEqual(decide(systems, { ...host, lastPath: "index", query: { app: "oa", t: "1" } }), use("OA"));
  assert.deepEqual(decide(systems, { ...host, lastPath: "index", query: { app: "hr" } }), NONE);
});

test("decideScope requires every filled field and prefers the environment with more conditions", () => {
  const systems = [
    system("PORTAL", [env()]),
    system("APP", [env({ query: { app: "a" } })]),
    system("APP-LOGIN", [env({ query: { app: "a" }, lastPath: "login" })])
  ];
  assert.deepEqual(decide(systems, { lastPath: "home" }), use("PORTAL"));
  assert.deepEqual(decide(systems, { query: { app: "a" } }), use("APP"));
  assert.deepEqual(decide(systems, { query: { app: "a" }, lastPath: "login" }), use("APP-LOGIN"));
  assert.deepEqual(decide(systems, { query: { app: "b" }, lastPath: "login" }), use("PORTAL"));
});

test("decideScope never guesses between systems with identical environments", () => {
  const systems = [system("A", [env(), env()]), system("B", [env()]), system("C", [env({ port: "8080" })])];
  assert.deepEqual(decide(systems, {}), { action: "fallback", candidateIds: ["A", "B"] });
  // The tab's marker (automatic or picked by the user) settles the tie.
  assert.deepEqual(decide(systems, {}, { id: "B", name: "B", manual: false }), use("B"));
  assert.deepEqual(decide(systems, {}, { id: "B", name: "B", manual: true }), use("B"));
});

test("decideScope treats an explicitly entered default port as the port-less URL", () => {
  const https = system("S", [env({ hostname: "a.com", port: "443" })]);
  assert.deepEqual(decide([https], { protocol: "https:", hostname: "a.com", port: "" }), use("S"));
  assert.deepEqual(decide([https], { protocol: "http:", hostname: "a.com", port: "" }), NONE);
});

test("decideScope keeps the marked system on later pages that lost the entry URL's path and params", () => {
  const host = { hostname: "portal.test", port: "" };
  const marker = { id: "CRM", name: "CRM", manual: false };
  const systems = [
    system("PORTAL", [env(host)]),
    system("CRM", [env({ ...host, lastPath: "crm", query: { app: "crm" } })]),
    system("WMS", [env({ ...host, lastPath: "wms" })])
  ];
  assert.deepEqual(decide(systems, { ...host, lastPath: "users" }, marker), use("CRM"));
  // Another system matching specifically takes over.
  assert.deepEqual(decide(systems, { ...host, lastPath: "wms" }, marker), use("WMS"));
  // A param with another value contradicts the marked system.
  assert.deepEqual(decide(systems, { ...host, query: { app: "hr" } }, marker), use("PORTAL"));
});

test("decideScope drops an automatic marker whose system no longer covers the host and port", () => {
  const systems = [system("CRM", [env({ hostname: "192.168.1.10", port: "8080" })])];
  const marker = { id: "CRM", name: "CRM", manual: false };
  assert.deepEqual(decide(systems, { hostname: "192.168.1.10", port: "8081" }, marker), NONE);
  // A manual pick is the user's correction and holds for the tab.
  assert.deepEqual(decide(systems, { hostname: "192.168.1.10", port: "8081" }, { ...marker, manual: true }), use("CRM"));
  assert.deepEqual(decide([], {}, { ...marker, manual: true }), NONE);
});

test("decideScope: hostless pages (file:) always fall back, even with a marker", () => {
  const systems = [system("A", [env()])];
  assert.deepEqual(decide(systems, { protocol: "file:", hostname: "", port: "" }, { id: "A", name: "A", manual: true }), NONE);
});
