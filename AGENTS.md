# AGENTS.md

## Scope

- This file applies to the current repository root.
- Keep changes limited to this directory unless the task explicitly requires otherwise.

## Project Overview

- `place-fill` is a Chrome Manifest V3 extension for generating Chinese-standard test data for QA, regression testing, and demo recording.
- Current manifest version: `0.9.9` (source: `extension/manifest.json`).
- The runtime combines plain JavaScript under `extension/src/` with committed bundles generated from `extension/src-ts/`.
- Chrome loads content scripts from `extension/manifest.json`; the data manager page is `extension/data-manager.html`, which loads generated assets through a versioned loader.
- There is no build step for plain JS: Chrome executes committed files directly, so `extension/generated/` must always be committed in sync with `extension/src-ts/`.

## Repo Layout

- `extension/`: Chrome Manifest V3 extension source (the only directory shipped in release zips)
- `extension/background.js`: service worker; must stay at the extension root
- `extension/src/`: plain-JS extension modules, the Shadow DOM UI stylesheet (`sidepanel.css`), the global page-input focus stylesheet (`page-focus.css`), the data manager theme (`theme.css`), and extension-page scripts
- `extension/generated/`: committed Vite output (`data-manager.js`, `data-manager.css`, `data-manager-bridge.js`, `data-records-api.js`, `offline-form-snapshot-api.js`, `system-scope-api.js`)
- `extension/src-ts/shared/`: shared TypeScript logic (data records, data-manager routing, field meta, offline form snapshots, `system-scope.ts` scope keys and environment-based identification, `system-registry.ts` system profile registry, `scope-migration.ts` legacy-data migration)
- `extension/src-ts/bridges/`: IIFE entry points that expose shared TypeScript logic as globals (`system-scope-global.ts` exposes `ChromeTestDataSystemScope`)
- `extension/src-ts/pages/data-manager/`: data manager page (Preact + TSX) — `main.tsx` entry, `app.tsx` page state, `components/` feature components, `ui/` interface layer (buttons, inputs, dialogs, icons, toast), `state/` hooks, `lib/` pure helpers, and `style.css`
- `extension/*.html`: extension pages — `data-manager.html`, `ai-permission.html` (AI host permission grant), `local-annotation-permission.html` (local directory backup grant)
- `extension/assets/`: Lucide icons (`icons/lucide/`) and app icons (`app-icons/`)
- `extension/scripts/`: icon, version-sync, packaging, and release scripts
- `scripts/build-extension.mjs`: Vite build driver for all `extension/generated/` outputs
- `assets/`: README images and logo sources (not shipped)
- `mock-form/`: local manual verification pages (`index.html`, `element-ui-demo.html`, `element-plus-demo.html`)
- `tests/`: `*.test.mjs` (node:test) and `*.test.ts` (tsx) tests; `tests/helpers/panel-harness.mjs` mounts the real panel and smart-fill controllers, and `tests/helpers/data-manager-harness.mjs` the built data manager page, in happy-dom (dev dependency) for DOM behaviour tests
- `releases/`: local release artifacts output directory
- `nodata.png`: default PNG carrier prepended to each release zip to create `releases/place-fill.png`
- `*.zip`: exported delivery artifacts, kept local and ignored by Git
- `task_plan.md`, `findings.md`, `progress.md`: planning artifacts, kept local and ignored by Git

## Commands

```bash
# Build all committed assets under extension/generated/
pnpm build

# Rebuild generated assets while watching TypeScript sources
pnpm build:watch

# Check background and extension/src JavaScript syntax
pnpm check

# Type-check TypeScript sources and tests
pnpm typecheck

# Run all tests (JS + TS)
pnpm test

# Run only plain-JS tests (node --test tests/*.test.mjs)
pnpm run test:js

# Run only TypeScript tests (tsx --test tests/*.test.ts)
pnpm run test:ts

# Run a single test file
node --test tests/smart-fill.test.mjs

# Sync Lucide icons
node extension/scripts/localize-icons.mjs

# Force refresh Lucide icons
node extension/scripts/localize-icons.mjs --force

# Sync README and AGENTS.md version references to manifest.json
node extension/scripts/sync-readme-version.mjs

# Package release zip (optional --carrier PNG for the disguised image; defaults to nodata.png)
node extension/scripts/package-release.mjs --carrier /tmp/place-fill-update.png

# Publish with manually authored notes; this commits, tags, pushes, and creates a GitHub Release
pnpm release <version> --notes-file /tmp/place-fill-release-notes.md --carrier /tmp/place-fill-update.png

# Verify the current manifest version and its release artifacts (optional --carrier for an exact carrier match)
pnpm release:verify --carrier /tmp/place-fill-update.png
```

## Working Rules

- Update `README.md` when paths, commands, or feature descriptions change.
- Do not reintroduce references to the removed `plugin-extension/` folder; use `extension/`.
- Prefer small, direct edits and keep documentation aligned with the current directory structure.
- Keep changes consistent with the repository's mixed plain-JS/TypeScript MV3 architecture and existing module patterns.
- Run `pnpm build` after changing `extension/src-ts/`, and include the matching `extension/generated/` changes.
- Do not edit `extension/generated/` by hand.
- Do not install or download dependencies or assets without explicit user approval.

## Branch Roles

- `main` owns all functionality and the default look. Make every functional change here first, including data manager pages, shared logic and their tests.
- `feat/animal-island-ui` is the Animal Island look on top of `main` and changes nothing else. It may only differ in:
  - `extension/src-ts/pages/data-manager/ui/` component implementations and `ui/README.md` (never `ui/types.ts` or `ui/index.ts`), and `style.css` next to it
  - `tests/data-manager-ui-layer.test.mjs` and `mock-form/index.html`
  - the UI library dependencies (`package.json`, `pnpm-lock.yaml`) and their build setup (`tsconfig.json`, `scripts/build-extension.mjs`)
  - the matching `extension/generated/data-manager.*` output and the few README.md / AGENTS.md lines that describe the look
- If a change on `feat/animal-island-ui` needs anything outside that list, make it on `main` and sync it over.
- Sync in one direction: merge `main` into `feat/animal-island-ui`. Do not merge it back into `main` unless the user explicitly asks.
- When syncing:
  - Resolve page, logic and test conflicts in favour of `main`; let `pnpm install` merge a conflicted `pnpm-lock.yaml`, and rebuild conflicted `extension/generated/` files with `pnpm build` instead of editing them.
  - If `main` changed `ui/` or `style.css`, port the change to the Animal Island implementation in the same merge. Type checking does not report an ignored new prop, or a new component that arrives with the default look.
  - Run `pnpm build`, `pnpm typecheck` and `pnpm test`, then confirm with `git diff --stat main` that only the files listed above differ.

## Architecture

- Chrome injects the content-script bootstrap from `extension/manifest.json`; the rest of the content-script runtime is loaded on demand (see Content Script Load Order).
- Plain-JS modules under `extension/src/` use IIFE wrappers; shared modules expose `ChromeTestData*` globals for browser use and CommonJS exports for Node.js tests.
- TypeScript is bundled by `scripts/build-extension.mjs` (Vite library mode) into `extension/generated/`, targeting `chrome109` without minification or source maps. The build clears `extension/generated/` first.
- The data manager page is written in Preact TSX (`jsxImportSource: "preact"` in both the Vite build and `tsconfig.json`). `preact`, `animal-island-ui`, `naive-icons` and `classnames` are bundled into `generated/data-manager.*` (React is aliased to `preact/compat`; never add it); the IIFE bridges stay framework-free.
- `extension/data-manager.html` only loads `src/data-manager-loader.js`. The loader fetches `src/theme.css`, `generated/data-manager.css`, `src/icon-assets.js`, `src/generators.js` (field generators and validators), and `generated/data-manager.js` with `cache: "no-store"`, then attaches or imports each with `?v=<content hash>` (falling back to the manifest version). Chrome derives extension-file ETags from modification time only, so overwriting the extension folder or repackaging the same version could otherwise serve stale assets. Keep the loader stable; add new page assets to its asset list rather than to the HTML. The app mounts into `#app`.
- Data manager pages build every control from `pages/data-manager/ui/` (imported through `ui/index.ts`; props are defined in `ui/types.ts`). Never write control classes, form inputs or component-library imports in `app.tsx`, `components/` or `state/`: a visual redesign must only touch `ui/`, `style.css`, `tests/data-manager-ui-layer.test.mjs` and the build dependencies it needs. See `ui/README.md` for the current implementation.
- Keep data manager logic that does not touch the DOM in `pages/data-manager/lib/` so it stays testable with `tsx --test` (see `tests/data-manager-lib.test.ts`); `tests/data-manager-page-ui.test.mjs` guards page structure and the `ui/` boundary, `tests/data-manager-ui-layer.test.mjs` guards the current visual implementation, and `tests/data-manager-dom.test.mjs` operates the built page by visible text through `tests/helpers/data-manager-harness.mjs`.
- Generated IIFE bridges expose shared TypeScript logic to content scripts and the background worker.
- `background.js` runs as the extension service worker (context menus, action click, backup reminder alarms, GitHub update check, data-manager bridge, opening permission pages, system identification and legacy-data migration).
- Content scripts run in all frames (`all_frames: true`) at `document_idle` on `<all_urls>`.
- Permissions: `alarms`, `clipboardWrite`, `contextMenus`, `storage`; host access is limited to `https://api.github.com/*`, and AI endpoints are requested at runtime through `optional_host_permissions` from `ai-permission.html`.

### Module Pattern

```javascript
(function (rootScope) {
  "use strict";
  // ...
  rootScope.ChromeTestData{ModuleName} = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
```

### Content Script Load Order

Chrome injects only a small bootstrap into every frame (`manifest.json` `content_scripts`):

1. `generated/system-scope-api.js`: scope keys, system identification, registry and legacy migration helpers
2. `site-feature-toggle.js`: per-system smart-fill toggle
3. `content-script-scope.js`: page scope resolution (sessionStorage `ctdp.system` marker, URL-change watching, background queries and pushes)
4. `content-script-bootstrap.js`: resolves the scope, reads the toggle, and loads the full runtime on demand

`content-script-bootstrap.js` loads the runtime with `import(chrome.runtime.getURL(path))`, one script at a time in the order of its `RUNTIME_SCRIPTS` list, when the current scope is enabled (at start, after a scope change, or when `ctdp.siteFeatureEnabled.v1` changes) or when a UI message arrives (`toggle-test-data-panel`, `add-current-page-to-favorites`, annotation menu messages). Those messages are queued and replayed once `content-script.js` calls `attachRuntime`. Before the runtime loads, the bootstrap also syncs the context menu on right-click. Every runtime script must stay listed in the `web_accessible_resources` entry next to `src/sidepanel.css` (`tests/manifest.test.mjs` checks this). Runtime scripts run as dynamically imported modules, so they must expose globals through `globalThis` (the IIFE pattern above), never through top-level `var`.

`RUNTIME_SCRIPTS` order:

1. `field-meta.js`: field definitions
2. `ai-recognition.js`: AI recognition configuration and request helpers
3. `generators.js`: test data generators
4. `panel-state.js`: panel expand/collapse state
5. `editable-target.js`: editable target detection
6. `element-form-control.js`: Element UI and Element Plus form adapters
7. `icon-assets.js`: icon path mapping
8. `generated/offline-form-snapshot-api.js`: shared offline snapshot helpers
9. `smart-fill.js`: field recognition and manual annotation storage
10. `ai-form-snapshot.js`: sanitized form snapshot orchestration
11. `storage-mirror.js`: shared full-backup data shape and IndexedDB mirror helpers
12. `generated/data-records-api.js`: shared data-record helpers
13. `shadow-mount.js`: closed Shadow DOM hosts (`<ctdp-host>`) for the panel and floating UI
14. `page-form-fill.js`: page form collection for one-click fill and favorites (fill targets, fallback values, sensitive-control filtering)
15. `content-script-panel.js`: side panel controller
16. `content-script-smartfill.js`: floating fill UI near inputs
17. `content-script.js`: top-level orchestrator (reuses the bootstrap's scope client through `ChromeTestDataContentBootstrapContext`)

### Background Worker Load Order

`extension/background.js` imports these scripts in order through `importScripts` (paths resolve relative to the worker file):

1. `src/field-meta.js`
2. `generated/system-scope-api.js`
3. `src/site-feature-toggle.js`
4. `src/ai-recognition.js`
5. `src/smart-fill.js`
6. `src/storage-mirror.js`
7. `src/extension-update.js` (GitHub latest-release check and the repository-only update URL whitelist)
8. `src/local-annotation-file.js` (only on Chrome `122+`)
9. `generated/data-manager-bridge.js`

When adding a background dependency, keep this list, `tests/background-runtime.test.mjs`, and Chrome 109 compatibility in mind.

The background worker owns system identification:

- Message handlers: `resolve-page-scope` (top-frame identification), `get-tab-scope` (iframe lookup), `set-site-feature-enabled` (toggle only; never creates a system), `select-system` (manual switch), and `list-systems`. `resolve-page-scope`, `set-site-feature-enabled` and `select-system` accept only top-frame senders (`frameId === 0`).
- Registry edits from the data manager page go through `save-system` and `delete-system` (accepted only from extension pages); the page never calls the registry writers directly. After either one, background sends `request-page-scope` to every tab with a recorded scope so open pages pick up the change.
- When a tab finishes loading (`tabs.onUpdated` status `complete`) without a fresh tab scope, background sends `request-page-scope` to frame 0 and the top-frame client resolves again. Prerendered pages resolve only after `prerenderingchange`.
- Per-tab scope results live in `chrome.storage.session` under `ctdp.tabScopes` (accessed only from background; content scripts go through messages) and are cleaned up on `tabs.onRemoved`.
- Every read-modify-write of the system registry or scoped data goes through one serialized queue (`enqueueRegistryTask`), so concurrent messages cannot overwrite each other.
- Legacy URL-keyed data is migrated by an idempotent routine on every service-worker start and again whenever a changed `chrome.storage` value still contains legacy-shaped keys (checked with `hasLegacyScopeData`, for example after a backup restore).

### Extension Pages

- `data-manager.html`: per-scope favorites and generated-history management (Preact TSX, `generated/data-manager.js`): search, per-field copy, detail drawer editing, copying favorites to other scopes (typed hosts are mapped to their owning system), favorites JSON import/export, and live refresh through `chrome.storage.onChanged`. It also hosts the 「系统标注」 tab: list and search systems (name, environment fields), click a row to open its editor directly (everything except the ID is editable; the name is required), add a system manually, delete a system (the dialog lets the user pick which environment's fallback scope receives its data), and deep-link with `?view=systems&system=<id>`. `system=new` opens the editor for a new system with the hostname and port of `scope` prefilled and the name left blank.
- The side panel (`content-script-panel.js`) shows a current-system row (`当前系统：<name>`, `未识别（<fallback scope>）`, or the names of the tied systems), a 「管理系统」 link to the 系统标注 tab (「登记系统」 on unrecognized pages with a host), and, once any system exists, a 「切换系统」 select (manual switch for the current tab, on every host).
- `ai-permission.html` + `src/ai-permission-page.js`: requests optional host permission for the configured AI endpoint origin.
- `local-annotation-permission.html` + `src/local-annotation-permission-page.js`: picks and grants the persistent backup directory (Chrome `122+`), using `storage-mirror.js` and `local-annotation-file.js`. With `?mode=change` (opened from the panel's 「更换目录」 button) it always shows the picker and calls `changeDirectory`, which keeps the previous folder and auto-backup state if the switch fails.

### Storage Isolation

- All persistent state lives in `chrome.storage.local` under versioned `ctdp.*.v1` keys.
- Configuration is isolated by business system, not by URL. Site feature toggles (`ctdp.siteFeatureEnabled.v1`), favorites, generated history, manual field annotations (`ctdp.smartFillOverrides.v1`, keyed `<scope>::<frame>::<fingerprint>`) and AI field mappings (`ctdp.aiFieldMappings.v1`) all use the same scope key. Toggles default to disabled until the user enables smart-fill and right-click annotation.
- Scope key: `system:<id>` when the page is identified as a system. Otherwise a fallback: `host:<hostname>[:<port>]` for local hosts, IPs and domains alike (`location.port`, so default ports are omitted; IPv6 hostnames are encoded as `v6-…`), and `file:local` for hostless pages such as `file://`.
- Systems live in `ctdp.systemProfiles.v1` (listed in `STORAGE_KEYS`, so it is part of full backup). Each system has an immutable ID, a user-given name and environments (hostname, port, optional last path, optional identifying query params). A profile carries no enabled flag: enablement lives in `ctdp.siteFeatureEnabled.v1` under `system:<id>`, and the data manager derives 「已停用」 from that map. Never store or export full query strings; only user-entered identifying params.
- Identification uses environment fields only and is the same for every host; never use the page title, and never create, name or extend a system automatically. An environment matches when hostname, port and every filled optional field equal the page's; the environment with the most filled fields wins. Systems that tie are not guessed: the page stays on its fallback scope and `candidates` lists them for the panel's 「切换系统」. `saveSystem` requires a name and rejects an environment identical to another system's, except on local hosts, where projects take turns on one port.
- Identification runs in the top frame only, on load, on URL changes (Navigation API `currententrychange`, compared by the environment fields) and on `request-page-scope`. The page `sessionStorage` marker `ctdp.system` (the only page storage key the extension writes) carries the system to later pages of the tab whose URL lost the entry path or params: an automatic marker applies while its system still covers the hostname and port and no identifying param contradicts it, and yields to another system that matches on path or params. A manual marker (「切换系统」) always wins while its system exists. iframes ask background for the tab's scope.
- Unregistered pages work on their fallback scope (toggle, favorites, history, annotations). Saving a system moves the fallback scope data and toggle of its newly added environments into it and pins the fallback toggle to an explicit `false`; deleting a system moves them back.
- Legacy data is migrated by `migrateLegacyScopes`. URL-keyed records and toggles become the port-less `legacy:<hostname>`; annotations go to the fallback scope of their old origin, port included (newer `updatedAt` wins on conflict). For remote hosts each port copies `legacy:<hostname>` once, on its first visit or registration (its own toggle entry marks it done, so every remote legacy scope needs a toggle entry). For local hosts only the toggle acts as the per-port default; the old records stay in the legacy group. System profiles written by title recognition (`titles`, `anomalies`, `autoAdded`) are stripped of those fields, and the port-less remote `host:` scopes of that format become legacy scopes. Restoring a backup in an old format triggers the migration again; a backup without `ctdp.systemProfiles.v1` clears the current systems.
- AI recognition config (`ctdp.aiRecognitionConfig.v1`) is managed by `ai-recognition.js`; never log or export the API key.
- Global preferences (floating icon, focus style, dock position, etc.) use flat keys read and written directly with `chrome.storage.local.get/set`; no dedicated API module is needed.
- Data manager column choices (`ctdp.dataManagerColumns.v1`) are a per-browser UI preference and are intentionally not part of full backup.
- Full backup/restore covers the `STORAGE_KEYS` list in `storage-mirror.js`. When adding a user-data key that should survive backup, add it there and update `tests/storage-mirror.test.mjs`.
- Persistent local-directory backup stores its directory handle in IndexedDB (`local-annotation-file.js`) and the JSON file `place-fill-data/place-fill-user-data.json`.

### DOM Structure Note

- The panel (`.ctdp-root`) and the floating fill UI each live in their own closed shadow root on a `<ctdp-host data-ctdp-host="panel|smartfill">` element appended to `<html>`. `shadow-mount.js` fetches `src/sidepanel.css` (a web-accessible resource) into each shadow root as a `<style>` and keeps the host hidden until it loads; `:host { all: initial }` blocks inherited page styles.
- Manifest-injected CSS is limited to `src/page-focus.css`, which styles the page's own focused inputs (`[data-ctdp-smartfocus-target]`, `html[data-ctdp-focus-style]`). Never add plugin UI rules to it, and never use `html`/`body`/`:root` selectors in `sidepanel.css` (they cannot match inside a shadow root).
- Document-level event targets are retargeted to the host, so detect own UI with `isOwnUiNode` / the host element rather than `closest(".ctdp-root")`.

### Controller Dependency Injection

- Controllers receive dependencies through an `options` object instead of direct imports to keep modules testable.
- Test panel and smart-fill behaviour by clicking and reading the DOM through `tests/helpers/panel-harness.mjs` (`tests/panel-dom.test.mjs`, `tests/smartfill-dom.test.mjs`), not by matching source text with regular expressions. Keep source-regex tests for wiring or CSS that a DOM test cannot observe. Create events with the element's own window (`node.ownerDocument.defaultView`) and use the injected `document`, never the global one.

## Icon Workflow

- All Lucide icons must be stored as standalone files under `extension/assets/icons/lucide/`.
- Do not inline Lucide SVG markup into source files; reference local icon files through the icon asset map instead.
- When adding a new icon, download it from the official Lucide source and keep the local filename aligned with the Lucide icon name.
- When removing an icon or changing icon mappings, keep `extension/src/icon-assets.js` and the local icon directory in sync.
- Whenever Lucide icon files or icon mappings are added, removed, or changed, run `node extension/scripts/localize-icons.mjs` before finishing.
- Use `node extension/scripts/localize-icons.mjs --force` when existing local Lucide files need to be refreshed from the official source.
- Treat the localization script as the required final sync step for every icon change, and include any resulting file additions or removals in the same change set.

## Browser Compatibility

- Minimum supported Chrome is `109`.
- Persistent local-directory backup requires Chrome `122`; Chrome `109`–`121` keep manual full-data backup and restore.
- Do not use native CSS nesting in this repository; Chrome 109 does not support it reliably. Write flat selectors.
- Keep `background.js` at the extension root rather than moving it under `src/`; Chrome 109 resolves `importScripts` paths relative to the worker file.
- Gate newer APIs (for example `showDirectoryPicker` persistent permissions) by Chrome major version or feature detection, and keep a working fallback for Chrome 109.

## Release Workflow

- Treat `extension/manifest.json` as the version source of truth. Keep the current-version line in `Project Overview` machine-readable for the release script.
- Before releasing, review this file against current commands, paths, architecture, compatibility, and verification requirements; include necessary updates in the same release change set.
- Before releasing, analyze the relevant Git commits in `<current-version-tag>..HEAD`; do not analyze the code diff. Write user-facing Markdown notes to a temporary file outside the repository so the clean-worktree check still passes. Consolidate internal refactors and intermediate implementation commits into their related user-facing change instead of listing them separately.
- Use `pnpm release <version> --notes-file /tmp/place-fill-release-notes.md [--carrier <png>]` only when the user explicitly requests a release. The notes file must be written from that commit analysis; the release script uploads it verbatim and never generates notes from commit subjects. The command updates the manifest, README, and AGENTS.md, runs checks and tests, packages the zip, creates local-only `releases/place-fill.png`, commits, tags, pushes, and uploads only the zip to the GitHub Release.
- Use `pnpm release:verify` to verify the README, AGENTS.md, local zip, disguised PNG, local and remote tag, and GitHub Release for the current manifest version.
- Release zip archives must contain only the contents of `extension/`, not the parent project directory.
- Create release archives from inside `extension/` so the zip root is the extension files themselves.
- Place release zip files under `releases/`.
- Name the release zip `place-fill-v<version>.zip`, where `<version>` comes from `extension/manifest.json`.
- Use `node extension/scripts/package-release.mjs` to create the release zip and `releases/place-fill.png`.
- Build `releases/place-fill.png` by concatenating the unchanged carrier PNG bytes with the current release zip bytes, equivalent to `cat <carrier>.png place-fill-v<version>.zip > place-fill.png`.
- The carrier defaults to the root `nodata.png`; pass `--carrier <png>` to `package-release.mjs` or `pnpm release` to use another image, such as the version update poster, so one image serves as both announcement and download. The carrier must be a complete PNG (signature through `IEND`); keep it outside the repository so the clean-worktree check still passes.
- `pnpm release:verify` accepts any complete PNG carrier followed by the current zip; pass `--carrier <png>` to also require that exact carrier.
- Keep generated release zip and disguised PNG files local only and do not commit or upload `releases/place-fill.png`.

## Development

- Load `extension/` as an unpacked extension in `chrome://extensions`.
- After code changes, click reload on the extension card and refresh the target page; content scripts are not re-injected into already-open tabs.
- Use `mock-form/index.html` for local manual verification of the supported field types, and `mock-form/element-ui-demo.html` / `mock-form/element-plus-demo.html` for Element UI / Element Plus adapters.
- Smart-fill and right-click annotation are off by default per site; enable them for the mock-form origin before testing.
- Prefer the existing CSS custom-property approach and flat selectors to stay compatible with Chrome 109.

## Verification

- For documentation-only changes:

```bash
git diff --check
```

- For JavaScript-only changes:

```bash
pnpm check
pnpm run test:js
```

- For TypeScript or generated-runtime changes:

```bash
pnpm build
pnpm typecheck
pnpm test
git status --short extension/generated
```

- For release-script or version-sync changes, also run `node --test tests/release-workflow.test.mjs tests/sync-readme-version.test.mjs tests/package-release.test.mjs`.

## Git Notes

- Ignore packaged zip files and planning files through `.gitignore`.
- Commit messages follow Conventional Commit prefixes with Chinese summaries, for example `feat: 添加邮政编码智能识别`, `fix: 约束数字字段兜底填充`; release commits use `chore: 发布 <version> 版本` and are created by `pnpm release`.
- Do not commit `.DS_Store` or other local system artifacts.
