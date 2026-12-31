var ChromeTestDataOfflineFormSnapshotBundle = (function() {
  "use strict";
  const MAX_OFFLINE_FORM_FIELD_COUNT = 80;
  const MAX_TEXT_LENGTH = 60;
  const MAX_CONTEXT_TEXT_LENGTH = 160;
  const MAX_ANCESTOR_LABEL_DEPTH = 8;
  const MAX_CELL_LABEL_LENGTH = 30;
  const MAX_CELL_CONTROL_COUNT = 3;
  const CANDIDATE_SELECTOR = 'input, textarea, select, [contenteditable], [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';
  const CELL_CONTROL_SELECTOR = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable]';
  const COMPONENT_TABLE_SELECTOR = '.el-table, .ant-table, .vxe-table, [role="grid"]';
  const UNSUPPORTED_INPUT_TYPES = /* @__PURE__ */ new Set([
    "button",
    "checkbox",
    "color",
    "file",
    "hidden",
    "image",
    "password",
    "radio",
    "range",
    "reset",
    "submit"
  ]);
  function normalizeText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }
  function normalizeFingerprintText(value) {
    return String(value || "").trim().toLowerCase().replace(/[\s_\-:]+/g, "");
  }
  function truncateText(value, maxLength = MAX_TEXT_LENGTH) {
    const text = normalizeText(value);
    return text.length > maxLength ? text.slice(0, maxLength) : text;
  }
  function getText(element, maxLength = MAX_TEXT_LENGTH) {
    if (!element) return "";
    const node = element;
    return truncateText(node.textContent || node.innerText || "", maxLength);
  }
  function getAttribute(element, name) {
    if (!element || typeof element.getAttribute !== "function") return "";
    return truncateText(element.getAttribute(name) || "");
  }
  function uniqueTexts(values) {
    const seen = /* @__PURE__ */ new Set();
    const result = [];
    values.forEach(function(value) {
      const text = truncateText(value);
      if (!text || seen.has(text)) return;
      seen.add(text);
      result.push(text);
    });
    return result;
  }
  function labelsToArray(labels) {
    if (!labels) return [];
    return Array.from(labels);
  }
  function getLabelTexts(element) {
    return uniqueTexts(labelsToArray(element.labels).map(function(label) {
      return getText(label);
    }));
  }
  function findNearestAncestorLabelTexts(element) {
    let ancestor = element.parentElement;
    let depth = 0;
    while (ancestor && depth < MAX_ANCESTOR_LABEL_DEPTH) {
      if (typeof ancestor.querySelectorAll === "function") {
        const texts = uniqueTexts(Array.from(ancestor.querySelectorAll(":scope > label")).map(function(label) {
          return getText(label);
        }));
        if (texts.length) return texts;
      }
      ancestor = ancestor.parentElement;
      depth += 1;
    }
    return [];
  }
  function getDocument(optionsDocument, element) {
    return optionsDocument || element.ownerDocument || (typeof document !== "undefined" ? document : null);
  }
  function getReferencedTexts(element, attributeName, doc) {
    const currentDocument = getDocument(doc, element);
    if (!currentDocument || typeof currentDocument.getElementById !== "function") return [];
    return uniqueTexts(
      String(element.getAttribute(attributeName) || "").split(/\s+/).map(function(id) {
        return id ? getText(currentDocument.getElementById(id)) : "";
      })
    );
  }
  function getSiblingTexts(element) {
    return uniqueTexts([
      getText(element.previousElementSibling),
      getText(element.nextElementSibling)
    ]);
  }
  function getOptionTexts(element) {
    const tag = String(element.tagName || "").toLowerCase();
    if (tag !== "select" || !element.options) return [];
    return uniqueTexts(Array.from(element.options).map(function(option) {
      return getText(option) || truncateText(option.label || "");
    }));
  }
  function isVisibleElement(element) {
    if (element.hidden || getAttribute(element, "hidden") || getAttribute(element, "aria-hidden") === "true") return false;
    if (typeof element.getClientRects === "function" && element.getClientRects().length === 0) return false;
    const win = element.ownerDocument && element.ownerDocument.defaultView;
    if (win && typeof win.getComputedStyle === "function") {
      const style = win.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
    }
    return true;
  }
  function isFillableCandidate(element, includeDisabledReadonly = false) {
    if (!element || !includeDisabledReadonly && (element.disabled || element.readOnly) || !isVisibleElement(element)) return false;
    const tag = String(element.tagName || "").toLowerCase();
    if (tag === "textarea" || tag === "select") return true;
    if (tag === "input") {
      const type = String(element.type || getAttribute(element, "type") || "text").toLowerCase();
      return !UNSUPPORTED_INPUT_TYPES.has(type);
    }
    return element.isContentEditable === true;
  }
  function findFieldsetLegends(element) {
    const fieldset = typeof element.closest === "function" ? element.closest("fieldset") : null;
    const legend = fieldset && typeof fieldset.querySelector === "function" ? fieldset.querySelector("legend") : null;
    return uniqueTexts([getText(legend)]);
  }
  function findSectionHeadings(element) {
    const section = typeof element.closest === "function" ? element.closest('section, article, main, form, [role="form"]') : null;
    if (!section) return [];
    const heading = typeof section.querySelector === "function" ? section.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]') : null;
    return uniqueTexts([getText(heading)]);
  }
  function getCellLabelText(cell) {
    const text = getText(cell, MAX_CELL_LABEL_LENGTH + 1);
    return text.length <= MAX_CELL_LABEL_LENGTH && /[\p{L}\p{N}]/u.test(text) ? text : "";
  }
  function getSpan(cell, name) {
    const span = Number(cell.getAttribute(name));
    return Number.isInteger(span) && span > 1 ? span : 1;
  }
  function isHeaderRow(row) {
    const cells = Array.from(row.children);
    return cells.length > 1 && cells.every(function(cell) {
      return cell.tagName.toLowerCase() === "th";
    });
  }
  function findColumnHeaderText(cell, headerRow, table) {
    if (Array.from(table.querySelectorAll("[rowspan]")).some(function(item) {
      return getSpan(item, "rowspan") > 1;
    })) return "";
    let column = 0;
    for (let node = cell.previousElementSibling; node; node = node.previousElementSibling) column += getSpan(node, "colspan");
    for (const header of Array.from(headerRow.children)) {
      column -= getSpan(header, "colspan");
      if (column < 0) return getCellLabelText(header);
    }
    return "";
  }
  function findRowLabelText(cell) {
    if (cell.querySelectorAll(CELL_CONTROL_SELECTOR).length > MAX_CELL_CONTROL_COUNT) return "";
    for (let node = cell.previousElementSibling; node; node = node.previousElementSibling) {
      if (node.querySelector(CELL_CONTROL_SELECTOR)) return "";
      if (/[\p{L}\p{N}]/u.test(getText(node))) return getCellLabelText(node);
    }
    return "";
  }
  function findTableHeaders(element) {
    const cell = typeof element.closest === "function" ? element.closest("td, th") : null;
    const row = cell?.parentElement;
    const table = cell?.closest("table");
    if (!cell || !row || !table) return [];
    const headRows = table.querySelectorAll(":scope > thead > tr");
    if (headRows.length) {
      return uniqueTexts([headRows.length === 1 ? findColumnHeaderText(cell, headRows[0], table) : ""]);
    }
    const componentTable = table.closest(COMPONENT_TABLE_SELECTOR);
    if (componentTable) {
      const columnClass = Array.from(cell.classList).find(function(name) {
        return /^el-table_\d+_column_\d+$/.test(name);
      });
      return uniqueTexts([columnClass ? getCellLabelText(componentTable.querySelector("th." + columnClass)) : ""]);
    }
    const firstRow = table.querySelector(":scope > tbody > tr, :scope > tr");
    if (firstRow && firstRow !== row && isHeaderRow(firstRow)) {
      return uniqueTexts([findColumnHeaderText(cell, firstRow, table)]);
    }
    return uniqueTexts([findRowLabelText(cell)]);
  }
  function readFingerprintAttributes(element) {
    const tag = String(element.tagName || "").toLowerCase();
    return {
      ariaLabel: getAttribute(element, "aria-label"),
      autocomplete: getAttribute(element, "autocomplete"),
      id: getAttribute(element, "id"),
      labels: getLabelTexts(element),
      name: getAttribute(element, "name"),
      placeholder: getAttribute(element, "placeholder"),
      tag,
      type: tag === "input" ? String(element.type || getAttribute(element, "type") || "text").toLowerCase() : ""
    };
  }
  function buildFingerprintBase(field) {
    return [
      "tag=" + normalizeFingerprintText(field.tag),
      "type=" + normalizeFingerprintText(field.type),
      "id=" + normalizeFingerprintText(field.id),
      "name=" + normalizeFingerprintText(field.name),
      "autocomplete=" + normalizeFingerprintText(field.autocomplete),
      "placeholder=" + normalizeFingerprintText(field.placeholder),
      "aria=" + normalizeFingerprintText(field.ariaLabel),
      "labels=" + field.labels.map(normalizeFingerprintText).join("|")
    ].join("&");
  }
  function createFieldSnapshot(element, doc) {
    const attributes = readFingerprintAttributes(element);
    const labels = attributes.labels;
    const labelledByTexts = uniqueTexts([
      ...getReferencedTexts(element, "aria-labelledby", doc),
      ...labels.length ? [] : findNearestAncestorLabelTexts(element)
    ]);
    const describedByTexts = getReferencedTexts(element, "aria-describedby", doc);
    const fieldsetLegends = findFieldsetLegends(element);
    const optionTexts = getOptionTexts(element);
    const sectionHeadings = findSectionHeadings(element);
    const siblingTexts = getSiblingTexts(element);
    const tableHeaders = findTableHeaders(element);
    const nearbyText = getText(element.parentElement, MAX_CONTEXT_TEXT_LENGTH);
    return {
      ...attributes,
      contextText: uniqueTexts([
        ...labels,
        ...labelledByTexts,
        ...describedByTexts,
        ...fieldsetLegends,
        ...optionTexts,
        ...sectionHeadings,
        ...siblingTexts,
        ...tableHeaders,
        attributes.ariaLabel,
        attributes.placeholder,
        nearbyText
      ]).join(" "),
      describedByTexts,
      fieldsetLegends,
      labelledByTexts,
      optionTexts,
      sectionHeadings,
      siblingTexts,
      tableHeaders
    };
  }
  function buildOfflineFormSnapshot(options = {}) {
    const doc = options.document || (typeof document !== "undefined" ? document : null);
    const maxFields = Math.max(0, options.maxFields ?? MAX_OFFLINE_FORM_FIELD_COUNT);
    const fields = [];
    if (!doc || typeof doc.querySelectorAll !== "function") return { fields };
    const candidates = Array.from(doc.querySelectorAll(CANDIDATE_SELECTOR));
    const fingerprintCounts = /* @__PURE__ */ new Map();
    for (const candidate of candidates) {
      if (fields.length >= maxFields) break;
      if (!isFillableCandidate(candidate, options.includeDisabledReadonly === true)) continue;
      const field = createFieldSnapshot(candidate, doc);
      const fingerprintBase = buildFingerprintBase(field);
      const count = fingerprintCounts.get(fingerprintBase) || 0;
      fingerprintCounts.set(fingerprintBase, count + 1);
      fields.push({
        ...field,
        fingerprint: count ? fingerprintBase + "#" + String(count + 1) : fingerprintBase
      });
    }
    return { fields };
  }
  function buildOfflineFormFieldSnapshot(element, options = {}) {
    const candidate = element;
    const includeDisabledReadonly = options.includeDisabledReadonly === true;
    if (!isFillableCandidate(candidate, includeDisabledReadonly)) return null;
    const doc = options.document || candidate.ownerDocument || (typeof document !== "undefined" ? document : null);
    const field = createFieldSnapshot(candidate, doc);
    const fingerprintBase = buildFingerprintBase(field);
    if (!doc || typeof doc.querySelectorAll !== "function") {
      return { ...field, fingerprint: fingerprintBase };
    }
    let matchingIndex = 0;
    const candidates = Array.from(doc.querySelectorAll(CANDIDATE_SELECTOR));
    for (const item of candidates) {
      if (item !== candidate && buildFingerprintBase(readFingerprintAttributes(item)) !== fingerprintBase) continue;
      if (!isFillableCandidate(item, includeDisabledReadonly)) continue;
      matchingIndex += 1;
      if (item === candidate) {
        return {
          ...field,
          fingerprint: matchingIndex > 1 ? fingerprintBase + "#" + String(matchingIndex) : fingerprintBase
        };
      }
    }
    return { ...field, fingerprint: fingerprintBase };
  }
  const offlineFormSnapshotApi = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    MAX_OFFLINE_FORM_FIELD_COUNT,
    buildOfflineFormFieldSnapshot,
    buildOfflineFormSnapshot
  }, Symbol.toStringTag, { value: "Module" }));
  const rootScope = globalThis;
  rootScope.ChromeTestDataOfflineFormSnapshot = offlineFormSnapshotApi;
  return offlineFormSnapshotApi;
})();
