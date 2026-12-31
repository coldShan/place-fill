export type HostKind = "local" | "ip" | "domain" | "none";
export type ScopeKind = "system" | "host" | "legacy" | "file";

export interface SystemEnvironment {
  id: string;
  hostname: string;
  port: string;
  query: Record<string, string>;
  lastPath: string;
  createdAt: number;
}

export interface SystemProfile {
  id: string;
  name: string;
  environments: SystemEnvironment[];
  createdAt: number;
  updatedAt: number;
}

export interface PageInfo {
  protocol: string;
  hostname: string;
  port: string;
  query: Record<string, string>;
  lastPath: string;
}

export interface SessionMarker {
  id: string;
  name: string;
  manual: boolean;
}

export type ScopeDecision =
  | { action: "use"; systemId: string }
  /** `candidateIds`: systems whose environments match equally well, so none of them is picked. */
  | { action: "fallback"; candidateIds: string[] };

/** Scope for pages without a hostname (file://); `file:local` keeps `scope::frame::fp` keys unambiguous. */
export const FILE_SCOPE = "file:local";

const SCOPE_PREFIXES = ["system:", "host:", "legacy:", "file:"] as const;
const IPV4_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"];

function normalizeHostname(hostname: string): string {
  return String(hostname || "").trim().toLowerCase();
}

export function classifyHost(hostname: string): HostKind {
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

export function encodeHostname(hostname: string): string {
  const host = normalizeHostname(hostname);
  if (host.indexOf(":") === -1 && host.charAt(0) !== "[") {
    return host;
  }
  const bare = host.replace(/^\[/, "").replace(/\]$/, "");
  return "v6-" + bare.replace(/:/g, "-");
}

/** Scope of a page no system covers: `host:<hostname>[:<port>]`, for local and remote hosts alike. */
export function getFallbackScope(info: Pick<PageInfo, "protocol" | "hostname" | "port">): string {
  if (classifyHost(info.hostname) === "none") {
    return FILE_SCOPE;
  }
  return "host:" + encodeHostname(info.hostname) + (info.port ? ":" + info.port : "");
}

/** Reverses `getFallbackScope` for `host:` scopes; null for every other scope. */
export function parseHostScope(scope: string): { hostname: string; port: string } | null {
  const parsed = parseScopeKey(scope);
  if (!parsed || parsed.kind !== "host" || !parsed.value) {
    return null;
  }
  // Encoded hostnames never contain ":", so the first one always starts the port.
  const colon = parsed.value.indexOf(":");
  const encoded = colon === -1 ? parsed.value : parsed.value.slice(0, colon);
  return {
    hostname: encoded.startsWith("v6-") ? "[" + encoded.slice(3).replace(/-/g, ":") + "]" : encoded,
    port: colon === -1 ? "" : parsed.value.slice(colon + 1)
  };
}

export function buildSystemScope(id: string): string {
  return "system:" + id;
}

export function parseScopeKey(scope: string): { kind: ScopeKind; value: string } | null {
  const text = String(scope || "");
  // `file://…` is a legacy page origin, not a `file:` scope.
  if (text.startsWith("file://")) return null;
  for (const prefix of SCOPE_PREFIXES) {
    if (text.startsWith(prefix)) {
      return { kind: prefix.slice(0, -1) as ScopeKind, value: text.slice(prefix.length) };
    }
  }
  return null;
}

export function isLegacyScopeKey(scope: string): boolean {
  const text = String(scope || "");
  return text !== "" && parseScopeKey(text) === null;
}

export function readPageInfo(loc: {
  protocol: string;
  hostname: string;
  port: string;
  search: string;
  pathname: string;
}): PageInfo {
  const query: Record<string, string> = {};
  new URLSearchParams(loc.search || "").forEach(function (value, key) {
    query[key] = value;
  });
  const segments = String(loc.pathname || "")
    .split("/")
    .filter(Boolean);
  return {
    protocol: loc.protocol,
    hostname: normalizeHostname(loc.hostname),
    port: loc.port || "",
    query,
    lastPath: segments.length ? (segments[segments.length - 1] as string) : ""
  };
}

export function normalizeSessionMarker(raw: unknown): SessionMarker | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const record = raw as Record<string, unknown>;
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

const DEFAULT_PORTS: Record<string, string> = { "http:": "80", "https:": "443" };

function isSameHostAndPort(environment: SystemEnvironment, info: PageInfo): boolean {
  if (encodeHostname(environment.hostname) !== encodeHostname(info.hostname)) {
    return false;
  }
  const port = environment.port || "";
  // location.port is "" on the protocol's default port, which users may still type explicitly.
  return port === (info.port || "") || (!info.port && port === DEFAULT_PORTS[info.protocol]);
}

function environmentMatches(environment: SystemEnvironment, info: PageInfo): boolean {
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

/** Same host and port, and no identifying param is present with a different value. */
function environmentCanContinue(environment: SystemEnvironment, info: PageInfo): boolean {
  const required = environment.query || {};
  return (
    isSameHostAndPort(environment, info) &&
    Object.keys(required).every(function (key) {
      return info.query[key] === undefined || info.query[key] === required[key];
    })
  );
}

/** Conditions an environment sets beyond hostname + port. */
function environmentConditionCount(environment: SystemEnvironment): number {
  return Object.keys(environment.query || {}).length + (environment.lastPath ? 1 : 0);
}

/** Systems whose best matching environment sets the most conditions; several entries mean a tie. */
function findBestEnvironmentMatches(systems: SystemProfile[], info: PageInfo): { systems: SystemProfile[]; conditions: number } {
  let best: SystemProfile[] = [];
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

/**
 * Picks the page's system from environment fields only: hostname, port, last path and query params.
 * The environment with the most conditions wins; a tie is never guessed.
 */
export function decideScope(input: {
  systems: SystemProfile[];
  info: PageInfo;
  marker: SessionMarker | null;
}): ScopeDecision {
  const { systems, info, marker } = input;
  if (classifyHost(info.hostname) === "none") {
    return { action: "fallback", candidateIds: [] };
  }
  const markerSystem = marker
    ? systems.find(function (item) {
        return item.id === marker.id;
      })
    : undefined;
  if (marker && markerSystem && marker.manual) {
    return { action: "use", systemId: markerSystem.id };
  }

  const match = findBestEnvironmentMatches(systems, info);
  // Identifying params and the last path are usually only on the entry URL. Later pages of the tab keep
  // the marked system while the URL does not contradict it, unless another one matches specifically.
  if (
    markerSystem &&
    markerSystem.environments.some(function (environment) {
      return environmentCanContinue(environment, info);
    }) &&
    (match.conditions < 1 || match.systems.length !== 1)
  ) {
    return { action: "use", systemId: markerSystem.id };
  }
  if (match.systems.length === 1) {
    return { action: "use", systemId: (match.systems[0] as SystemProfile).id };
  }
  return {
    action: "fallback",
    candidateIds: match.systems.map(function (item) {
      return item.id;
    })
  };
}
