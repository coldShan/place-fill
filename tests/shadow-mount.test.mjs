import test from "node:test";
import assert from "node:assert/strict";
import shadowMountPkg from "../extension/src/shadow-mount.js";

const { createShadowMount, isOwnUiNode, HOST_ATTRIBUTE } = shadowMountPkg;

function createNode(tagName) {
  const node = {
    tagName: tagName.toUpperCase(),
    attributes: {},
    children: [],
    firstChild: null,
    textContent: "",
    style: {
      values: {},
      setProperty(name, value, priority) { this.values[name] = { value, priority }; },
      removeProperty(name) { delete this.values[name]; }
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    appendChild(child) { this.children.push(child); this.firstChild = this.children[0]; return child; },
    insertBefore(child, before) {
      const index = this.children.indexOf(before);
      this.children.splice(index < 0 ? this.children.length : index, 0, child);
      this.firstChild = this.children[0];
      return child;
    },
    closest() { return null; }
  };
  return node;
}

function createDocument({ supportsShadow }) {
  const documentElement = createNode("html");
  return {
    documentElement,
    createElement(tagName) {
      const node = createNode(tagName);
      if (supportsShadow) {
        node.attachShadow = function (init) {
          node.shadowInit = init;
          node.shadowRoot = createNode("#shadow-root");
          return node.shadowRoot;
        };
      }
      return node;
    }
  };
}

function createRuntime() {
  return { getURL: (path) => "chrome-extension://id/" + path };
}

test("createShadowMount attaches a closed shadow root and injects the stylesheet once loaded", async () => {
  const doc = createDocument({ supportsShadow: true });
  const fetched = [];
  const mount = createShadowMount(doc, {
    kind: "panel",
    runtime: createRuntime(),
    fetch: async (url) => {
      fetched.push(url);
      return { ok: true, text: async () => ".ctdp-root{}" };
    },
    stylesheetPath: "src/test-a.css"
  });

  assert.equal(mount.isShadow, true);
  assert.equal(mount.host.shadowInit.mode, "closed");
  assert.equal(mount.host.getAttribute(HOST_ATTRIBUTE), "panel");
  assert.equal(doc.documentElement.children[0], mount.host);
  // 样式就绪前宿主隐藏，避免闪现无样式内容
  assert.equal(mount.host.style.values.display.value, "none");

  mount.root.appendChild(createNode("div"));
  assert.equal(await mount.ready, true);
  assert.deepEqual(fetched, ["chrome-extension://id/src/test-a.css"]);
  assert.equal(mount.root.children[0].tagName, "STYLE");
  assert.equal(mount.root.children[0].textContent, ".ctdp-root{}");
  assert.equal(mount.host.style.values.display, undefined);
});

test("createShadowMount reuses the fetched stylesheet across mounts", async () => {
  const doc = createDocument({ supportsShadow: true });
  let fetchCount = 0;
  const options = {
    runtime: createRuntime(),
    fetch: async () => {
      fetchCount += 1;
      return { ok: true, text: async () => "a{}" };
    },
    stylesheetPath: "src/test-b.css"
  };
  await createShadowMount(doc, { ...options, kind: "panel" }).ready;
  await createShadowMount(doc, { ...options, kind: "smartfill" }).ready;
  assert.equal(fetchCount, 1);
});

test("createShadowMount falls back to the host element without shadow DOM support", async () => {
  const doc = createDocument({ supportsShadow: false });
  const mount = createShadowMount(doc, {
    runtime: createRuntime(),
    fetch: async () => ({ ok: false, text: async () => "" }),
    stylesheetPath: "src/test-c.css"
  });
  assert.equal(mount.isShadow, false);
  assert.equal(mount.root, mount.host);
  assert.equal(await mount.ready, false);
});

test("isOwnUiNode recognizes shadow hosts and legacy light-DOM roots", () => {
  const host = createNode("ctdp-host");
  host.setAttribute(HOST_ATTRIBUTE, "panel");
  assert.equal(isOwnUiNode(host), true);
  const legacy = createNode("span");
  legacy.closest = (selector) => (selector.includes(".ctdp-root") ? {} : null);
  assert.equal(isOwnUiNode(legacy), true);
  assert.equal(isOwnUiNode(createNode("input")), false);
  assert.equal(isOwnUiNode(null), false);
});
