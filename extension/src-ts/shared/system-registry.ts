import { moveScopeRecords } from "./data-records";
import {
  buildSystemScope,
  classifyHost,
  decideScope,
  encodeHostname,
  getFallbackScope,
  parseHostScope,
  type PageInfo,
  type SessionMarker,
  type SystemEnvironment,
  type SystemProfile
} from "./system-scope";

export const SYSTEM_PROFILES_STORAGE_KEY = "ctdp.systemProfiles.v1";
export const SITE_FEATURE_STORAGE_KEY = "ctdp.siteFeatureEnabled.v1";

export const OVERRIDES_STORAGE_KEY = "ctdp.smartFillOverrides.v1";
export const AI_MAPPINGS_STORAGE_KEY = "ctdp.aiFieldMappings.v1";

interface StorageAreaLike {
  get(keys: string[] | string, callback: (result: Record<string, unknown>) => void): void;
  set(value: Record<string, unknown>, callback?: () => void): void;
}

export interface RegistryEnv {
  storageArea?: StorageAreaLike | null;
  now?: () => number;
  createId?: () => string;
}

export interface ScopeResolution {
  scope: string;
  fallbackScope: string;
  system: { id: string; name: string } | null;
  marker: SessionMarker | null;
  /** Systems with identical environments for this page; the user has to pick one. */
  candidates: { id: string; name: string }[];
}

function getStorageArea(env?: RegistryEnv): StorageAreaLike | null {
  if (env && Object.prototype.hasOwnProperty.call(env, "storageArea")) return env.storageArea || null;
  try {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
  } catch (_error) {}
  return null;
}

export function readStorageValue(env: RegistryEnv | undefined, key: string): Promise<unknown> {
  const storageArea = getStorageArea(env);
  if (!storageArea) return Promise.resolve(undefined);
  return new Promise(function (resolve) {
    storageArea.get([key], function (result) {
      resolve(result ? result[key] : undefined);
    });
  });
}

export function writeStorageValue(env: RegistryEnv | undefined, key: string, value: unknown): Promise<void> {
  const storageArea = getStorageArea(env);
  if (!storageArea) return Promise.resolve();
  return new Promise(function (resolve) {
    storageArea.set({ [key]: value }, function () {
      resolve();
    });
  });
}

function currentTime(env?: RegistryEnv): number {
  return env && typeof env.now === "function" ? env.now() : Date.now();
}

export function generateId(env?: RegistryEnv): string {
  if (env && typeof env.createId === "function") return env.createId();
  let raw = "";
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") raw = crypto.randomUUID();
  } catch (_error) {}
  if (!raw) raw = Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function normalizeEnvironment(raw: unknown): SystemEnvironment | null {
  const record = asRecord(raw);
  const hostname = text(record.hostname).trim().toLowerCase();
  if (!hostname) return null;
  const query: Record<string, string> = {};
  Object.entries(asRecord(record.query)).forEach(function ([key, value]) {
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

export function normalizeSystemProfile(raw: unknown): SystemProfile | null {
  const record = asRecord(raw);
  const id = text(record.id).trim();
  if (!id) return null;
  return {
    id,
    name: text(record.name),
    environments: (Array.isArray(record.environments) ? record.environments : [])
      .map(normalizeEnvironment)
      .filter(function (item): item is SystemEnvironment {
        return item !== null;
      }),
    createdAt: Number(record.createdAt) || 0,
    updatedAt: Number(record.updatedAt) || 0
  };
}

export async function readSystems(env?: RegistryEnv): Promise<SystemProfile[]> {
  const stored = await readStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY);
  if (!Array.isArray(stored)) return [];
  return stored.map(normalizeSystemProfile).filter(function (item): item is SystemProfile {
    return item !== null;
  });
}

export async function writeSystems(systems: SystemProfile[], env?: RegistryEnv): Promise<void> {
  await writeStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY, systems);
}

function environmentKey(environment: SystemEnvironment): string {
  const query = Object.keys(environment.query)
    .sort()
    .map(function (key) {
      return [key, environment.query[key]];
    });
  return JSON.stringify([encodeHostname(environment.hostname), environment.port, environment.lastPath, query]);
}

/**
 * Checks a system before it is saved. Two systems may not share an identical environment, except on local
 * hosts: different projects take turns on the same local port, and such a tie is left to the user.
 */
export function validateSystem(
  system: SystemProfile,
  others: SystemProfile[]
): { ok: true } | { ok: false; message: string } {
  if (!system.name.trim()) return { ok: false, message: "请填写系统名称" };
  for (const environment of system.environments) {
    if (classifyHost(environment.hostname) === "local") continue;
    const key = environmentKey(environment);
    const owner = others.find(function (item) {
      return item.environments.some(function (candidate) {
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

function environmentFallbackScope(environment: SystemEnvironment): string {
  return getFallbackScope({ protocol: "", hostname: environment.hostname, port: environment.port });
}

/**
 * Saves a system (new or edited). Every environment that was not part of the stored system adopts
 * its fallback scope's data.
 */
export async function saveSystem(system: SystemProfile, env?: RegistryEnv): Promise<{ ok: boolean; message?: string }> {
  const systems = await readSystems(env);
  const index = systems.findIndex(function (item) {
    return item.id === system.id;
  });
  const previousScopes = (index === -1 ? [] : (systems[index] as SystemProfile).environments).map(environmentFallbackScope);
  const others = systems.filter(function (item) {
    return item.id !== system.id;
  });
  const verdict = validateSystem(system, others);
  if (!verdict.ok) return { ok: false, message: verdict.message };

  const next = { ...system, updatedAt: currentTime(env) };
  if (index === -1) systems.push(next);
  else systems[index] = next;
  await writeSystems(systems, env);
  const adopted: string[] = [];
  for (const environment of system.environments) {
    const fallbackScope = environmentFallbackScope(environment);
    if (previousScopes.indexOf(fallbackScope) !== -1 || adopted.indexOf(fallbackScope) !== -1) continue;
    adopted.push(fallbackScope);
    await adoptFallbackScope(fallbackScope, system.id, env);
  }
  return { ok: true };
}

export function recordHasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

async function moveKeyPrefix(
  storageKey: string,
  fromScope: string,
  toScope: string,
  env: RegistryEnv | undefined,
  keepSource: boolean
): Promise<void> {
  const stored = asRecord(await readStorageValue(env, storageKey));
  const fromPrefix = fromScope + "::";
  const toPrefix = toScope + "::";
  const next: Record<string, unknown> = {};
  const moved: Record<string, unknown> = {};
  let changed = false;
  Object.keys(stored).forEach(function (key) {
    if (key.startsWith(fromPrefix)) {
      moved[toPrefix + key.slice(fromPrefix.length)] = stored[key];
      changed = true;
      if (!keepSource) return;
    }
    next[key] = stored[key];
  });
  if (!changed) return;
  Object.keys(moved).forEach(function (key) {
    if (!recordHasOwn(next, key)) next[key] = moved[key];
  });
  await writeStorageValue(env, storageKey, next);
}

async function moveToggle(
  fromScope: string,
  toScope: string,
  env: RegistryEnv | undefined,
  keepSource: boolean
): Promise<void> {
  const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
  if (!recordHasOwn(stored, fromScope)) return;
  const next = { ...stored };
  if (!recordHasOwn(next, toScope)) next[toScope] = stored[fromScope];
  if (!keepSource) delete next[fromScope];
  await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
}

/** Merges one scope's data into another; existing target entries win. `keepSource` copies instead. */
export async function moveScopeData(
  fromScope: string,
  toScope: string,
  env?: RegistryEnv,
  keepSource = false
): Promise<void> {
  if (!fromScope || !toScope || fromScope === toScope) return;
  await moveScopeRecords(fromScope, toScope, env, keepSource);
  await moveKeyPrefix(OVERRIDES_STORAGE_KEY, fromScope, toScope, env, keepSource);
  await moveKeyPrefix(AI_MAPPINGS_STORAGE_KEY, fromScope, toScope, env, keepSource);
  await moveToggle(fromScope, toScope, env, keepSource);
}

export async function deleteSystem(id: string, targetScope: string, env?: RegistryEnv): Promise<void> {
  const systemScope = buildSystemScope(id);
  const enabled = await readScopeEnabled(systemScope, env);
  await moveScopeData(systemScope, targetScope, env);
  // The target's own switch was pinned off when the system adopted it; an enabled system stays enabled.
  if (enabled) await writeScopeEnabled(targetScope, true, env);
  const systems = await readSystems(env);
  await writeSystems(
    systems.filter(function (item) {
      return item.id !== id;
    }),
    env
  );
}

/**
 * Scope holding a host's data from before fallback scopes carried a port (`legacy:<hostname>`), for a
 * `host:<hostname>[:port]` scope; "" for other scopes. Mirrored in site-feature-toggle.js.
 */
export function legacyKeyForFallbackScope(scope: string): string {
  const host = parseHostScope(scope);
  if (!host) return "";
  return "legacy:" + (classifyHost(host.hostname) === "local" ? host.hostname : encodeHostname(host.hostname));
}

/**
 * Gives a remote host:port scope its own copy of the host's port-less legacy data on first use; the
 * scope's own switch entry marks it as done. Local hosts are skipped: their old data mixes unrelated
 * projects, so only the switch default carries over (see readScopeEnabled).
 */
async function inheritLegacyHostData(fallbackScope: string, env?: RegistryEnv): Promise<void> {
  const host = parseHostScope(fallbackScope);
  if (!host || classifyHost(host.hostname) === "local") return;
  const legacyKey = legacyKeyForFallbackScope(fallbackScope);
  const toggles = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
  if (recordHasOwn(toggles, fallbackScope) || !recordHasOwn(toggles, legacyKey)) return;
  await moveScopeData(legacyKey, fallbackScope, env, true);
}

export async function readScopeEnabled(scope: string, env?: RegistryEnv): Promise<boolean> {
  const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
  if (recordHasOwn(stored, scope)) return stored[scope] === true;
  const legacyKey = legacyKeyForFallbackScope(scope);
  return legacyKey ? stored[legacyKey] === true : false;
}

export async function writeScopeEnabled(scope: string, enabled: boolean, env?: RegistryEnv): Promise<void> {
  const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
  await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, { ...stored, [scope]: enabled });
}

/**
 * Moves a fallback scope's data into a system and makes sure the system scope carries the effective
 * switch value (which may only have come from the legacy default). The fallback switch is then pinned
 * off, so the legacy data and default apply only once per host and port.
 */
async function adoptFallbackScope(fallbackScope: string, systemId: string, env?: RegistryEnv): Promise<void> {
  const systemScope = buildSystemScope(systemId);
  await inheritLegacyHostData(fallbackScope, env);
  const enabled = await readScopeEnabled(fallbackScope, env);
  await moveScopeData(fallbackScope, systemScope, env);
  const stored = asRecord(await readStorageValue(env, SITE_FEATURE_STORAGE_KEY));
  const next = { ...stored };
  if (!recordHasOwn(next, systemScope)) next[systemScope] = enabled;
  next[fallbackScope] = false;
  await writeStorageValue(env, SITE_FEATURE_STORAGE_KEY, next);
}

/** Resolves a page to its system or fallback scope. Systems are only ever created by the user. */
export async function resolvePageScope(
  input: { info: PageInfo; marker: SessionMarker | null },
  env?: RegistryEnv
): Promise<ScopeResolution> {
  const { info, marker } = input;
  const fallbackScope = getFallbackScope(info);
  const systems = await readSystems(env);
  const decision = decideScope({ systems, info, marker });

  if (decision.action === "fallback") {
    await inheritLegacyHostData(fallbackScope, env);
    const candidates = systems
      .filter(function (item) {
        return decision.candidateIds.indexOf(item.id) !== -1;
      })
      .map(function (item) {
        return { id: item.id, name: item.name };
      });
    return { scope: fallbackScope, fallbackScope, system: null, marker: null, candidates };
  }

  const target = systems.find(function (item) {
    return item.id === decision.systemId;
  }) as SystemProfile;
  return {
    scope: buildSystemScope(target.id),
    fallbackScope,
    system: { id: target.id, name: target.name },
    marker: { id: target.id, name: target.name, manual: !!marker && marker.manual && marker.id === target.id },
    candidates: []
  };
}
