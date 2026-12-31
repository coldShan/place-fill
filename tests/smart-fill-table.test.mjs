// 表格页面没有 label，字段名写在左边一格或列标题里。用真实 DOM 验证从表格结构到识别结果的整条链路。
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Window } from "happy-dom";

const require = createRequire(import.meta.url);
const smartFill = require("../extension/src/smart-fill.js");
const pageFormFill = require("../extension/src/page-form-fill.js");

function render(html) {
  const window = new Window({ url: "https://example.com/form" });
  // happy-dom 不做布局，补上可见性判断需要的尺寸
  window.Element.prototype.getClientRects = () => [{}];
  window.document.body.innerHTML = html;
  return window.document;
}

function infer(html) {
  const document = render(html);
  return Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"])')).map((input) => (
    smartFill.inferLocalFieldKeyForSmartFill(input, { document })
  ));
}

test("each input in a side-by-side table form uses the cell on its left", () => {
  assert.deepEqual(infer(`<table>
    <tr><td>法人：</td><td><input name="a"></td><td>联系电话：</td><td><input name="b"></td></tr>
    <tr><th>税号</th><td><input name="c"></td><th>邮编</th><td><input name="d"></td></tr>
  </table>`), ["fullName", "mobile", "creditCode", "postalCode"]);
});

test("table title rows, grouped rows and separate marker cells do not hide the field name", () => {
  assert.deepEqual(infer(`<table>
    <tr><th colspan="3">企业信息</th></tr>
    <tr><td>企业名称<input type="hidden" name="h"></td><td>*</td><td><input name="name"></td></tr>
  </table>`), ["companyName"]);
  assert.deepEqual(infer(`<table>
    <tr><td rowspan="2">联系人信息</td><td>姓名</td><td><input name="a"></td></tr>
    <tr><td><input type="checkbox">电话</td><td><input name="b"></td></tr>
  </table>`), ["fullName", "mobile"]);
});

test("the left cell acts as a label: it outranks generic attributes but not the field's own label", () => {
  assert.deepEqual(infer('<table><tr><td>项目名称</td><td><input name="name"></td></tr></table>'), [null]);
  assert.deepEqual(infer('<table><tr><td>手机验证码</td><td><input name="mobile"></td></tr></table>'), [null]);
  assert.deepEqual(infer('<table><tr><td>联系人</td><td><label for="m">手机号</label><input id="m"></td></tr></table>'), ["mobile"]);
});

test("tables with column headers use the header instead of the data on the left", () => {
  const body = '<tr><td>手机</td><td><input name="a"></td><td><input name="b"></td></tr>';
  assert.deepEqual(infer(`<table><thead><tr><th>商品</th><th>数量</th><th>收货人</th></tr></thead><tbody>${body}</tbody></table>`), [null, "fullName"]);
  assert.deepEqual(infer(`<table><tr><th>商品</th><th>数量</th><th>收货人</th></tr>${body}</table>`), [null, "fullName"]);
  assert.deepEqual(infer(`<table><thead><tr><th colspan="2">商品</th><th>收货人</th></tr></thead><tbody>${body}</tbody></table>`), [null, "fullName"]);
});

test("column headers are ignored when spanning rows make the column position unreliable", () => {
  assert.deepEqual(infer(`<table><thead><tr><th>姓名</th><th>手机号</th></tr></thead><tbody>
    <tr><td rowspan="2">张三</td><td><input name="a"></td></tr><tr><td><input name="b"></td></tr>
  </tbody></table>`), [null, null]);
});

test("Element tables match the split header by column class", () => {
  assert.deepEqual(infer(`<div class="el-table">
    <div class="el-table__header-wrapper"><table><thead><tr>
      <th class="el-table_1_column_1">商品</th><th class="el-table_1_column_2">联系电话</th><th class="el-table_1_column_3">数量</th>
    </tr></thead></table></div>
    <div class="el-table__body-wrapper"><table><tbody><tr>
      <td class="el-table_1_column_1">手机</td><td class="el-table_1_column_2"><input name="a"></td><td class="el-table_1_column_3"><input name="b"></td>
    </tr></tbody></table></div>
  </div>`), ["mobile", null]);
});

test("tables used only for page layout do not label the fields inside them", () => {
  assert.deepEqual(infer(`<table><tr><td>联系人管理</td><td>
    <input name="q"><input name="mobile"><input name="x"><input name="y">
  </td></tr></table>`), [null, "mobile", null, null]);
  assert.deepEqual(infer(`<table><tr>
    <td>首页 客户管理 联系人管理 订单管理 手机号变更记录 邮箱设置 系统设置</td><td><input name="q"></td>
  </tr></table>`), [null]);
});

test("one-click fill skips verification codes named only by a table cell", () => {
  const document = render('<table><tr><td>验证码</td><td><input name="a"></td><td>申请金额</td><td><input name="b"></td></tr></table>');
  const [code, amount] = document.querySelectorAll("input");
  assert.equal(pageFormFill.isSensitiveFormControl(code), true);
  assert.equal(pageFormFill.isSensitiveFormControl(amount), false);
  assert.match(pageFormFill.generateFallbackAutoFillValue(amount, () => 0.5), /^\d+$/);
});
