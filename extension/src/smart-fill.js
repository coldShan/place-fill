(function (rootScope) {
  "use strict";

  function getFieldMetaApi() {
    if (rootScope.ChromeTestDataFieldMeta) return rootScope.ChromeTestDataFieldMeta;
    if (typeof require === "function") {
      try {
        return require("./field-meta.js");
      } catch (_) {}
    }
    return {
      getFieldIconName: function () {
        return "";
      },
      getFieldKeys: function () {
        return [];
      },
      getFieldLabel: function () {
        return "";
      },
      isSupportedFieldKey: function () {
        return false;
      }
    };
  }

  const fieldMetaApi = getFieldMetaApi();

  function getOfflineFormSnapshotApi() {
    if (rootScope.ChromeTestDataOfflineFormSnapshot) return rootScope.ChromeTestDataOfflineFormSnapshot;
    if (typeof require === "function") {
      try {
        require("../generated/offline-form-snapshot-api.js");
        return rootScope.ChromeTestDataOfflineFormSnapshot || null;
      } catch (_) {}
    }
    return null;
  }

  const offlineFormSnapshotApi = getOfflineFormSnapshotApi();

  // exact：去掉空格和分隔符后与属性名或标签全等
  // patterns：在任意提示文本中出现即命中
  // labels：只匹配去掉「请输入」、括号说明等修饰后的字段自身名称，用于「法人」「供应商」这类
  //         放在标题或说明里就不再代表字段含义的词
  // 同分时排在前面的优先
  const FIELD_MATCHERS = [
    {
      // 字面上接近可填字段、实际不是的内容；命中后按「未识别」处理
      fieldKey: null,
      exact: ["captcha", "verifycode", "verificationcode", "vcode", "smscode", "yanzhengma", "yzm", "ip", "ipaddr", "ipaddress", "macaddr", "macaddress"],
      patterns: [
        /验证码|校验码|动态码/u,
        /(?:IP|MAC|URL|网站?|网页|主页|网关|链接|接口|服务器|图片|文件|下载|回调)\s*地址/iu,
        // 「项目名称」「商品名称」等不是人名，避免被 name="name" 带偏
        /^(?!.*姓名).*(?<!公司|企业|单位|机构|组织|集团|厂商|商户|商家|主体|供应商|客户|开户|账户|用户|联系人)名称/u,
        /(?:医保|社保|就诊|会员|校园|学生|门禁|储值|购物|加油|SIM)卡号?/iu
      ],
      // 「身份证有效期」「手机运营商」等说的是附属信息，不是号码本身
      labels: [/(?:有效期|期限|日期|时间|金额|费用|类型|类别|状态|照片|图片|附件|扫描件|复印件|区号|运营商|机关|称谓|标签|备注|说明)$/u]
    },
    {
      fieldKey: "creditCode",
      exact: ["uscc", "creditcode", "socialcreditcode", "unifiedsocialcreditcode", "tongyishehuixinyongdaima", "tyshxydm", "taxno", "taxnumber", "taxid", "taxpayerid", "taxpayerno", "businesslicenseno", "shuihao", "nsrsbh", "yyzzh"],
      patterns: [/信用代码/u, /税号/u, /纳税人?识别[号码]/u, /税务登记证?号/u, /营业执照(?:注册)?(?:号|编号)/u, /credit\s*code/i, /\buscc\b/i, /social\s*credit/i]
    },
    {
      fieldKey: "idNumber",
      exact: ["idcard", "idnumber", "idno", "identityno", "certno", "certnumber", "shenfenzheng", "shenfenzhenghao", "shenfenzhenghaoma", "sfz", "sfzh", "zjhm"],
      patterns: [/身份证/u, /身份号码/u, /证件号/u, /identity/i, /id[\s_-]*card/i, /id[\s_-]*no/i, /cert/i]
    },
    {
      fieldKey: "bankCard",
      exact: ["bankcard", "bankcardno", "cardno", "cardnumber", "debitcard", "yinhangkahao", "yhk", "yhkh", "bankaccount", "bankaccountno", "bankaccountnumber", "bankacct", "bankacctno", "yinhangzhanghao", "yhzh", "kaihuzhanghao", "khzh"],
      patterns: [/银行卡/u, /卡号/u, /银行账[号户]/u, /开户账[号户]/u, /对公账[号户]/u, /(?:收款|付款)[人方]?账[号户]/u, /bank\s*card/i, /bank[\s_-]*(?:account|acct)/i, /\bcard\s*(?:no|number)?\b/i]
    },
    {
      fieldKey: "account",
      exact: ["account", "accountname", "accountno", "accountnumber", "loginaccount", "loginname", "userid", "useraccount", "username", "zhanghao", "zh", "loginid", "dengluming", "dlm"],
      patterns: [/账号/u, /账户/u, /登录账号/u, /登录名/u, /用户名/u, /\baccount\b/i, /\buser[\s_-]*name\b/i, /\blogin[\s_-]*(?:account|name|id)?\b/i],
      // 银行、开户、收款语境下的“账号”是银行账号，交给 bankCard
      excludes: [/银行|开户|对公|收款|付款|bank/i]
    },
    {
      fieldKey: "mobile",
      exact: ["mobile", "mobilephone", "phone", "phonenumber", "telephone", "tel", "contactphone", "contactnumber", "cellphone", "mobileno", "phoneno", "telno", "shouji", "shoujihao", "shoujihaoma", "sj", "sjh", "dianhua", "lianxidianhua", "lxdh", "lxfs"],
      // 单说「电话」按手机号处理；固话和单位电话交给 landline
      patterns: [/手机/u, /(?<!固定|办公|座机|公司|单位|企业)电话(?!区号|会议)/u, /\bmobile\b/i, /\bphone\b/i, /\btel\b/i],
      labels: [/联系方式$/u]
    },
    {
      fieldKey: "email",
      exact: ["email", "emailaddress", "mail", "mailbox", "youxiang", "yx", "dzyx", "dzyj"],
      patterns: [/邮箱/u, /电子邮件(?!主题|标题|内容|模板)/u, /邮件地址/u, /\be-?mail\b/i]
    },
    {
      fieldKey: "landline",
      exact: ["landline", "fixedphone", "fixedtelephone", "officephone", "gudingdianhua", "zuoji", "gddh"],
      patterns: [/固定电话/u, /固话/u, /座机/u, /(?:办公|公司|单位|企业)电话/u, /\blandline\b/i, /\bfixed\s*(?:phone|telephone|line)\b/i, /\boffice\s*phone\b/i]
    },
    {
      fieldKey: "address",
      exact: ["address", "detailaddress", "postaladdress", "shippingaddress", "contactaddress", "homeaddress", "companyaddress", "registeredaddress", "dizhi", "xxdz", "zhuzhi", "txdz", "zcdz"],
      patterns: [/地址/u, /住址/u, /\baddress\b/i],
      labels: [/(?:注册地|居住地|住所|经营场所|办公场所)$/u]
    },
    {
      fieldKey: "postalCode",
      exact: ["postalcode", "postcode", "zipcode", "zip", "youzhengbianma", "youbian", "yzbm", "yb"],
      patterns: [/邮政编码/u, /邮编/u, /postal[\s_-]*code/i, /post[\s_-]*code/i, /zip[\s_-]*code/i]
    },
    {
      fieldKey: "fullName",
      // name="name" 太常见，只按 patterns 计分，不能压过「公司名称」这类标签
      exact: ["fullname", "realname", "contactname", "contactperson", "linkman", "legalperson", "legalrepresentative", "applicantname", "receivername", "consignee", "xingming", "xm", "lianxiren", "lxr", "fddbr", "jbr", "shr"],
      patterns: [/姓名/u, /联系人(?!.*(?:职务|职位|部门|关系|类型|类别|编号))/u, /\bfull\s*name\b/i, /\breal\s*name\b/i, /\bname\b/i],
      labels: [
        // 「经办人」「收货人」等角色填人名；招投标和承发包的「人」通常是单位
        /^(?!.*(?:机器人|是否|纳税人|投标人|招标人|中标人|采购人|发包人|承包人)).*人$/u,
        /(?:法人代表|名字)$/u,
        /^(?:银行|收款|付款)?户名$/u
      ]
    },
    {
      fieldKey: "companyName",
      exact: ["company", "companyname", "enterprisename", "firmname", "corporationname", "suppliername", "vendorname", "unitname", "gongsimingcheng", "gsmc", "qiyemingcheng", "qymc", "dwmc", "gysmc"],
      patterns: [/(?:公司|企业|单位|机构|组织|集团|厂商|商户|商家|主体|供应商|客户|开户)名称/u, /(?:公司|企业|单位)(?:全称|名$)/u, /(?:工作|就职|任职|所在)单位/u, /发票抬头/u, /\bcompany\b/i, /\benterprise\b/i, /\bfirm\b/i, /corporation/i],
      labels: [/^(?:供应商|供货商|甲方|乙方|企业|开户名)$/u, /公司$/u, /(?:投标人|招标人|中标人|采购人|发包人|承包人)$/u]
    }
  ];

  const AUTOCOMPLETE_MAP = {
    email: "email",
    postalcode: "postalCode",
    streetaddress: "address",
    addressline1: "address",
    addressline2: "address",
    tel: "mobile",
    telareacode: "landline",
    tellocal: "landline",
    tellocalprefix: "landline",
    tellocalsuffix: "landline",
    telnational: "mobile",
    name: "fullName",
    ccname: "fullName"
  };
  const STORAGE_KEY = "ctdp.smartFillOverrides.v1";
  const MANUAL_FIELD_OVERRIDE_NONE = "__none__";
  const AI_FIELD_MAPPING_STORAGE_KEY = "ctdp.aiFieldMappings.v1";
  const AI_OVERRIDE_CONFIDENCE = rootScope.ChromeTestDataAiRecognition && typeof rootScope.ChromeTestDataAiRecognition.AI_OVERRIDE_CONFIDENCE === "number"
    ? rootScope.ChromeTestDataAiRecognition.AI_OVERRIDE_CONFIDENCE
    : 0.82;
  const AI_SUPPLEMENT_CONFIDENCE = rootScope.ChromeTestDataAiRecognition && typeof rootScope.ChromeTestDataAiRecognition.AI_SUPPLEMENT_CONFIDENCE === "number"
    ? rootScope.ChromeTestDataAiRecognition.AI_SUPPLEMENT_CONFIDENCE
    : 0.65;
  const SANITIZED_FRAME_SCOPE = "*";
  const storageCacheEntries = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  const fallbackCacheEntry = { loaded: false, loadPromise: null, map: {} };
  const aiStorageCacheEntries = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  const fallbackAiCacheEntry = { loaded: false, loadPromise: null, map: {} };

  function normalizeText(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[\s_\-:]+/g, "");
  }

  function getSupportedFieldKeys() {
    return fieldMetaApi.getFieldKeys();
  }

  function isSupportedFieldKey(fieldKey) {
    return fieldMetaApi.isSupportedFieldKey(fieldKey);
  }

  function getEnvLocation(env) {
    if (env && env.location) return env.location;
    try {
      if (typeof location !== "undefined") return location;
    } catch (_) {}
    return null;
  }

  function getEnvDocument(env) {
    if (env && env.document) return env.document;
    if (typeof document !== "undefined") return document;
    return null;
  }

  function getStorageArea(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "storageArea")) return env.storageArea || null;
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (_) {}
    return null;
  }

  function getCacheEntry(env) {
    const storageArea = getStorageArea(env);
    if (!storageArea || !storageCacheEntries) return fallbackCacheEntry;
    if (!storageCacheEntries.has(storageArea)) {
      storageCacheEntries.set(storageArea, { loaded: false, loadPromise: null, map: {} });
    }
    return storageCacheEntries.get(storageArea);
  }

  function getAiCacheEntry(env) {
    const storageArea = getStorageArea(env);
    if (!storageArea || !aiStorageCacheEntries) return fallbackAiCacheEntry;
    if (!aiStorageCacheEntries.has(storageArea)) {
      aiStorageCacheEntries.set(storageArea, { loaded: false, loadPromise: null, map: {} });
    }
    return aiStorageCacheEntries.get(storageArea);
  }

  function readStorageValue(storageArea, key) {
    if (!storageArea || typeof storageArea.get !== "function") return Promise.resolve(undefined);
    return new Promise(function (resolve) {
      let settled = false;
      function done(result) {
        if (settled) return;
        settled = true;
        resolve(result && typeof result === "object" ? result[key] : undefined);
      }
      try {
        const maybePromise = storageArea.get([key], done);
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(done, function () {
            done({});
          });
        }
      } catch (_) {
        done({});
      }
    });
  }

  function writeStorageValue(storageArea, key, value) {
    if (!storageArea || typeof storageArea.set !== "function") return Promise.resolve(false);
    return new Promise(function (resolve) {
      let settled = false;
      function done(ok) {
        if (settled) return;
        settled = true;
        resolve(ok !== false);
      }
      try {
        const maybePromise = storageArea.set({ [key]: value }, function () {
          done(!(typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError));
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(function () {
            done(true);
          }, function () {
            done(false);
          });
        }
      } catch (_) {
        done(false);
      }
    });
  }

  function removeStorageValue(storageArea, key) {
    if (!storageArea || typeof storageArea.remove !== "function") return Promise.resolve(false);
    return new Promise(function (resolve) {
      let settled = false;
      function done(ok) {
        if (settled) return;
        settled = true;
        resolve(ok !== false);
      }
      try {
        const maybePromise = storageArea.remove(key, function () {
          done(true);
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(function () {
            done(true);
          }, function () {
            done(false);
          });
        }
      } catch (_) {
        done(false);
      }
    });
  }

  function getWindowName(env) {
    if (env && typeof env.windowName === "string") return env.windowName;
    if (typeof window !== "undefined" && typeof window.name === "string") return window.name;
    return "";
  }

  function getFrameElement(env) {
    if (env && Object.prototype.hasOwnProperty.call(env, "frameElement")) return env.frameElement;
    if (typeof window !== "undefined") {
      try {
        return window.frameElement;
      } catch (_) {
        return null;
      }
    }
    return null;
  }

  function getFrameScope(env) {
    const frameElement = getFrameElement(env);
    const frameParts = [
      normalizeText(getWindowName(env)),
      normalizeText(frameElement && frameElement.getAttribute && frameElement.getAttribute("id")),
      normalizeText(frameElement && frameElement.getAttribute && frameElement.getAttribute("name")),
      normalizeText(frameElement && frameElement.getAttribute && frameElement.getAttribute("src"))
    ].filter(Boolean);

    return frameParts.length ? frameParts.join("|") : "top";
  }

  let scopeResolver = null;

  function setScopeResolver(resolver) {
    scopeResolver = typeof resolver === "function" ? resolver : null;
  }

  // Annotations and AI mappings share one scope: env.scope, then the injected resolver, then the
  // host fallback scope. Without any of them there is no scope, so nothing is read or written.
  function getPageScope(env) {
    if (env && typeof env.scope === "string" && env.scope) return env.scope;
    if (scopeResolver) {
      try {
        const resolved = scopeResolver();
        if (typeof resolved === "string" && resolved) return resolved;
      } catch (_) {}
    }
    const systemScope = rootScope.ChromeTestDataSystemScope;
    const currentLocation = getEnvLocation(env);
    if (systemScope && typeof systemScope.getFallbackScope === "function" && currentLocation) {
      try {
        const fallback = systemScope.getFallbackScope(currentLocation);
        if (typeof fallback === "string") return fallback;
      } catch (_) {}
    }
    return "";
  }

  function getSiteScope(env) {
    return getPageScope(env);
  }

  function isEditableCandidate(node) {
    if (!node || node.disabled || node.readOnly) return false;
    const tagName = String(node.tagName || "").toUpperCase();
    if (tagName === "TEXTAREA") return true;
    if (tagName === "INPUT") {
      const type = String(node.type || "text").toLowerCase();
      return !["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"].includes(type);
    }
    return !!node.isContentEditable;
  }

  function getEditableCandidates(env) {
    const doc = getEnvDocument(env);
    if (!doc || typeof doc.querySelectorAll !== "function") return [];
    return Array.from(doc.querySelectorAll('input, textarea, [contenteditable], [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]')).filter(isEditableCandidate);
  }

  // 同一轮同步计算里（识别、指纹、autocomplete）会多次读取同一字段的快照；
  // 结果按元素缓存到当前任务结束，避免重复扫描整页
  let offlineFieldCache = null;

  function getOfflineFieldCache() {
    if (offlineFieldCache) return offlineFieldCache;
    offlineFieldCache = new Map();
    const clear = function () {
      offlineFieldCache = null;
    };
    if (typeof queueMicrotask === "function") queueMicrotask(clear);
    else Promise.resolve().then(clear);
    return offlineFieldCache;
  }

  function getOfflineFormField(element, env) {
    if (!offlineFormSnapshotApi || typeof offlineFormSnapshotApi.buildOfflineFormFieldSnapshot !== "function") return null;
    if (!element || typeof element !== "object") return null;
    const doc = getEnvDocument(env);
    const includeDisabledReadonly = !!(env && env.includeDisabledReadonly);
    const cache = getOfflineFieldCache();
    const cached = cache.get(element);
    if (cached && cached.doc === doc && cached.includeDisabledReadonly === includeDisabledReadonly) return cached.field;
    const field = offlineFormSnapshotApi.buildOfflineFormFieldSnapshot(element, {
      document: doc,
      includeDisabledReadonly: includeDisabledReadonly
    });
    cache.set(element, { doc: doc, field: field, includeDisabledReadonly: includeDisabledReadonly });
    return field;
  }

  function getLabelTexts(element) {
    if (!Array.isArray(element && element.labels)) return [];
    return element.labels
      .map(function (label) {
        return label && (label.textContent || label.innerText || "");
      })
      .filter(Boolean);
  }

  // 去掉标签里的修饰，只留字段名称本身：「* 请输入法人（必填）：」→「法人」
  function normalizeLabelText(value) {
    return String(value || "")
      .replace(/[（(【[][^）)】\]]*[）)】\]]/gu, "")
      .replace(/[\s*＊:：。.…]+/gu, "")
      .replace(/^请?(?:输入|填写|录入)(?:您的|你的)?/u, "");
  }

  // 权重不高于此值的提示来自字段周围（分组标题、相邻文字等），不是字段自身的属性
  const SURROUNDING_HINT_MAX_WEIGHT = 45;

  // isContext：标题、整段说明这类文字，不会是字段名称本身，不参与 matcher.labels 匹配
  function createHintGroup(weight, values, isContext) {
    return {
      isContext: isContext === true,
      weight,
      values: (Array.isArray(values) ? values : [values]).filter(Boolean)
    };
  }

  function collectHintGroups(element, env) {
    if (!element) return [];
    const offlineField = getOfflineFormField(element, env);
    if (offlineField) {
      // 字段有自己的标签时不再参考周围文字，否则「联系人信息」下的「备注」会被当成姓名
      const hasOwnLabel = [offlineField.ariaLabel].concat(offlineField.labels || [], offlineField.labelledByTexts || [])
        .some(function (text) { return normalizeLabelText(text) !== ""; });
      return [
        createHintGroup(110, offlineField.labels || []),
        createHintGroup(105, offlineField.labelledByTexts || []),
        createHintGroup(100, offlineField.ariaLabel),
        // 表格里的字段名写在左边一格或列标题里，字段没有自己的标签时就当标签用
        createHintGroup(hasOwnLabel ? 55 : 110, offlineField.tableHeaders || []),
        createHintGroup(90, [offlineField.name, offlineField.id]),
        createHintGroup(75, offlineField.placeholder),
        createHintGroup(45, offlineField.fieldsetLegends || [], true),
        createHintGroup(35, offlineField.sectionHeadings || [], true),
        createHintGroup(30, offlineField.siblingTexts || []),
        createHintGroup(20, offlineField.contextText, true)
      ].filter(function (group) {
        return group.values.length > 0 && !(hasOwnLabel && group.weight <= SURROUNDING_HINT_MAX_WEIGHT);
      });
    }

    return [
      createHintGroup(110, getLabelTexts(element)),
      createHintGroup(100, [
        element.getAttribute && element.getAttribute("aria-label"),
        element.ariaLabel
      ]),
      createHintGroup(90, [
        element.getAttribute && element.getAttribute("name"),
        element.getAttribute && element.getAttribute("id")
      ]),
      createHintGroup(75, element.getAttribute && element.getAttribute("placeholder"))
    ].filter(function (group) {
      return group.values.length > 0;
    });
  }

  function scoreMatcher(matcher, hintGroups) {
    let bestScore = 0;
    hintGroups.forEach(function (group) {
      group.values.forEach(function (hint) {
        if (Array.isArray(matcher.excludes) && matcher.excludes.some(function (pattern) {
          return pattern.test(String(hint || ""));
        })) return;
        const normalizedHint = normalizeText(hint);
        const labelText = matcher.labels && !group.isContext ? normalizeLabelText(hint) : "";
        if (
          (normalizedHint && matcher.exact.includes(normalizedHint)) ||
          (labelText && matcher.labels.some(function (pattern) { return pattern.test(labelText); }))
        ) {
          bestScore = Math.max(bestScore, group.weight + 20);
        }
        if (
          matcher.patterns.some(function (pattern) {
            return pattern.test(String(hint || ""));
          })
        ) {
          bestScore = Math.max(bestScore, group.weight);
        }
      });
    });
    return bestScore;
  }

  function getFieldFingerprintBase(element) {
    if (!element) return "";
    const parts = [
      "tag=" + normalizeText(element.tagName),
      "type=" + normalizeText(element.type),
      "id=" + normalizeText(element.getAttribute && element.getAttribute("id")),
      "name=" + normalizeText(element.getAttribute && element.getAttribute("name")),
      "autocomplete=" + normalizeText(element.getAttribute && element.getAttribute("autocomplete")),
      "placeholder=" + normalizeText(element.getAttribute && element.getAttribute("placeholder")),
      "aria=" + normalizeText(element.getAttribute && element.getAttribute("aria-label")),
      "labels=" + getLabelTexts(element).map(normalizeText).join("|")
    ];
    return parts.join("&");
  }

  function getFieldFingerprint(element, env) {
    const offlineField = getOfflineFormField(element, env);
    if (offlineField && offlineField.fingerprint) return offlineField.fingerprint;
    const base = getFieldFingerprintBase(element);
    if (!base) return "";
    const matches = getEditableCandidates(env).filter(function (candidate) {
      return getFieldFingerprintBase(candidate) === base;
    });
    if (matches.length <= 1) return base;
    const index = matches.indexOf(element);
    return base + "#" + String(index >= 0 ? index + 1 : 1);
  }

  function buildStorageKey(pageScope, frameScope, fieldFingerprint) {
    return [pageScope, frameScope, fieldFingerprint].filter(Boolean).join("::");
  }

  function parseStorageKey(key) {
    const parts = String(key || "").split("::");
    if (parts.length !== 3) return null;
    if (!parts[0] || !parts[1] || !parts[2]) return null;
    return {
      pageScope: parts[0],
      frameScope: parts[1],
      fieldFingerprint: parts[2]
    };
  }

  function getTargetStorageKey(element, env) {
    if (!element) return "";
    const pageScope = getPageScope(env);
    if (!pageScope) return "";
    return buildStorageKey(pageScope, getFrameScope(env), getFieldFingerprint(element, env));
  }

  function getSanitizedStorageKey(element, env) {
    if (!element) return "";
    const siteScope = getSiteScope(env);
    if (!siteScope) return "";
    return buildStorageKey(siteScope, SANITIZED_FRAME_SCOPE, getFieldFingerprint(element, env));
  }

  function normalizeOverrideMap(overrides) {
    const nextMap = {};
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) return nextMap;
    Object.keys(overrides).forEach(function (key) {
      if (!parseStorageKey(key)) return;
      if (overrides[key] !== MANUAL_FIELD_OVERRIDE_NONE && !isSupportedFieldKey(overrides[key])) return;
      nextMap[key] = overrides[key];
    });
    return nextMap;
  }

  function normalizeAiFieldMappingMap(mappings) {
    const nextMap = {};
    if (!mappings || typeof mappings !== "object" || Array.isArray(mappings)) return nextMap;
    Object.keys(mappings).forEach(function (key) {
      const entry = mappings[key];
      if (!parseStorageKey(key)) return;
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
      if (!isSupportedFieldKey(entry.fieldKey)) return;
      const confidence = Number(entry.confidence);
      if (!Number.isFinite(confidence)) return;
      nextMap[key] = {
        confidence: Math.max(0, Math.min(1, confidence)),
        fieldKey: entry.fieldKey,
        localFieldKey: isSupportedFieldKey(entry.localFieldKey) ? entry.localFieldKey : "",
        updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : ""
      };
    });
    return nextMap;
  }

  function readOverrideMap(env) {
    return { ...getCacheEntry(env).map };
  }

  function notifyLocalAnnotationChanged(env) {
    if (env && env.suppressLocalAnnotationSync) return;
    try {
      if (typeof chrome === "undefined" || !chrome.runtime || typeof chrome.runtime.sendMessage !== "function") return;
      chrome.runtime.sendMessage({ type: "sync-local-annotation-file" }, function () {
        void chrome.runtime.lastError;
      });
    } catch (_) {}
  }

  function writeOverrideMap(nextMap, env) {
    const storageArea = getStorageArea(env);
    const cacheEntry = getCacheEntry(env);
    const normalizedMap = normalizeOverrideMap(nextMap);
    // 保留空对象，避免最后一项数据被删除后从旧镜像恢复标注。
    const writePromise = writeStorageValue(storageArea, STORAGE_KEY, normalizedMap);
    return Promise.resolve(writePromise).then(function (ok) {
      if (ok !== false) {
        cacheEntry.loaded = true;
        cacheEntry.map = normalizedMap;
        notifyLocalAnnotationChanged(env);
      }
      return ok;
    });
  }

  function getNormalizedOverrideMap(env) {
    return normalizeOverrideMap(readOverrideMap(env));
  }

  function loadManualFieldOverrides(env) {
    const storageArea = getStorageArea(env);
    const cacheEntry = getCacheEntry(env);
    if (cacheEntry.loaded) return Promise.resolve(getNormalizedOverrideMap(env));
    if (cacheEntry.loadPromise) return cacheEntry.loadPromise;
    cacheEntry.loadPromise = readStorageValue(storageArea, STORAGE_KEY).then(function (stored) {
      cacheEntry.map = normalizeOverrideMap(stored);
      cacheEntry.loaded = true;
      cacheEntry.loadPromise = null;
      return { ...cacheEntry.map };
    });
    return cacheEntry.loadPromise;
  }

  function readAiFieldMappingMap(env) {
    return { ...getAiCacheEntry(env).map };
  }

  function writeAiFieldMappingMap(nextMap, env) {
    const storageArea = getStorageArea(env);
    const cacheEntry = getAiCacheEntry(env);
    const normalizedMap = normalizeAiFieldMappingMap(nextMap);
    cacheEntry.loaded = true;
    cacheEntry.map = normalizedMap;
    const keys = Object.keys(normalizedMap);
    if (!keys.length) return removeStorageValue(storageArea, AI_FIELD_MAPPING_STORAGE_KEY);
    return writeStorageValue(storageArea, AI_FIELD_MAPPING_STORAGE_KEY, normalizedMap);
  }

  function getNormalizedAiFieldMappingMap(env) {
    return normalizeAiFieldMappingMap(readAiFieldMappingMap(env));
  }

  function loadAiFieldMappings(env) {
    const storageArea = getStorageArea(env);
    const cacheEntry = getAiCacheEntry(env);
    if (cacheEntry.loaded) return Promise.resolve(getNormalizedAiFieldMappingMap(env));
    if (cacheEntry.loadPromise) return cacheEntry.loadPromise;
    cacheEntry.loadPromise = readStorageValue(storageArea, AI_FIELD_MAPPING_STORAGE_KEY).then(function (stored) {
      cacheEntry.map = normalizeAiFieldMappingMap(stored);
      cacheEntry.loaded = true;
      cacheEntry.loadPromise = null;
      return { ...cacheEntry.map };
    });
    return cacheEntry.loadPromise;
  }

  function replaceAiFieldMappings(mappings, env) {
    return writeAiFieldMappingMap(normalizeAiFieldMappingMap(mappings), env);
  }

  function clearAiFieldMappings(env) {
    return writeAiFieldMappingMap({}, env);
  }

  function getAiFieldMapping(element, env) {
    const key = getTargetStorageKey(element, env);
    const mappings = getNormalizedAiFieldMappingMap(env);
    const mapping = mappings[key];
    return mapping && isSupportedFieldKey(mapping.fieldKey) ? mapping : null;
  }

  function applyAiFieldMappings(fields, env) {
    const entries = Array.isArray(fields) ? fields : [];
    const pageScope = getPageScope(env);
    const frameScope = getFrameScope(env);
    if (!pageScope || !frameScope) return Promise.resolve(false);
    const mappings = getNormalizedAiFieldMappingMap(env);
    const updatedAt = new Date().toISOString();
    entries.forEach(function (entry) {
      if (!entry || typeof entry !== "object") return;
      const fingerprint = String(entry.fingerprint || "").trim();
      const fieldKey = String(entry.fieldKey || "").trim();
      const confidence = Number(entry.confidence);
      if (!fingerprint || !isSupportedFieldKey(fieldKey) || !Number.isFinite(confidence)) return;
      mappings[buildStorageKey(pageScope, frameScope, fingerprint)] = {
        confidence: Math.max(0, Math.min(1, confidence)),
        fieldKey,
        localFieldKey: isSupportedFieldKey(entry.localFieldKey) ? entry.localFieldKey : "",
        updatedAt
      };
    });
    return writeAiFieldMappingMap(mappings, env);
  }

  function getManualFieldOverride(element, env) {
    const exactKey = getTargetStorageKey(element, env);
    const siteKey = getSanitizedStorageKey(element, env);
    const overrides = getNormalizedOverrideMap(env);
    const override = overrides[exactKey] || overrides[siteKey];
    return override === MANUAL_FIELD_OVERRIDE_NONE || isSupportedFieldKey(override) ? override : null;
  }

  function setManualFieldOverride(element, fieldKey, env) {
    if (!element || (fieldKey !== MANUAL_FIELD_OVERRIDE_NONE && !isSupportedFieldKey(fieldKey))) return false;
    const key = getTargetStorageKey(element, env);
    if (!key) return false;
    const overrides = getNormalizedOverrideMap(env);
    overrides[key] = fieldKey;
    return writeOverrideMap(overrides, env);
  }

  function clearManualFieldOverride(element, env) {
    if (!element) return false;
    const key = getTargetStorageKey(element, env);
    if (!key) return false;
    const overrides = getNormalizedOverrideMap(env);
    if (!Object.prototype.hasOwnProperty.call(overrides, key)) return true;
    delete overrides[key];
    return writeOverrideMap(overrides, env);
  }

  function replaceManualFieldOverrides(overrides, env) {
    return writeOverrideMap(normalizeOverrideMap(overrides), env);
  }

  function inferByAutocomplete(element, env) {
    const offlineField = getOfflineFormField(element, env);
    const autocomplete = normalizeText(
      offlineField
        ? offlineField.autocomplete
        : element && element.getAttribute && element.getAttribute("autocomplete")
    );
    return AUTOCOMPLETE_MAP[autocomplete] || null;
  }

  function isElementPickerInput(element) {
    return !!(element && typeof element.closest === "function" && element.closest(
      ".el-select, .el-date-editor, .el-cascader, .el-picker-panel, .el-time-panel, .el-time-range-picker"
    ));
  }

  function inferLocalFieldKeyForSmartFill(element, env) {
    if (!element || isElementPickerInput(element)) return null;

    const byAutocomplete = inferByAutocomplete(element, env);
    if (byAutocomplete) return byAutocomplete;

    const hintGroups = collectHintGroups(element, env);
    let bestMatch = null;
    let bestScore = 0;
    for (const matcher of FIELD_MATCHERS) {
      const score = scoreMatcher(matcher, hintGroups);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = matcher.fieldKey;
      }
    }

    return bestMatch;
  }

  function inferFieldKeyForSmartFill(element, env) {
    if (!element || isElementPickerInput(element)) return null;

    const override = getManualFieldOverride(element, env);
    if (override === MANUAL_FIELD_OVERRIDE_NONE) return null;
    if (override) return override;

    const localFieldKey = inferLocalFieldKeyForSmartFill(element, env);
    const aiMapping = getAiFieldMapping(element, env);
    if (aiMapping && localFieldKey && aiMapping.confidence >= AI_OVERRIDE_CONFIDENCE) return aiMapping.fieldKey;
    if (localFieldKey) return localFieldKey;
    if (aiMapping && aiMapping.confidence >= AI_SUPPLEMENT_CONFIDENCE) return aiMapping.fieldKey;
    return null;
  }

  function formatSmartFillButtonLabel(fieldKey) {
    return fieldMetaApi.getFieldLabel(fieldKey) || "智能填充";
  }

  function getFieldIconName(fieldKey) {
    return fieldMetaApi.getFieldIconName(fieldKey) || "id-card";
  }

  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener(function (changes, areaName) {
      if (areaName !== "local" || !changes || !Object.prototype.hasOwnProperty.call(changes, STORAGE_KEY)) return;
      const cacheEntry = getCacheEntry();
      cacheEntry.map = normalizeOverrideMap(changes[STORAGE_KEY].newValue);
      cacheEntry.loaded = true;
    });
  }

  const api = {
    AI_FIELD_MAPPING_STORAGE_KEY,
    MANUAL_FIELD_OVERRIDE_NONE,
    applyAiFieldMappings,
    clearAiFieldMappings,
    clearManualFieldOverride,
    formatSmartFillButtonLabel,
    getFieldIconName,
    getFieldFingerprint,
    getSupportedFieldKeys,
    inferFieldKeyForSmartFill,
    inferLocalFieldKeyForSmartFill,
    loadAiFieldMappings,
    loadManualFieldOverrides,
    replaceAiFieldMappings,
    replaceManualFieldOverrides,
    setManualFieldOverride,
    setScopeResolver
  };

  rootScope.ChromeTestDataSmartFill = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
