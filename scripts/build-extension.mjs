import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

const generatedDir = resolve(process.cwd(), "extension/generated");
const watchMode = process.argv.includes("--watch");

rmSync(generatedDir, { force: true, recursive: true });

function createBaseBuildConfig() {
  return {
    build: {
      emptyOutDir: false,
      minify: false,
      outDir: generatedDir,
      sourcemap: false,
      target: "chrome109",
      watch: watchMode ? {} : undefined
    }
  };
}

// 精简 animal-island-ui 打进数据管理页的资源：
// - 自带的 Noto Sans SC 中文字体（约 3.4MB）只保留 Nunito 与拉丁子集，中文回落到系统字体；
// - Background 组件固定引入的场景插画（约 230KB）页面没有用到，替换为空地址；
// - 库内自带的 react-dom/client 垫片按相对路径引入、alias 拦不到，改由 preact/compat/client 提供 createRoot。
function trimAnimalIslandAssets() {
  return {
    name: "trim-animal-island-assets",
    enforce: "pre",
    load(id) {
      if (/animal-island-ui[\\/]dist[\\/]files[\\/](sweet-corner|coffee-break)\.[\w]+\.svg$/.test(id)) {
        return 'export default "";';
      }
      if (/animal-island-ui[\\/]dist[\\/]es[\\/]_virtual[\\/]client\.js$/.test(id)) {
        return 'import * as client from "preact/compat/client";\nexport { client as c };';
      }
      return null;
    },
    transform(code, id) {
      if (!/animal-island-ui[\\/]dist[\\/]index\.css$/.test(id)) return null;
      return code.replace(/@font-face\s*\{[^}]*chinese-simplified[^}]*\}/g, "");
    }
  };
}

const buildConfigs = [
  {
    ...createBaseBuildConfig(),
    esbuild: {
      jsx: "automatic",
      jsxImportSource: "preact"
    },
    plugins: [trimAnimalIslandAssets()],
    resolve: {
      // animal-island-ui 与 naive-icons 面向 React，打包时改由 preact/compat 提供
      alias: [
        { find: /^react$/, replacement: "preact/compat" },
        { find: /^react-dom$/, replacement: "preact/compat" },
        { find: /^react\/jsx-runtime$/, replacement: "preact/jsx-runtime" }
      ]
    },
    build: {
      ...createBaseBuildConfig().build,
      cssCodeSplit: false,
      lib: {
        cssFileName: "data-manager",
        entry: resolve(process.cwd(), "extension/src-ts/pages/data-manager/main.tsx"),
        fileName() {
          return "data-manager.js";
        },
        formats: ["es"]
      }
    }
  },
  {
    ...createBaseBuildConfig(),
    build: {
      ...createBaseBuildConfig().build,
      lib: {
        entry: resolve(process.cwd(), "extension/src-ts/bridges/offline-form-snapshot-global.ts"),
        fileName() {
          return "offline-form-snapshot-api.js";
        },
        formats: ["iife"],
        name: "ChromeTestDataOfflineFormSnapshotBundle"
      }
    }
  },
  {
    ...createBaseBuildConfig(),
    build: {
      ...createBaseBuildConfig().build,
      lib: {
        entry: resolve(process.cwd(), "extension/src-ts/bridges/data-records-global.ts"),
        fileName() {
          return "data-records-api.js";
        },
        formats: ["iife"],
        name: "ChromeTestDataDataRecordsBundle"
      }
    }
  },
  {
    ...createBaseBuildConfig(),
    build: {
      ...createBaseBuildConfig().build,
      lib: {
        entry: resolve(process.cwd(), "extension/src-ts/bridges/system-scope-global.ts"),
        fileName() {
          return "system-scope-api.js";
        },
        formats: ["iife"],
        name: "ChromeTestDataSystemScopeBundle"
      }
    }
  },
  {
    ...createBaseBuildConfig(),
    build: {
      ...createBaseBuildConfig().build,
      lib: {
        entry: resolve(process.cwd(), "extension/src-ts/bridges/data-manager-bridge.ts"),
        fileName() {
          return "data-manager-bridge.js";
        },
        formats: ["iife"],
        name: "ChromeTestDataDataManagerBridgeBundle"
      }
    }
  }
];

for (const config of buildConfigs) {
  await build(config);
}
