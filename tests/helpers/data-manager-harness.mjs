// 在 happy-dom 里挂载构建后的数据管理页，通过可见文字和无障碍标签操作页面。
// 不依赖样式类名或标签结构，因此 ui/ 换一套实现后同一批测试仍然适用。
import { Window } from "happy-dom";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createChromeStub, flush } from "./panel-harness.mjs";

const defaultExtensionRoot = join(dirname(fileURLToPath(import.meta.url)), "../../extension");
const WINDOW_GLOBALS = [
  "window", "document", "navigator", "Node", "Element", "HTMLElement", "HTMLInputElement", "SVGElement", "Event",
  "KeyboardEvent", "MouseEvent", "CustomEvent", "MutationObserver", "ResizeObserver", "CSS", "getComputedStyle",
  "requestAnimationFrame", "cancelAnimationFrame", "matchMedia", "location", "history", "DocumentFragment"
];

function setGlobal(name, value) {
  Object.defineProperty(globalThis, name, { configurable: true, value, writable: true });
}

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export async function mountDataManager({
  extensionRoot = defaultExtensionRoot,
  search = "",
  storage = {},
  onMessage
} = {}) {
  const window = new Window({ url: "https://extension.test/data-manager.html" + search, width: 1440, height: 900 });
  const document = window.document;
  document.body.innerHTML = '<div id="app"></div>';
  const chrome = createChromeStub({ storage: structuredClone(storage), onMessage });
  WINDOW_GLOBALS.forEach(function (name) {
    const value = name === "window" ? window : window[name];
    setGlobal(name, typeof value === "function" && /^(getComputedStyle|requestAnimationFrame|cancelAnimationFrame|matchMedia)$/.test(name)
      ? value.bind(window)
      : value);
  });
  setGlobal("chrome", chrome);
  ["icon-assets.js", "generators.js"].forEach(function (name) {
    vm.runInThisContext(readFileSync(join(extensionRoot, "src", name), "utf8"));
  });
  window.ChromeTestDataIconAssets = globalThis.ChromeTestDataIconAssets;
  window.ChromeTestDataGenerators = globalThis.ChromeTestDataGenerators;
  // 包在函数里执行，同一进程内可以多次挂载而不会重复声明顶层变量
  vm.runInThisContext("(function () {" + readFileSync(join(extensionRoot, "generated/data-manager.js"), "utf8") + "\n})();");

  async function settle() {
    for (let i = 0; i < 3; i += 1) {
      await flush();
      await new Promise(function (resolve) { setTimeout(resolve, 20); });
    }
  }
  await settle();

  function visible(node) {
    return !node.closest('[aria-hidden="true"]') && !node.closest("[hidden]");
  }

  function accessibleName(node) {
    const label = node.getAttribute("aria-label");
    if (label) return label;
    if (node.id) {
      const target = document.querySelector('label[for="' + node.id + '"]');
      if (target) return normalizeText(target.textContent);
    }
    const wrapper = /^(INPUT|TEXTAREA)$/.test(node.tagName) ? node.closest("label") : null;
    return normalizeText((wrapper || node).textContent);
  }

  function findAll(selector, name, root = document) {
    return Array.from(root.querySelectorAll(selector)).filter(function (node) {
      if (!visible(node)) return false;
      const actual = accessibleName(node);
      return name instanceof RegExp ? name.test(actual) : actual === name;
    });
  }

  function find(selector, name, root) {
    const matches = findAll(selector, name, root);
    if (!matches.length) throw new Error("no " + selector + " named " + name + " in: " + normalizeText(document.body.textContent).slice(0, 600));
    return matches[0];
  }

  const page = {
    chrome,
    document,
    window,
    settle,
    text: function (root = document.body) { return normalizeText(root.textContent); },
    dialog: function () { return document.querySelector('[role="dialog"]'); },
    button: function (name, root) { return find("button", name, root); },
    hasButton: function (name, root) { return findAll("button", name, root).length > 0; },
    field: function (name, root) { return find("input, textarea", name, root); },
    row: function (text) {
      const row = Array.from(document.querySelectorAll("tbody tr")).find(function (item) {
        return normalizeText(item.textContent).includes(text);
      });
      if (!row) throw new Error("no row containing " + text);
      return row;
    },
    click: async function (node) {
      node.click();
      await settle();
    },
    type: async function (node, value) {
      node.value = value;
      node.dispatchEvent(new window.Event("input", { bubbles: true, composed: true }));
      await settle();
    },
    press: async function (node, key, init = {}) {
      node.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, composed: true, ...init }));
      await settle();
    },
    chooseFile: async function (name, content) {
      const input = document.querySelector('input[type="file"]');
      Object.defineProperty(input, "files", { configurable: true, value: [{ name, text: async function () { return content; } }] });
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
      await settle();
    },
    close: async function () { await window.happyDOM.close(); }
  };
  return page;
}
