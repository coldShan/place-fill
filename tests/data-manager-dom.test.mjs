// 挂载真实的数据管理页，按用户看到的文字操作。只验证功能，不涉及界面样式，换一套 ui/ 实现后应原样通过。
import test from "node:test";
import assert from "node:assert/strict";
import { mountDataManager } from "./helpers/data-manager-harness.mjs";

const SCOPE = "system:crm";
const SEARCH = "?scope=" + SCOPE;
const FAVORITES_KEY = "ctdp.favoriteProfiles.v1";
const TIME = "1796112000000";

const storage = {
  [FAVORITES_KEY]: {
    [SCOPE]: [
      { id: "f1", name: "主账号", note: "", createdAt: TIME, updatedAt: TIME, profile: { fullName: "张三", mobile: "13800138000" } },
      { id: "f2", name: "备用", note: "", createdAt: TIME, updatedAt: TIME, profile: { fullName: "李四" } }
    ],
    "host:test.example.com:443": [
      { id: "x1", name: "外部", note: "", createdAt: TIME, updatedAt: TIME, profile: { fullName: "王五" } }
    ]
  },
  "ctdp.generatedProfiles.v1": { [SCOPE]: [{ id: "h1", createdAt: TIME, profile: { fullName: "赵六" } }] },
  "ctdp.systemProfiles.v1": [{
    id: "crm",
    name: "客户系统",
    createdAt: 1,
    updatedAt: 1,
    environments: [{ id: "e1", hostname: "localhost", port: "3000", query: {}, lastPath: "", createdAt: 1 }]
  }]
};

function pageTest(name, options, run) {
  test(name, async function () {
    const page = await mountDataManager({ storage, onMessage: function () { return { ok: true }; }, ...options });
    try {
      await run(page);
    } finally {
      await page.close();
    }
  });
}

function favorites(page, scope = SCOPE) {
  return page.chrome.storage.local.values[FAVORITES_KEY][scope] || [];
}

async function submitForm(page) {
  page.document.querySelector("form").requestSubmit();
  await page.settle();
}

pageTest("a new favorite is saved with its name, note and fields", { search: SEARCH }, async function (page) {
  await page.click(page.button("新增"));
  assert.equal(page.button("保存").disabled, true);
  await page.type(page.field("名称"), "新数据");
  await page.type(page.field("备注"), "回归用");
  await page.type(page.field("姓名"), "孙七");
  assert.equal(page.button("保存").disabled, false);
  await submitForm(page);
  const saved = favorites(page).find(function (entry) { return entry.name === "新数据"; });
  assert.equal(saved.note, "回归用");
  assert.equal(saved.profile.fullName, "孙七");
});

pageTest("format problems warn and the field can be regenerated", { search: SEARCH }, async function (page) {
  await page.click(page.button("新增"));
  await page.type(page.field("手机号"), "12");
  assert.match(page.text(), /手机号应为以 1 开头的 11 位数字/);
  await page.click(page.button("随机生成手机号"));
  assert.match(page.field("手机号").value, /^1\d{10}$/);
  assert.doesNotMatch(page.text(), /手机号应为以 1 开头的 11 位数字/);
});

pageTest("leaving a changed editor asks first and focuses the safe choice", { search: SEARCH }, async function (page) {
  await page.click(page.row("主账号"));
  await page.click(page.button("编辑", page.document.querySelector("aside")));
  await page.type(page.field("姓名"), "改名");
  await page.click(page.button("取消"));
  assert.equal(page.document.activeElement, page.button("继续编辑", page.dialog()));
  await page.click(page.button("继续编辑", page.dialog()));
  assert.equal(page.dialog(), null);
  assert.equal(page.field("姓名").value, "改名");
  await page.click(page.button("取消"));
  await page.click(page.button("放弃修改", page.dialog()));
  assert.equal(page.document.querySelector("form"), null);
  assert.equal(favorites(page)[0].profile.fullName, "张三");
});

pageTest("a favorite is deleted only after confirming, and Escape cancels", { search: SEARCH }, async function (page) {
  await page.click(page.button("更多操作", page.row("主账号")));
  await page.click(page.button("删除"));
  await page.press(page.document.activeElement, "Escape");
  assert.equal(page.dialog(), null);
  assert.equal(favorites(page).length, 2);
  await page.click(page.button("更多操作", page.row("主账号")));
  await page.click(page.button("删除"));
  await page.click(page.button(/删除/, page.dialog()));
  assert.deepEqual(favorites(page).map(function (entry) { return entry.id; }), ["f2"]);
});

pageTest("a favorite is copied to checked and manually typed sites", { search: SEARCH }, async function (page) {
  await page.click(page.button("更多操作", page.row("主账号")));
  await page.click(page.button("复制到其他站点"));
  assert.equal(page.button("选择目标站点", page.dialog()).disabled, true);
  await page.type(page.field("输入其他站点"), "???");
  await page.press(page.field("输入其他站点"), "Enter");
  assert.ok(page.document.getElementById("dm-manual-site-error"));
  await page.type(page.field("输入其他站点"), "new.example.com");
  await page.click(page.button("添加"));
  const listed = page.dialog().querySelectorAll('input[type="checkbox"]');
  await page.click(Array.from(listed).find(function (item) { return !item.checked; }));
  await page.click(page.button("复制到 2 个站点", page.dialog()));
  assert.equal(page.dialog(), null);
  const targets = Object.entries(page.chrome.storage.local.values[FAVORITES_KEY]).filter(function ([scope, entries]) {
    return scope !== SCOPE && entries.some(function (entry) { return entry.profile.fullName === "张三"; });
  });
  assert.equal(targets.length, 2);
});

pageTest("selected sites stay selected while the list is filtered", { search: SEARCH }, async function (page) {
  await page.click(page.button("更多操作", page.row("主账号")));
  await page.click(page.button("复制到其他站点"));
  await page.type(page.field("输入其他站点"), "new.example.com");
  await page.click(page.button("添加"));
  await page.type(page.field("筛选站点"), "test.example");
  await page.click(page.dialog().querySelector('input[type="checkbox"]'));
  assert.ok(page.button("复制到 2 个站点", page.dialog()));
});

pageTest("columns can be toggled but the last one stays", { search: SEARCH }, async function (page) {
  function headers() {
    return Array.from(page.document.querySelectorAll("th")).map(function (item) { return page.text(item); });
  }
  function boxes(checked) {
    return Array.from(page.document.querySelectorAll('input[type="checkbox"]')).filter(function (item) { return item.checked === checked; });
  }
  assert.ok(headers().includes("手机号"));
  await page.click(page.button("选择显示的列"));
  while (boxes(true).length > 1) await page.click(boxes(true)[0]);
  assert.equal(headers().includes("手机号"), false);
  assert.equal(boxes(true)[0].disabled, true);
  await page.click(page.button("恢复默认"));
  assert.ok(headers().includes("手机号"));
});

pageTest("search is reached with a slash, filters rows and clears with Escape", { search: SEARCH }, async function (page) {
  await page.press(page.document.body, "/");
  assert.equal(page.document.activeElement, page.field("搜索数据"));
  await page.type(page.field("搜索数据"), "李四");
  assert.equal(page.document.querySelectorAll("tbody tr").length, 1);
  await page.type(page.field("搜索数据"), "没有的内容");
  assert.match(page.text(), /没有匹配的数据/);
  await page.press(page.field("搜索数据"), "Escape");
  assert.equal(page.document.querySelectorAll("tbody tr").length, 2);
});

pageTest("a history entry can be favorited", { search: SEARCH + "&view=history" }, async function (page) {
  await page.click(page.button("收藏", page.row("赵六")));
  assert.ok(favorites(page).some(function (entry) { return entry.profile.fullName === "赵六"; }));
  assert.match(page.text(page.row("赵六")), /已收藏/);
});

pageTest("systems are edited and deleted through background messages", { search: SEARCH + "&view=systems" }, async function (page) {
  await page.click(page.row("客户系统"));
  await page.type(page.field("名称"), "新系统名");
  await page.click(page.button("添加参数"));
  await page.type(page.field("环境 1 参数名 1"), "app");
  await page.type(page.field("环境 1 参数值 1"), "crm");
  await submitForm(page);
  const save = page.chrome.sentMessages.find(function (message) { return message.type === "save-system"; });
  assert.equal(save.system.name, "新系统名");
  assert.deepEqual(save.system.environments[0].query, { app: "crm" });
  await page.click(page.button("删除", page.row("客户系统")));
  assert.equal(page.dialog().querySelectorAll('input[type="radio"]:checked').length, 1);
  await page.click(page.button("删除系统", page.dialog()));
  const remove = page.chrome.sentMessages.find(function (message) { return message.type === "delete-system"; });
  assert.deepEqual([remove.id, remove.targetScope], ["crm", "host:localhost:3000"]);
});

pageTest("an invalid import file reports the reason", { search: SEARCH }, async function (page) {
  await page.chooseFile("bad.json", "{");
  assert.match(page.text(), /文件不是有效的 JSON/);
});
