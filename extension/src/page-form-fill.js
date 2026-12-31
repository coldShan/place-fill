(function (rootScope) {
  "use strict";

  // 一键填充与「加入常用」读取页面表单时使用的纯 DOM 逻辑：收集可填目标、判断已有值、
  // 为未识别字段生成受约束的兜底值，以及跳过密码等敏感控件。

  function hasAutoFillTargetValue(entry) {
    if (!entry) return false;
    const targets = Array.from(entry.targets || []);
    if (entry.kind === "checkbox" || entry.kind === "radio" || entry.kind === "choice") {
      return targets.some(function (target) { return !!target.checked; });
    }
    if (entry.adapter === "element" && entry.kind === "select" && entry.root && typeof entry.root.querySelector === "function") {
      if (entry.root.querySelector(".el-tag")) return true;
      const input = entry.root.querySelector('input[role="combobox"]') || entry.root.querySelector("input");
      if (input && String(input.value || "").trim()) return true;
    }
    if (entry.target && !targets.includes(entry.target)) targets.push(entry.target);
    return targets.some(function (target) {
      const value = target && target.isContentEditable ? target.textContent : target && target.value;
      return String(value == null ? "" : value).trim() !== "";
    });
  }

  function getFormControlDescription(target) {
    if (!target) return "";
    const getAttribute = function (name) {
      return typeof target.getAttribute === "function" ? target.getAttribute(name) || "" : target[name] || "";
    };
    const offlineSnapshotApi = rootScope.ChromeTestDataOfflineFormSnapshot;
    const offlineField = offlineSnapshotApi && typeof offlineSnapshotApi.buildOfflineFormFieldSnapshot === "function"
      ? offlineSnapshotApi.buildOfflineFormFieldSnapshot(target, { document: target.ownerDocument })
      : null;
    if (offlineField) {
      return [offlineField.name, offlineField.id, offlineField.ariaLabel, offlineField.placeholder]
        .concat(offlineField.labels || [], offlineField.labelledByTexts || [], offlineField.tableHeaders || [])
        .join(" ");
    }
    const labels = Array.from(target.labels || []).map(function (label) {
      return label && (label.textContent || label.innerText || "");
    });
    return ["name", "id", "aria-label", "placeholder"].map(getAttribute).concat(labels).join(" ");
  }

  const PERCENT_FALLBACK_KEYWORDS = /(?:比例|百分比|占比|税率|利率|费率|折扣率|增长率)/u;
  const PERCENT_FALLBACK_WORDS = /\b(?:ratio|rate|percent(?:age)?)\b/i;
  const NUMERIC_FALLBACK_KEYWORDS = /(?:金额|额度|面积|数量|单价|总价|价格|费用|成本|预算|余额|总额|限额|税额|工资|薪资|收入|支出|额(?!外))/u;
  // 英文关键词按单词匹配，避免 registration、textarea 等单词内部误命中；areaName/areaCode 是地区而非面积
  const NUMERIC_FALLBACK_WORDS = /\b(?:amount|quota|area(?!\s*(?:name|code|id|no)\b)|quantity|qty|price)\b/i;
  // 「日」只表示几号，排除生日、日期、日志、工作日、日均等
  const DAY_FALLBACK_PATTERN = /(?<![生作假])日(?![期志记常均报])/u;
  const NUMERIC_FALLBACK_RANGES = {
    day: [1, 31],
    percent: [1, 100],
    number: [0, 999]
  };

  function splitDescriptionWords(description) {
    return String(description || "")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/[_\-.]+/g, " ");
  }

  function getNumericFallbackKind(target) {
    const description = getFormControlDescription(target);
    const words = splitDescriptionWords(description);
    if (PERCENT_FALLBACK_KEYWORDS.test(description) || PERCENT_FALLBACK_WORDS.test(words)) return "percent";
    if (NUMERIC_FALLBACK_KEYWORDS.test(description) || NUMERIC_FALLBACK_WORDS.test(words)) return "number";
    if (DAY_FALLBACK_PATTERN.test(description)) return "day";
    return "";
  }

  function readFallbackNumberAttribute(target, names) {
    for (let i = 0; i < names.length; i++) {
      const property = target ? target[names[i]] : null;
      const raw = property != null && String(property).trim() !== ""
        ? property
        : target && typeof target.getAttribute === "function" ? target.getAttribute(names[i]) : null;
      if (raw == null || String(raw).trim() === "") continue;
      const value = Number(String(raw).trim());
      if (Number.isFinite(value)) return value;
    }
    return NaN;
  }

  function isNumberInputTarget(target) {
    if (String(target && target.type || "").toLowerCase() === "number") return true;
    const role = target && typeof target.getAttribute === "function" ? target.getAttribute("role") : target && target.role;
    if (String(role || "").toLowerCase() === "spinbutton") return true;
    // Element UI 2.x 的 el-input-number 内部是 type="text" 的 input
    return !!(target && typeof target.closest === "function" && target.closest(".el-input-number"));
  }

  function generateConstrainedNumber(target, kind, sample) {
    const preferred = NUMERIC_FALLBACK_RANGES[kind] || NUMERIC_FALLBACK_RANGES.number;
    const span = preferred[1] - preferred[0];
    const min = readFallbackNumberAttribute(target, ["min", "aria-valuemin"]);
    const rawMax = readFallbackNumberAttribute(target, ["max", "aria-valuemax"]);
    const max = Number.isFinite(rawMax) && (!Number.isFinite(min) || rawMax >= min) ? rawMax : NaN;
    const rawStep = readFallbackNumberAttribute(target, ["step"]);
    const step = rawStep > 0 ? rawStep : 1;
    let low = Number.isFinite(min) ? Math.max(min, preferred[0]) : preferred[0];
    let high = Number.isFinite(max) ? Math.min(max, preferred[1]) : preferred[1];
    if (low > high) {
      // 语义范围与 min/max 不相交时以页面约束为准
      low = Number.isFinite(min) ? min : Number.isFinite(max) ? max - span : preferred[0];
      high = Number.isFinite(max) ? max : low + span;
    }
    const base = Number.isFinite(min) ? min : 0;
    const first = Math.ceil((low - base) / step - 1e-9);
    const last = Math.floor((high - base) / step + 1e-9);
    const index = last < first ? first : first + Math.floor(sample * (last - first + 1));
    return String(Math.round((base + index * step) * 1e8) / 1e8);
  }

  function generateFallbackAutoFillValue(target, randomFn) {
    const random = Number((typeof randomFn === "function" ? randomFn : Math.random)());
    const sample = Number.isFinite(random) ? Math.max(0, Math.min(0.999999999999, random)) : 0;
    const type = String(target && target.type || "text").toLowerCase();
    const seed = String(100000 + Math.floor(sample * 900000));
    const numericKind = getNumericFallbackKind(target);
    if (isNumberInputTarget(target)) return generateConstrainedNumber(target, numericKind, sample);
    if (type === "email") return "test" + seed + "@example.com";
    if (type === "url") return "https://example.com/" + seed;
    const maxLength = Number(target && target.maxLength);
    const limitLength = function (value) {
      return Number.isInteger(maxLength) && maxLength > 0 ? value.slice(0, maxLength) : value;
    };
    if (numericKind === "day" || numericKind === "percent") {
      const range = NUMERIC_FALLBACK_RANGES[numericKind];
      return limitLength(String(range[0] + Math.floor(sample * (range[1] - range[0] + 1))));
    }
    if (numericKind || type === "tel" || /^(?:decimal|numeric)$/.test(String(target && target.inputMode || "").toLowerCase())) {
      return limitLength(seed);
    }
    return limitLength("测试" + seed);
  }

  function isSensitiveFormControl(target) {
    if (!target) return false;
    const getAttribute = function (name) {
      return typeof target.getAttribute === "function" ? target.getAttribute(name) || "" : target[name] || "";
    };
    const type = String(target.type || getAttribute("type") || "").toLowerCase();
    const autocomplete = String(getAttribute("autocomplete")).toLowerCase();
    if (type === "password" || /(?:^|\s)(?:current-password|new-password|one-time-code|cc-csc)(?:\s|$)/.test(autocomplete)) return true;
    return /(?:密码|口令|验证码|动态码|安全码|密钥|令牌|password|passwd|passcode|\bpwd\b|\botp\b|verification[\s_-]*code|security[\s_-]*code|api[\s_-]*key|access[\s_-]*token|auth[\s_-]*token|secret|\bcvv\b|\bcvc\b|\bpin\b)/i.test(
      getFormControlDescription(target)
    );
  }

  // HTTP 页面没有 navigator.clipboard，借助扩展的 clipboardWrite 权限走 execCommand 兜底
  function isOwnUiNode(node) {
    const shadowMountApi = rootScope.ChromeTestDataShadowMount;
    if (shadowMountApi && typeof shadowMountApi.isOwnUiNode === "function") return shadowMountApi.isOwnUiNode(node);
    return !!(node && typeof node.closest === "function" && node.closest(".ctdp-root"));
  }

  function resolveAutoFillScope(doc) {
    const scopes = Array.from(doc.querySelectorAll(
      'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], .el-dialog__wrapper, .el-overlay-dialog, .el-drawer__container'
    )).filter(function (node) {
      if (!node || typeof node.querySelectorAll !== "function" || node.hidden || node.getAttribute && node.getAttribute("aria-hidden") === "true") return false;
      if (typeof node.getClientRects === "function" && node.getClientRects().length === 0) return false;
      const win = node.ownerDocument && node.ownerDocument.defaultView;
      if (!win || typeof win.getComputedStyle !== "function") return true;
      const style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden";
    });
    return scopes[scopes.length - 1] || doc;
  }

  function collectPageAutoFillTargets(doc, editableTargetApi, smartFillApi, elementFormControlApi) {
    if (!doc || !editableTargetApi || !smartFillApi) return [];
    const candidates = Array.from(resolveAutoFillScope(doc).querySelectorAll(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]'
    ));
    const targets = [];
    const seen = new Set();
    const elementRoots = new Set();

    candidates.forEach(function (node) {
      if (isOwnUiNode(node)) return;
      if (isSensitiveFormControl(node)) return;
      const elementEntry = elementFormControlApi && elementFormControlApi.describeElementControl(node);
      if (elementEntry) {
        if (elementRoots.has(elementEntry.root)) return;
        elementRoots.add(elementEntry.root);
        targets.push(elementEntry);
        return;
      }

      const kind = editableTargetApi.getGenericFormControlKind(node);
      if (kind === "checkbox" || kind === "radio") {
        const name = String(node.name || "");
        const rootNode = typeof node.getRootNode === "function" ? node.getRootNode() : doc;
        const existing = name && targets.find(function (entry) {
          return entry.kind === kind &&
            entry.name === name &&
            entry.form === (node.form || null) &&
            entry.rootNode === rootNode;
        });
        if (existing) {
          existing.targets.push(node);
        } else {
          targets.push({
            form: node.form || null,
            kind,
            name,
            rootNode,
            target: node,
            targets: [node]
          });
        }
        return;
      }
      if (kind) {
        targets.push({ kind, target: node, targets: [node] });
        return;
      }

      const editable = editableTargetApi.findEditableTarget(node);
      if (!editable || seen.has(editable)) return;
      seen.add(editable);
      if (isSensitiveFormControl(editable)) return;
      const fieldKey = smartFillApi.inferFieldKeyForSmartFill(editable);
      if (!fieldKey) {
        targets.push({ kind: "fallback", target: editable, targets: [editable] });
        return;
      }
      targets.push({ fieldKey, target: editable, targets: [editable] });
    });

    return targets.filter(function (entry) { return !hasAutoFillTargetValue(entry); });
  }

  function collectPageFavoriteProfile(doc, editableTargetApi, smartFillApi) {
    if (!doc || !editableTargetApi || !smartFillApi) return {};
    const profile = {};
    const seen = new Set();
    Array.from(resolveAutoFillScope(doc).querySelectorAll(
      'input, textarea, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]'
    )).forEach(function (node) {
      const target = node;
      if (isOwnUiNode(target)) return;
      if (seen.has(target)) return;
      seen.add(target);
      if (String(target.tagName || "").toUpperCase() === "INPUT" && /^(?:button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/i.test(String(target.type || "text"))) return;
      const value = String(target.isContentEditable ? target.textContent || "" : target.value || "");
      if (!value.trim() || isSensitiveFormControl(target)) return;
      const fieldKey = smartFillApi.inferFieldKeyForSmartFill(target, {
        document: doc,
        includeDisabledReadonly: true
      });
      if (fieldKey && !profile[fieldKey]) profile[fieldKey] = value;
    });
    return profile;
  }

  const api = {
    collectPageAutoFillTargets,
    collectPageFavoriteProfile,
    generateFallbackAutoFillValue,
    hasAutoFillTargetValue,
    isSensitiveFormControl
  };

  rootScope.ChromeTestDataPageFormFill = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
