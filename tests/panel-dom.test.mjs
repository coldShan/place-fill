import test from "node:test";
import assert from "node:assert/strict";
import { createPanelHarness, flush, modules } from "./helpers/panel-harness.mjs";

const ENABLED = { "ctdp.siteFeatureEnabled.v1": { "host:crm.example.com": true } };

async function withPanel(options, run) {
  const harness = await createPanelHarness(options);
  try {
    await run(harness);
  } finally {
    await harness.dispose();
  }
}

function attributeOrder(root, roles) {
  const all = Array.from(root.querySelectorAll("[data-role]")).map((node) => node.getAttribute("data-role"));
  return roles.map((role) => all.indexOf(role));
}

test("panel mounts inside its own shadow host instead of the page tree", async () => {
  await withPanel({}, async (h) => {
    assert.ok(h.host, "ctdp-host element exists");
    assert.equal(h.document.querySelector(".ctdp-root"), null, "panel root is not reachable from the page document");
    assert.ok(h.root, "panel root is rendered inside the shadow root");
  });
});

test("toolbar keeps settings and data manager left and fill, regenerate and copy right", async () => {
  await withPanel({}, async (h) => {
    const order = attributeOrder(h.root, ["open-settings", "open-data-manager", "auto-fill", "regen", "copy-all"]);
    assert.deepEqual(order.slice().sort((a, b) => a - b), order);
    assert.equal(h.role("auto-fill").getAttribute("aria-label"), "一键填充页面");
    assert.equal(h.role("auto-fill").textContent.trim(), "一键填充");
    for (const role of ["open-settings", "open-data-manager", "regen", "copy-all"]) {
      assert.equal(h.role(role).textContent.trim(), "", role + " is icon-only");
      assert.ok(h.role(role).getAttribute("aria-label"), role + " keeps an accessible label");
    }
  });
});

test("dock exposes icon-only expand plus fill, export and import shortcuts", async () => {
  await withPanel({}, async (h) => {
    const expand = h.role("expand");
    assert.ok(expand.querySelector("img, svg, .ctdp-dock-icon"), "expand button renders the logo icon");
    assert.equal(expand.textContent.trim(), "");
    const shortcuts = Array.from(h.role("dock-launcher").querySelectorAll(".ctdp-dock-action")).map((node) => node.getAttribute("data-role"));
    assert.deepEqual(shortcuts, ["quick-auto-fill", "quick-export", "quick-import"]);
  });
});

test("clicking a card copies that field and marks only that card as copied", async () => {
  await withPanel({}, async (h) => {
    const cards = h.roles("copy-card");
    assert.ok(cards.length >= 2);
    const target = cards[1];
    const fieldKey = target.getAttribute("data-key");
    await h.click(target);
    assert.equal(h.clipboardWrites.length, 1);
    assert.ok(h.clipboardWrites[0], "copied a non-empty value");
    assert.equal(h.controller.getFieldValue(fieldKey), h.clipboardWrites[0]);
    const copied = h.roles("copy-card").filter((card) => card.getAttribute("data-copied") === "true");
    assert.deepEqual(copied.map((card) => card.getAttribute("data-key")), [fieldKey]);
    // 单卡复制不触发整块面板的闪烁反馈
    assert.notEqual(h.role("flash").getAttribute("data-tone"), "copy");
  });
});

test("copy-all copies the whole profile and regenerate replaces it", async () => {
  await withPanel({}, async (h) => {
    const before = h.controller.getFieldValue("fullName");
    await h.click("copy-all");
    assert.equal(h.clipboardWrites.length, 1);
    assert.match(h.clipboardWrites[0], new RegExp(before));
    assert.match(h.clipboardWrites[0], /\n/);

    let changed = false;
    for (let i = 0; i < 5 && !changed; i += 1) {
      await h.click("regen");
      changed = h.controller.getFieldValue("fullName") !== before;
    }
    assert.equal(changed, true);
  });
});

test("blocked clipboard shows the manual copy box with accurate wording", async () => {
  await withPanel({ failClipboard: true }, async (h) => {
    assert.equal(h.role("fallback-box").hidden, true);
    await h.click("copy-all");
    assert.equal(h.role("fallback-box").hidden, false);
    assert.match(h.role("fallback-box").textContent, /自动复制失败时/);
    assert.ok(h.role("fallback-text").value.length > 0);
  });
});

test("blocked clipboard falls back to execCommand before showing the manual copy box", async () => {
  await withPanel({ failClipboard: true }, async (h) => {
    const commands = [];
    h.document.execCommand = (command) => {
      commands.push(command);
      return true;
    };
    await h.click("copy-all");
    assert.deepEqual(commands, ["copy"]);
    assert.equal(h.role("fallback-box").hidden, true);
  });
});

test("one-click fill fills empty fields, shows the aura while running and records what it filled", async () => {
  await withPanel(
    {
      pageHtml: '<form><label>姓名<input name="fullName"></label><label>手机<input name="mobile"></label><label>备注<input name="remark" value="保留"></label></form>',
      inferFieldKey: (target) => (["fullName", "mobile"].includes(target.name) ? target.name : "")
    },
    async (h) => {
      const name = h.controller.getFieldValue("fullName");
      const mobile = h.controller.getFieldValue("mobile");
      h.role("auto-fill").click();
      await h.waitFor(() => h.root.getAttribute("data-autofill-running") === "true");
      assert.equal(h.role("auto-fill").getAttribute("data-running"), "true");
      await h.waitFor(() => h.root.getAttribute("data-autofill-running") === "false");
      await flush();

      assert.equal(h.document.querySelector('[name="fullName"]').value, name);
      assert.equal(h.document.querySelector('[name="mobile"]').value, mobile);
      assert.equal(h.document.querySelector('[name="remark"]').value, "保留");
      assert.equal(h.role("dock-message-text").textContent, "填完啦！");
      // 用过的字段换新值，下一次不会重复填同一份数据
      assert.notEqual(h.controller.getFieldValue("fullName"), name);

      const history = h.chrome.storage.local.values["ctdp.generatedProfiles.v1"];
      const records = JSON.stringify(history);
      assert.match(records, new RegExp(name));
      assert.match(records, new RegExp(mobile));
    }
  );
});

test("the stop button ends a running fill and reports it", async () => {
  await withPanel(
    {
      pageHtml: Array.from({ length: 6 }, (_, i) => '<input name="f' + i + '">').join(""),
      inferFieldKey: () => "fullName"
    },
    async (h) => {
      h.role("auto-fill").click();
      await h.waitFor(() => h.root.getAttribute("data-autofill-running") === "true");
      await h.click("stop-auto-fill");
      await h.waitFor(() => h.root.getAttribute("data-autofill-running") === "false");
      assert.equal(h.role("dock-message-text").textContent, "已停止填充");
      const filled = Array.from(h.document.querySelectorAll("input")).filter((input) => input.value);
      assert.ok(filled.length < 6, "stopped before filling every field");
    }
  );
});

test("dismissible dock messages stay until closed and run their action", async () => {
  await withPanel({}, async (h) => {
    let dismissed = 0;
    let acted = 0;
    h.controller.showDockMessage("该备份数据啦！", true, true, () => { dismissed += 1; }, () => { acted += 1; });
    await flush();
    assert.equal(h.role("dock-message").hidden, false);
    assert.equal(h.role("run-dock-message-action").disabled, false);

    await h.click("run-dock-message-action");
    assert.equal(acted, 1);

    await h.click("dismiss-dock-message");
    assert.equal(h.role("dock-message").hidden, true);
    assert.equal(dismissed, 1);

    h.controller.showDockMessage("普通提示");
    h.controller.hideDismissibleDockMessage();
    assert.equal(h.role("dock-message").hidden, false, "non-dismissible messages are not hidden by reminder cleanup");
  });
});

test("collapsing keeps the floating icon only on enabled sites with the icon preference on", async () => {
  await withPanel({ storage: ENABLED }, async (h) => {
    h.controller.expand();
    h.controller.collapse();
    assert.equal(h.root.getAttribute("data-visible"), "true");
    assert.equal(h.root.getAttribute("data-collapsed"), "true");

    await h.click("open-settings");
    await h.change("floating-icon-toggle", false);
    assert.equal(h.chrome.storage.local.values["ctdp.floatingIconEnabled.v1"], false);
    h.controller.expand();
    h.controller.collapse();
    assert.equal(h.root.getAttribute("data-visible"), "false");
  });

  await withPanel({}, async (h) => {
    h.controller.expand();
    h.controller.collapse();
    assert.equal(h.root.getAttribute("data-visible"), "false", "disabled sites hide instead of docking");
  });
});

test("floating icon size defaults to medium, persists choices and rejects unknown sizes", async () => {
  await withPanel({ storage: ENABLED }, async (h) => {
    assert.equal(h.root.getAttribute("data-floating-icon-size"), "medium");
    const options = Array.from(h.role("floating-icon-size").options).map((option) => option.textContent);
    assert.deepEqual(options, ["大号", "中号", "小号"]);
    await h.change("floating-icon-size", "large");
    assert.equal(h.root.getAttribute("data-floating-icon-size"), "large");
    assert.equal(h.chrome.storage.local.values["ctdp.floatingIconSize.v1"], "large");
    await h.chrome.storage.local.set({ "ctdp.floatingIconSize.v1": "huge" });
    await flush();
    assert.equal(h.root.getAttribute("data-floating-icon-size"), "medium");
  });
});

test("footer shows the version while update controls stay hidden until probed", async () => {
  await withPanel({}, async (h) => {
    assert.match(h.role("panel-version").textContent, /0\.9\.9/);
    for (const role of ["open-repository", "check-update", "version-status"]) {
      assert.equal(h.role(role).classList.contains("is-hidden"), true, role + " hidden by default");
    }
    assert.equal(h.root.querySelector("footer").contains(h.role("copy-all")), false);
  });
});

test("update check reports the latest state from the background", async () => {
  await withPanel(
    { onMessage: (message) => (message.type === "check-extension-update" ? { hasUpdate: false } : {}) },
    async (h) => {
      h.role("check-update").classList.remove("is-hidden");
      await h.click("check-update");
      assert.equal(h.role("version-status").textContent, "当前已是最新版本");
      assert.equal(h.sent("check-extension-update").length, 1);
    }
  );
});

test("settings view opens from the toolbar, returns with back, and keeps one group open", async () => {
  await withPanel({}, async (h) => {
    assert.equal(h.role("settings-view").hidden, true);
    await h.click("open-settings");
    assert.equal(h.role("settings-view").hidden, false);
    assert.equal(h.role("main-view").hidden, true);

    const sections = Array.from(h.root.querySelectorAll("[data-settings-section]"));
    assert.deepEqual(sections.map((section) => section.getAttribute("data-settings-section")), ["site", "data", "experience", "ai"]);
    assert.deepEqual(sections.map((section) => section.open), [true, false, false, false]);
    sections[2].open = true;
    sections[2].dispatchEvent(new h.window.Event("toggle"));
    assert.deepEqual(sections.map((section) => section.open), [false, false, true, false]);

    await h.click("settings-back");
    assert.equal(h.role("settings-view").hidden, true);
    assert.equal(h.role("main-view").hidden, false);
  });
});

test("site toggle routes through the scope client and updates status text", async () => {
  const toggles = [];
  let enabled = false;
  await withPanel(
    {
      scopeClient: {
        getResolution: () => ({ fallbackScope: "host:crm.example.com", marker: null, scope: "host:crm.example.com", system: null }),
        getScope: () => "host:crm.example.com",
        listSystems: () => Promise.resolve([]),
        selectSystem: () => Promise.resolve(null),
        setSiteFeatureEnabled(value) {
          toggles.push(value);
          enabled = value;
          return globalThis.chrome.storage.local.set({ "ctdp.siteFeatureEnabled.v1": { "host:crm.example.com": value } });
        }
      }
    },
    async (h) => {
      assert.equal(h.role("site-feature-status").textContent, "当前站点已停用智能识别和右键标注");
      await h.click("open-settings");
      await h.change("site-feature-toggle", true);
      assert.deepEqual(toggles, [true]);
      assert.equal(enabled, true);
      assert.equal(h.root.getAttribute("data-site-feature-enabled"), "true");
      assert.equal(h.role("site-feature-status").textContent, "当前站点已启用智能识别和右键标注");
      assert.equal(h.controller.isSiteFeatureEnabled(), true);
    }
  );
});

test("recognized systems get a manage link that opens the system editor", async () => {
  await withPanel(
    {
      resolution: { fallbackScope: "host:crm.example.com", marker: { id: "a", manual: false, name: "客户管理" }, scope: "system:a", system: { id: "a", name: "客户管理" } },
      scope: "system:a"
    },
    async (h) => {
      await h.click("open-settings");
      assert.equal(h.role("system-scope-label").textContent, "当前系统：客户管理");
      await h.click("open-system-manager");
      assert.deepEqual(h.sent("open-data-manager-page"), [{ type: "open-data-manager-page", scope: "system:a", view: "systems", systemId: "a" }]);
    }
  );
});

test("systems can be switched from the panel and a rejected switch is reported", async () => {
  const picks = [];
  await withPanel(
    {
      url: "http://localhost:5173/",
      scopeClient: {
        getResolution: () => ({ fallbackScope: "host:localhost:5173", marker: null, scope: "host:localhost:5173", system: null }),
        getScope: () => "host:localhost:5173",
        listSystems: () => Promise.resolve([{ id: "a", name: "客户管理" }]),
        selectSystem(id) {
          picks.push(id);
          return Promise.resolve(null);
        },
        setSiteFeatureEnabled: () => Promise.resolve()
      }
    },
    async (h) => {
      await h.click("open-settings");
      const select = h.role("system-scope-select");
      assert.ok(select);
      assert.deepEqual(Array.from(select.options).map((option) => option.textContent), ["自动识别", "客户管理"]);
      await h.change(select, "a");
      assert.deepEqual(picks, ["a"]);
      assert.match(h.role("settings-status").textContent, /切换系统失败/);
      await h.click("open-system-manager");
      assert.deepEqual(h.sent("open-data-manager-page"), [
        { type: "open-data-manager-page", scope: "host:localhost:5173", view: "systems", systemId: "new" }
      ]);
    }
  );
});

test("AI configuration stays hidden until the switch is turned on", async () => {
  await withPanel(
    {
      onMessage: (message) => (message.type === "save-ai-recognition-config"
        ? { config: { ...message.config, enabled: message.config.enabled, permissionGranted: true } }
        : {})
    },
    async (h) => {
      await h.click("open-settings");
      assert.equal(h.role("ai-recognition-config").hidden, true);
      await h.change("ai-recognition-toggle", true);
      assert.equal(h.role("ai-recognition-config").hidden, false);
      assert.equal(h.sent("save-ai-recognition-config").length, 1);
      assert.equal(h.role("settings-status").textContent, "AI 识别已开启");
    }
  );
});

test("focus style switch marks the page root and persists the choice", async () => {
  await withPanel({}, async (h) => {
    await h.click("open-settings");
    await h.change("focus-style-toggle", true);
    assert.equal(h.document.documentElement.getAttribute("data-ctdp-focus-style"), "bold");
    assert.equal(h.chrome.storage.local.values["ctdp.focusStyle.v1"], "bold");
  });
});

test("data settings offer full backup export and import, and the directory backup waits for support", async () => {
  await withPanel(
    { onMessage: (message) => (message.type === "read-local-annotation-file-state" ? { enabled: false, supported: false } : {}) },
    async (h) => {
      await h.click("open-settings");
      assert.ok(h.role("export-full-backup"));
      assert.ok(h.role("import-full-backup"));
      assert.equal(h.role("local-annotation-file-toggle").disabled, true);
      assert.match(h.role("local-annotation-file-note").textContent, /Chrome 122 以下请使用手动备份与恢复/);
      assert.equal(h.role("change-local-annotation-file-directory").hidden, true);
    }
  );
});

test("exporting a full backup downloads the stored user data", async () => {
  await withPanel({ storage: { "ctdp.dockTop.v1": 140 } }, async (h) => {
    const downloads = [];
    const originalCreate = URL.createObjectURL;
    URL.createObjectURL = (blob) => {
      downloads.push(blob);
      return "blob:test";
    };
    try {
      await h.click("open-settings");
      await h.click("export-full-backup");
      await h.waitFor(() => downloads.length === 1);
      const payload = JSON.parse(await downloads[0].text());
      assert.equal(payload.storage["ctdp.dockTop.v1"], 140);
      assert.equal(h.role("settings-status").textContent, "已导出全部数据备份");
    } finally {
      URL.createObjectURL = originalCreate;
    }
  });
});

test("cards show one generated profile plus up to five favorites from storage", async () => {
  const favorites = Array.from({ length: 7 }, (_, index) => ({
    id: "fav-" + index,
    createdAt: 1000 + index,
    profile: { fullName: "常用" + index, mobile: "1380000000" + index }
  }));
  await withPanel({ storage: { "ctdp.favoriteProfiles.v1": { "host:crm.example.com": favorites } } }, async (h) => {
    await h.waitFor(() => h.root.querySelectorAll(".ctdp-bizcard").length > 1);
    const kinds = Array.from(h.root.querySelectorAll(".ctdp-bizcard")).map((card) => card.getAttribute("data-card-kind"));
    assert.equal(kinds.length, 6);
    assert.equal(kinds[0], "generated");
    assert.ok(kinds.slice(1).every((kind) => /^favorite-/.test(kind)));
  });
});

test("the generated card lists every field except the hidden account field", async () => {
  await withPanel({}, async (h) => {
    const shown = new Set(h.roles("copy-card")
      .filter((card) => card.getAttribute("data-profile-index") === "0")
      .map((card) => card.getAttribute("data-key")));
    assert.equal(shown.has("account"), false);
    const expected = modules.fieldMeta.getFieldKeys().filter((key) => key !== "account");
    assert.deepEqual(expected.filter((key) => !shown.has(key)), []);
  });
});

test("adding the page to favorites saves once and reports duplicates", async () => {
  await withPanel({
    inferFieldKey: (target) => target.name || "",
    pageHtml: '<input name="mobile" value="13800000009"><input name="fullName" value="李四">'
  }, async (h) => {
    const first = await h.controller.addCurrentPageToFavorites();
    assert.ok(first && first.id);
    assert.equal(h.role("dock-message-text").textContent, "收藏成功");
    const saved = h.chrome.storage.local.values["ctdp.favoriteProfiles.v1"]["host:crm.example.com"];
    assert.equal(saved.length, 1);
    assert.equal(saved[0].profile.fullName, "李四");
    assert.equal(saved[0].profile.mobile, "13800000009");

    assert.equal(await h.controller.addCurrentPageToFavorites(), false);
    assert.equal(h.role("dock-message-text").textContent, "数据重复，已收藏");
    assert.equal(h.chrome.storage.local.values["ctdp.favoriteProfiles.v1"]["host:crm.example.com"].length, 1);
  });
});
