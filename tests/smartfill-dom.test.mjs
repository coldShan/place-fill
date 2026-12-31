import test from "node:test";
import assert from "node:assert/strict";
import { createSmartFillHarness } from "./helpers/panel-harness.mjs";

test("smart fill stays hidden on unrecognized fields and when the site is disabled", async (t) => {
  const h = await createSmartFillHarness();
  t.after(() => h.dispose());
  await h.focus("unknown");
  assert.equal(h.button.hidden, true);

  h.setEnabled(false);
  await h.focus("mobile");
  assert.equal(h.button.hidden, true);
  assert.equal(h.input("mobile").hasAttribute("data-ctdp-smartfocus-target"), false);
});

test("focusing a recognized field shows the trigger and marks the page input", async (t) => {
  const h = await createSmartFillHarness();
  t.after(() => h.dispose());
  const input = await h.focus("mobile");
  assert.equal(h.button.hidden, false);
  assert.equal(h.button.getAttribute("data-visible"), "true");
  assert.ok(h.role("smart-fill-trigger"));
  assert.ok(h.role("smart-fill-add-favorite"));
  assert.match(h.button.getAttribute("aria-label"), /^智能填充/);
  assert.equal(input.getAttribute("data-ctdp-smartfocus-target"), "true");

  h.controller.hide();
  assert.equal(h.button.hidden, true);
  assert.equal(input.hasAttribute("data-ctdp-smartfocus-visible"), false);
});

test("clicking the trigger fills the field with a generated value and reports it", async (t) => {
  const h = await createSmartFillHarness();
  t.after(() => h.dispose());
  const input = await h.focus("mobile");
  let inputEvents = 0;
  input.addEventListener("input", () => { inputEvents += 1; });
  await h.click("smart-fill-trigger");
  assert.equal(input.value, "value-of-mobile");
  assert.ok(inputEvents >= 1);
  assert.deepEqual(h.filled, ["mobile"]);
});

test("favorites matching the field appear as recommendations and fill on click", async (t) => {
  const h = await createSmartFillHarness({
    favorites: [
      { id: "a", note: "演示账号", profile: { mobile: "13800000001", fullName: "张三", companyName: "示例公司" } },
      { id: "b", profile: { fullName: "没有手机号" } }
    ]
  });
  t.after(() => h.dispose());
  const input = await h.focus("mobile");
  const items = h.roles("smart-fill-recommend-item");
  assert.equal(items.length, 1);
  assert.equal(items[0].getAttribute("data-id"), "a");
  assert.match(items[0].textContent, /13800000001/);
  assert.match(items[0].textContent, /张三 \/ 示例公司/);

  await h.click(items[0]);
  assert.equal(input.value, "13800000001");
  // 推荐值来自常用数据，不算一次新生成
  assert.deepEqual(h.filled, []);
});

test("the add-favorite button asks the page to save and refreshes recommendations", async (t) => {
  const favorites = [];
  const h = await createSmartFillHarness({ addFavoriteResult: { id: "new" }, favorites });
  t.after(() => h.dispose());
  await h.focus("mobile");
  assert.equal(h.roles("smart-fill-recommend-item").length, 0);

  favorites.push({ id: "new", profile: { mobile: "13900000002" } });
  await h.click("smart-fill-add-favorite");
  assert.equal(h.favoriteRequests.length, 1);
  assert.deepEqual(h.roles("smart-fill-recommend-item").map((item) => item.getAttribute("data-id")), ["new"]);
});
