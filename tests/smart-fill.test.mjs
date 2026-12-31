import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import smartFillPkg from "../extension/src/smart-fill.js";
import fieldMetaPkg from "../extension/src/field-meta.js";

const {
  AI_FIELD_MAPPING_STORAGE_KEY,
  MANUAL_FIELD_OVERRIDE_NONE,
  applyAiFieldMappings,
  clearManualFieldOverride,
  clearAiFieldMappings,
  formatSmartFillButtonLabel,
  getFieldFingerprint,
  getFieldIconName,
  getSupportedFieldKeys,
  inferFieldKeyForSmartFill,
  inferLocalFieldKeyForSmartFill,
  loadAiFieldMappings,
  loadManualFieldOverrides,
  replaceManualFieldOverrides,
  replaceAiFieldMappings,
  setManualFieldOverride,
  setScopeResolver
} = smartFillPkg;
const { getFieldDefinitions, getFieldKeys } = fieldMetaPkg;

function createElement(props) {
  return {
    tagName: "INPUT",
    type: "text",
    autocomplete: "",
    id: "",
    name: "",
    placeholder: "",
    ariaLabel: "",
    labels: [],
    getAttribute(name) {
      if (name === "aria-label") return this.ariaLabel;
      if (name === "placeholder") return this.placeholder;
      if (name === "autocomplete") return this.autocomplete;
      if (name === "name") return this.name;
      if (name === "id") return this.id;
      return "";
    },
    ...props
  };
}

function createStorageArea(initialState) {
  const state = { ...(initialState || {}) };
  return {
    get(keys, callback) {
      const result = Array.isArray(keys)
        ? Object.fromEntries(
            keys
              .filter(function (key) {
                return Object.prototype.hasOwnProperty.call(state, key);
              })
              .map(function (key) {
                return [key, state[key]];
              })
          )
        : { ...state };
      if (callback) callback(result);
      return Promise.resolve(result);
    },
    set(values, callback) {
      Object.assign(state, values || {});
      if (callback) callback();
      return Promise.resolve();
    },
    remove(key, callback) {
      delete state[key];
      if (callback) callback();
      return Promise.resolve();
    }
  };
}

function createEnv(overrides) {
  return {
    scope: overrides && Object.prototype.hasOwnProperty.call(overrides, "scope") ? overrides.scope : "system:abc",
    location: {
      origin: "https://example.com",
      pathname: (overrides && overrides.pathname) || "/apply/form",
      search: "?ignored=1",
      hash: "#ignored"
    },
    storageArea: (overrides && overrides.storageArea) || createStorageArea(
      overrides && Object.prototype.hasOwnProperty.call(overrides, "storageValue")
        ? { "ctdp.smartFillOverrides.v1": overrides.storageValue }
        : undefined
    ),
    document: {
      getElementById(id) {
        return overrides && overrides.elementsById ? overrides.elementsById[id] || null : null;
      },
      querySelectorAll() {
        return overrides && overrides.elements ? overrides.elements : [];
      }
    }
  };
}

test("smart fill infers phone, id card, name, bank card and credit code from common attributes", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "mobilePhone" })), "mobile");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "emailAddress" })), "email");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入固定电话" })), "landline");
  assert.equal(inferFieldKeyForSmartFill(createElement({ ariaLabel: "开户地址" })), "address");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入身份证号" })), "idNumber");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入公司名称" })), "companyName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ ariaLabel: "企业名称联系人姓名" })), "fullName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "bankCardNo" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "loginAccount" })), "account");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "unifiedSocialCreditCode" })), "creditCode");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入邮政编码" })), "postalCode");
});

test("smart fill treats bank account wording as bank card, not login account", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入银行账号" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ ariaLabel: "开户账号" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ ariaLabel: "对公账户" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ ariaLabel: "收款账号" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "bank_account_no" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "accountNo", labels: [{ textContent: "银行账号" }] })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入登录账号" })), "account");
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入用户名" })), "account");
});

test("smart fill uses autocomplete hints before generic text matches", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ autocomplete: "tel", name: "contact" })), "mobile");
  assert.equal(inferFieldKeyForSmartFill(createElement({ autocomplete: "name", id: "user-profile" })), "fullName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ autocomplete: "postal-code", name: "location" })), "postalCode");
  assert.equal(inferFieldKeyForSmartFill(createElement({ autocomplete: "street-address", name: "location" })), "address");
});

test("smart fill ignores editable Element picker inputs even with saved field mappings", async () => {
  const env = createEnv();
  await loadManualFieldOverrides(env);
  await loadAiFieldMappings(env);
  for (const className of [
    "el-select", "el-date-editor", "el-cascader", "el-picker-panel", "el-time-panel", "el-time-range-picker"
  ]) {
    const element = createElement({
      id: className,
      autocomplete: "name",
      placeholder: "联系人姓名",
      readOnly: false,
      closest(selector) {
        return selector.split(", ").includes("." + className) ? this : null;
      }
    });
    await setManualFieldOverride(element, "fullName", env);
    assert.equal(inferLocalFieldKeyForSmartFill(element, env), null, className);
    assert.equal(inferFieldKeyForSmartFill(element, env), null, className);
  }
  const input = createElement({ autocomplete: "name", closest() { return null; } });
  assert.equal(inferLocalFieldKeyForSmartFill(input, env), "fullName");
  assert.equal(inferFieldKeyForSmartFill(input, env), "fullName");
});

test("smart fill infers pinyin aliases and initials for supported fields", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "xingming" })), "fullName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "xm" })), "fullName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "qymc" })), "companyName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "gsmc" })), "companyName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "sfzh" })), "idNumber");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "zjhm" })), "idNumber");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "yhkh" })), "bankCard");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "zhanghao" })), "account");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "username" })), "account");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "sjh" })), "mobile");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "gddh" })), "landline");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "dizhi" })), "address");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "tyshxydm" })), "creditCode");
  assert.equal(inferFieldKeyForSmartFill(createElement({ id: "yzbm" })), "postalCode");
});

test("smart fill uses offline snapshot context from table headers and sections", () => {
  const section = { tagName: "SECTION", textContent: "联系人信息" };
  const header = { tagName: "TH", textContent: "手机号" };
  const row = {
    tagName: "TR",
    querySelectorAll(selector) {
      return selector === "th" ? [header] : [];
    }
  };
  const cell = { tagName: "TD", parentElement: row, textContent: "" };
  const input = createElement({
    name: "field1",
    parentElement: cell,
    closest(selector) {
      if (selector === "td, th") return cell;
      if (selector === 'section, article, main, form, [role="form"]') return section;
      return null;
    }
  });

  assert.equal(inferFieldKeyForSmartFill(input, createEnv({ elements: [input] })), "mobile");
});

test("smart fill reads outer labels from disabled controls only when requested", () => {
  const label = { textContent: "姓名" };
  const formItem = {
    parentElement: null,
    querySelectorAll(selector) {
      return selector === ":scope > label" ? [label] : [];
    }
  };
  const wrapper = {
    parentElement: formItem,
    querySelectorAll() {
      return [];
    }
  };
  const input = createElement({
    disabled: true,
    parentElement: wrapper
  });
  const env = createEnv({ elements: [input] });

  assert.equal(inferFieldKeyForSmartFill(input, env), null);
  assert.equal(inferFieldKeyForSmartFill(input, { ...env, includeDisabledReadonly: true }), "fullName");
});

test("smart fill keeps field label stronger than unheaded grid section text", () => {
  const grid = {
    tagName: "SECTION",
    textContent: "统一社会信用代码 姓名 身份证号 银行卡号 账号 手机号 邮箱 固定电话 地址",
    querySelector() {
      return null;
    }
  };
  const field = { tagName: "DIV", textContent: "姓名" };
  const input = createElement({
    id: "fullName",
    labels: [{ textContent: "姓名" }],
    parentElement: field,
    closest(selector) {
      if (selector === 'section, article, main, form, [role="form"]') return grid;
      return null;
    }
  });

  assert.equal(inferFieldKeyForSmartFill(input, createEnv({ elements: [input] })), "fullName");
});

test("smart fill scores direct field labels above section context", () => {
  const heading = { tagName: "H2", textContent: "统一社会信用代码" };
  const section = {
    tagName: "SECTION",
    querySelector(selector) {
      return selector === 'h1, h2, h3, h4, h5, h6, [role="heading"]' ? heading : null;
    }
  };
  const field = { tagName: "DIV", textContent: "姓名" };
  const input = createElement({
    id: "field1",
    labels: [{ textContent: "姓名" }],
    parentElement: field,
    closest(selector) {
      if (selector === 'section, article, main, form, [role="form"]') return section;
      return null;
    }
  });

  assert.equal(inferFieldKeyForSmartFill(input, createEnv({ elements: [input] })), "fullName");
});

test("smart fill uses aria referenced context from offline snapshot", () => {
  const label = { tagName: "SPAN", textContent: "统一社会信用代码" };
  const input = createElement({
    name: "field1",
    getAttribute(name) {
      if (name === "aria-labelledby") return "credit-label";
      return createElement({ name: "field1" }).getAttribute(name);
    }
  });

  assert.equal(
    inferFieldKeyForSmartFill(input, createEnv({
      elements: [input],
      elementsById: { "credit-label": label }
    })),
    "creditCode"
  );
});

test("smart fill recognizes a field from the nearest form-item label when for and id are disconnected", () => {
  const label = { tagName: "LABEL", textContent: "姓名" };
  const formItem = {
    tagName: "DIV",
    parentElement: null,
    querySelectorAll(selector) {
      return selector === ":scope > label" ? [label] : [];
    }
  };
  let ancestor = formItem;
  for (let index = 0; index < 5; index += 1) {
    ancestor = { tagName: "DIV", parentElement: ancestor };
  }
  const input = createElement({
    labels: [],
    parentElement: ancestor,
    placeholder: "请输入"
  });

  assert.equal(inferFieldKeyForSmartFill(input, createEnv({ elements: [input] })), "fullName");
});

test("smart fill recognizes common Chinese field labels", () => {
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/field-labels.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(fixture).filter((key) => key !== "none").sort(), getFieldKeys().slice().sort());
  const mistakes = Object.entries(fixture).flatMap(([fieldKey, labels]) => labels.map((label) => {
    const actual = inferLocalFieldKeyForSmartFill(createElement({ id: "field1", labels: [{ textContent: label }] })) || "none";
    return actual === fieldKey ? "" : `${label}: expected ${fieldKey}, got ${actual}`;
  })).filter(Boolean);
  assert.deepEqual(mistakes, []);
});

test("smart fill does not let a generic name attribute turn a labelled non-person field into a name", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "name", labels: [{ textContent: "项目名称" }] })), null);
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "name", labels: [{ textContent: "公司名称" }] })), "companyName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "name", labels: [{ textContent: "姓名" }] })), "fullName");
  assert.equal(inferFieldKeyForSmartFill(createElement({ name: "mobile", labels: [{ textContent: "手机验证码" }] })), null);
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "用于接收验证码", labels: [{ textContent: "手机号" }] })), "mobile");
});

test("smart fill ignores surrounding text when the field has its own label", () => {
  function createSectionInput(headingText, props) {
    const heading = { tagName: "H3", textContent: headingText };
    const section = {
      tagName: "FORM",
      querySelector(selector) {
        return selector === 'h1, h2, h3, h4, h5, h6, [role="heading"]' ? heading : null;
      }
    };
    return createElement({
      name: "field1",
      closest(selector) {
        return selector === 'section, article, main, form, [role="form"]' ? section : null;
      },
      ...props
    });
  }
  const infer = (input) => inferFieldKeyForSmartFill(input, createEnv({ elements: [input] }));

  assert.equal(infer(createSectionInput("联系人信息", { labels: [{ textContent: "备注" }] })), null);
  assert.equal(infer(createSectionInput("手机号登录", { labels: [{ textContent: "验证码" }] })), null);
  assert.equal(infer(createSectionInput("基本信息", {
    labels: [{ textContent: "备注" }],
    nextElementSibling: { tagName: "SPAN", textContent: "可填写联系人手机号" }
  })), null);
  // 没有自己的标签时仍然参考标题和相邻文字
  assert.equal(infer(createSectionInput("联系人信息")), "fullName");
  assert.equal(infer(createSectionInput("基本信息", {
    previousElementSibling: { tagName: "SPAN", textContent: "收货人：" }
  })), "fullName");
  // 「供应商」这类词只认字段自身名称，出现在标题里不算
  assert.equal(infer(createSectionInput("供应商")), null);
});

test("smart fill returns null for unsupported or ambiguous fields", () => {
  assert.equal(inferFieldKeyForSmartFill(createElement({ placeholder: "请输入备注" })), null);
  assert.equal(inferFieldKeyForSmartFill(createElement({ tagName: "TEXTAREA", name: "description" })), null);
});

test("smart fill button label only uses the matched field name", () => {
  assert.equal(formatSmartFillButtonLabel("companyName"), "公司名称");
  assert.equal(formatSmartFillButtonLabel("account"), "账号");
  assert.equal(formatSmartFillButtonLabel("mobile"), "手机号");
  assert.equal(formatSmartFillButtonLabel("email"), "邮箱");
  assert.equal(formatSmartFillButtonLabel("landline"), "固定电话");
  assert.equal(formatSmartFillButtonLabel("address"), "地址");
  assert.equal(formatSmartFillButtonLabel("postalCode"), "邮政编码");
  assert.equal(formatSmartFillButtonLabel("idNumber"), "身份证号");
  assert.equal(formatSmartFillButtonLabel("unknown"), "智能填充");
});

test("smart fill exposes field icon mapping for all supported field types", () => {
  assert.deepEqual(
    Object.fromEntries(
      getFieldDefinitions().map(function (definition) {
        return [definition.key, getFieldIconName(definition.key)];
      })
    ),
    Object.fromEntries(
      getFieldDefinitions().map(function (definition) {
        return [definition.key, definition.iconName];
      })
    )
  );
});

test("smart fill exposes supported field keys for menu creation", () => {
  assert.deepEqual(getSupportedFieldKeys(), getFieldKeys());
  assert.deepEqual(getSupportedFieldKeys(["companyName", "mobile", "unknown"]), getFieldKeys());
});

test("manual smart fill override takes precedence over heuristic inference", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });

  await setManualFieldOverride(element, "companyName", env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "companyName");
});

test("manual none override suppresses local and ai recognition until cleared", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });

  await replaceAiFieldMappings({
    "system:abc::top::tag=input&type=text&id=contactinput&name=mobilephone&autocomplete=&placeholder=&aria=&labels=": {
      confidence: 0.95,
      fieldKey: "companyName",
      localFieldKey: "mobile"
    }
  }, env);
  await setManualFieldOverride(element, MANUAL_FIELD_OVERRIDE_NONE, env);
  assert.equal(inferFieldKeyForSmartFill(element, env), null);

  await clearManualFieldOverride(element, env);
  assert.equal(inferFieldKeyForSmartFill(element, env), "companyName");
});

test("manual smart fill override is scoped to the current field fingerprint", async () => {
  const left = createElement({ name: "contact", placeholder: "请输入内容" });
  const right = createElement({ name: "contact", placeholder: "请输入内容" });
  const env = createEnv({ elements: [left, right] });

  await setManualFieldOverride(left, "fullName", env);

  assert.equal(inferFieldKeyForSmartFill(left, env), "fullName");
  assert.equal(inferFieldKeyForSmartFill(right, env), null);
});

test("manual smart fill override is keyed by the env scope", async () => {
  const element = createElement({ name: "contact", id: "keyed-input" });
  const env = createEnv({ elements: [element] });

  await setManualFieldOverride(element, "fullName", env);

  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  const keys = Object.keys(stored["ctdp.smartFillOverrides.v1"]);
  assert.equal(keys.length, 1);
  assert.equal(keys[0], "system:abc::top::" + getFieldFingerprint(element, env));
});

test("manual smart fill override is shared across first-level paths within the same scope", async () => {
  const element = createElement({ name: "contact", id: "shared-input" });
  const sharedStorage = createStorageArea();
  const envA = createEnv({ elements: [element], pathname: "/apply/form", storageArea: sharedStorage });
  const envB = createEnv({ elements: [element], pathname: "/review/form", storageArea: sharedStorage });

  await setManualFieldOverride(element, "fullName", envA);

  assert.equal(inferFieldKeyForSmartFill(element, envB), "fullName");
});

test("manual smart fill overrides stay isolated across different scopes", async () => {
  const element = createElement({ name: "contact", id: "scoped-input" });
  const sharedStorage = createStorageArea();
  const envA = createEnv({ elements: [element], scope: "system:abc", storageArea: sharedStorage });
  const envB = createEnv({ elements: [element], scope: "system:def", storageArea: sharedStorage });
  const envHost = createEnv({ elements: [element], scope: "host:localhost:5173", storageArea: sharedStorage });

  await setManualFieldOverride(element, "fullName", envA);

  assert.equal(inferFieldKeyForSmartFill(element, envA), "fullName");
  assert.equal(inferFieldKeyForSmartFill(element, envB), null);
  assert.equal(inferFieldKeyForSmartFill(element, envHost), null);
});

test("ai field mappings are written under the env scope prefix", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element], scope: "host:localhost:5173" });
  const fingerprint = getFieldFingerprint(element, env);

  await applyAiFieldMappings([{ fingerprint, fieldKey: "companyName", confidence: 0.9, localFieldKey: "mobile" }], env);

  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  assert.deepEqual(Object.keys(stored[AI_FIELD_MAPPING_STORAGE_KEY]), ["host:localhost:5173::top::" + fingerprint]);
  assert.equal(inferFieldKeyForSmartFill(element, env), "companyName");
  assert.equal(inferFieldKeyForSmartFill(element, createEnv({ elements: [element], scope: "system:other", storageArea: env.storageArea })), "mobile");
});

test("annotations are no-ops without any scope", async () => {
  const element = createElement({ name: "contact", id: "no-scope-input" });
  const env = createEnv({ elements: [element], scope: "" });
  setScopeResolver(null);

  await setManualFieldOverride(element, "fullName", env);
  await applyAiFieldMappings([{ fingerprint: "fp", fieldKey: "companyName", confidence: 0.9 }], env);

  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  assert.equal(stored["ctdp.smartFillOverrides.v1"], undefined);
  assert.equal(inferFieldKeyForSmartFill(element, env), null);
});

test("scope resolver is used when env.scope is absent and env.scope wins when present", async () => {
  const element = createElement({ name: "contact", id: "resolver-input" });
  const sharedStorage = createStorageArea();
  const envNoScope = createEnv({ elements: [element], scope: "", storageArea: sharedStorage });
  setScopeResolver(() => "system:resolved");
  try {
    await setManualFieldOverride(element, "fullName", envNoScope);
    const stored = await new Promise(resolve => sharedStorage.get(null, resolve));
    assert.deepEqual(Object.keys(stored["ctdp.smartFillOverrides.v1"]), [
      "system:resolved::top::" + getFieldFingerprint(element, envNoScope)
    ]);
    assert.equal(inferFieldKeyForSmartFill(element, envNoScope), "fullName");
    const envExplicit = createEnv({ elements: [element], scope: "system:abc", storageArea: sharedStorage });
    assert.equal(inferFieldKeyForSmartFill(element, envExplicit), null);
  } finally {
    setScopeResolver(null);
  }
});

test("scope falls back to ChromeTestDataSystemScope.getFallbackScope(location) without env.scope or resolver", async () => {
  const { runInNewContext } = await import("node:vm");
  const { readFileSync } = await import("node:fs");
  const calls = [];
  const context = {
    ChromeTestDataFieldMeta: fieldMetaPkg,
    ChromeTestDataSystemScope: {
      getFallbackScope(info) {
        calls.push(info);
        return "host:" + info.hostname;
      }
    }
  };
  runInNewContext(readFileSync(new URL("../extension/src/smart-fill.js", import.meta.url), "utf8"), context);
  const api = context.ChromeTestDataSmartFill;
  const element = createElement({ name: "contact", id: "fallback-input" });
  const env = createEnv({ elements: [element], scope: "" });
  env.location = { hostname: "example.com", protocol: "https:", port: "", origin: "https://example.com", pathname: "/x" };
  await api.setManualFieldOverride(element, "fullName", env);
  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  assert.deepEqual(Object.keys(stored["ctdp.smartFillOverrides.v1"]), [
    "host:example.com::top::" + api.getFieldFingerprint(element, env)
  ]);
  assert.ok(calls.length > 0);
});

test("manual overrides can be loaded from chrome storage before inference", async () => {
  const element = createElement({ name: "contact", id: "loaded-input" });
  const env = createEnv({
    elements: [element],
    storageValue: {
      "system:abc::top::tag=input&type=text&id=loadedinput&name=contact&autocomplete=&placeholder=&aria=&labels=":
        "fullName"
    }
  });

  await loadManualFieldOverrides(env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "fullName");
});

test("clearing manual smart fill override falls back to heuristic inference", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });

  await setManualFieldOverride(element, "companyName", env);
  await clearManualFieldOverride(element, env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "mobile");
});

test("invalid override storage is ignored safely", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element], storageValue: "broken" });

  await loadManualFieldOverrides(env);
  assert.equal(inferFieldKeyForSmartFill(element, env), "mobile");
});

test("manual override replacement refreshes the in-memory cache", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });
  await setManualFieldOverride(element, "fullName", env);

  await replaceManualFieldOverrides({
    "system:abc::top::tag=input&type=text&id=contactinput&name=mobilephone&autocomplete=&placeholder=&aria=&labels=":
      "companyName"
  }, env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "companyName");
});

test("ai field mapping can override heuristic inference when confidence is high", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });

  await replaceAiFieldMappings({
    "system:abc::top::tag=input&type=text&id=contactinput&name=mobilephone&autocomplete=&placeholder=&aria=&labels=": {
      fieldKey: "companyName",
      confidence: 0.91,
      localFieldKey: "mobile",
      updatedAt: "2026-06-23T00:00:00.000Z"
    }
  }, env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "companyName");
});

test("ai field mapping supplements unknown fields but low confidence falls back to local rules", async () => {
  const unknown = createElement({ name: "contact", id: "contact-input" });
  const local = createElement({ name: "mobilePhone", id: "mobile-input" });
  const env = createEnv({ elements: [unknown, local] });

  await replaceAiFieldMappings({
    "system:abc::top::tag=input&type=text&id=contactinput&name=contact&autocomplete=&placeholder=&aria=&labels=": {
      fieldKey: "fullName",
      confidence: 0.7,
      localFieldKey: "",
      updatedAt: "2026-06-23T00:00:00.000Z"
    },
    "system:abc::top::tag=input&type=text&id=mobileinput&name=mobilephone&autocomplete=&placeholder=&aria=&labels=": {
      fieldKey: "companyName",
      confidence: 0.7,
      localFieldKey: "mobile",
      updatedAt: "2026-06-23T00:00:00.000Z"
    }
  }, env);

  assert.equal(inferFieldKeyForSmartFill(unknown, env), "fullName");
  assert.equal(inferFieldKeyForSmartFill(local, env), "mobile");
});

test("manual field override remains higher priority than ai mapping", async () => {
  const element = createElement({ name: "mobilePhone", id: "contact-input" });
  const env = createEnv({ elements: [element] });

  await replaceAiFieldMappings({
    "system:abc::top::tag=input&type=text&id=contactinput&name=mobilephone&autocomplete=&placeholder=&aria=&labels=": {
      fieldKey: "companyName",
      confidence: 0.99,
      localFieldKey: "mobile",
      updatedAt: "2026-06-23T00:00:00.000Z"
    }
  }, env);
  await setManualFieldOverride(element, "email", env);

  assert.equal(inferFieldKeyForSmartFill(element, env), "email");
});

test("ai field mappings can be loaded and cleared from storage", async () => {
  const element = createElement({ name: "contact", id: "contact-input" });
  const storageArea = createStorageArea({
    "ctdp.aiFieldMappings.v1": {
      "system:abc::top::tag=input&type=text&id=contactinput&name=contact&autocomplete=&placeholder=&aria=&labels=": {
        fieldKey: "fullName",
        confidence: 0.66,
        localFieldKey: "",
        updatedAt: "2026-06-23T00:00:00.000Z"
      }
    }
  });
  const env = createEnv({ elements: [element], storageArea });

  await loadAiFieldMappings(env);
  assert.equal(inferFieldKeyForSmartFill(element, env), "fullName");
  await clearAiFieldMappings(env);
  assert.equal(inferFieldKeyForSmartFill(element, env), null);
});

test("clearing all annotations preserves other data and an empty marker for backup recovery", async () => {
  const element = createElement({ name: "mobilePhone" });
  const env = createEnv({ elements: [element] });
  await env.storageArea.set({ "ctdp.favoriteProfiles.v1": [{ id: "keep" }] });
  await setManualFieldOverride(element, "companyName", env);
  await replaceManualFieldOverrides({}, env);
  assert.equal(inferFieldKeyForSmartFill(element, env), "mobile");
  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  assert.deepEqual(stored["ctdp.smartFillOverrides.v1"], {});
  assert.deepEqual(stored["ctdp.favoriteProfiles.v1"], [{ id: "keep" }]);
});

test("annotation cache follows changes from another page", async () => {
  const { runInNewContext } = await import("node:vm");
  const { readFileSync } = await import("node:fs");
  const storageArea = createStorageArea();
  let onChanged;
  const context = {
    ChromeTestDataFieldMeta: fieldMetaPkg,
    chrome: { storage: { local: storageArea, onChanged: { addListener(fn) { onChanged = fn; } } } }
  };
  runInNewContext(readFileSync(new URL("../extension/src/smart-fill.js", import.meta.url), "utf8"), context);
  const api = context.ChromeTestDataSmartFill;
  const element = createElement({ name: "mobilePhone" });
  const env = createEnv({ elements: [element], storageArea });
  await api.setManualFieldOverride(element, "companyName", env);
  assert.equal(api.inferFieldKeyForSmartFill(element, env), "companyName");
  onChanged({ "ctdp.smartFillOverrides.v1": { newValue: {} } }, "local");
  assert.equal(api.inferFieldKeyForSmartFill(element, env), "mobile");
});

test("override storage accepts system and host scope keys and drops malformed ones", async () => {
  const env = createEnv({ scope: "" });
  await replaceManualFieldOverrides({
    "system:abc::top::fp1": "fullName",
    "host:localhost:5173::top::fp2": "mobile",
    "system:abc::top": "fullName",
    "system:abc::top::fp3": "notAField"
  }, env);
  const stored = await new Promise(resolve => env.storageArea.get(null, resolve));
  assert.deepEqual(stored["ctdp.smartFillOverrides.v1"], {
    "system:abc::top::fp1": "fullName",
    "host:localhost:5173::top::fp2": "mobile"
  });
});
