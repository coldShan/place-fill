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
      getFieldDefinitions: function () {
        return [];
      },
      getFieldKeys: function () {
        return [];
      },
      getFieldLabel: function () {
        return "";
      }
    };
  }

  const CREDIT_CODE_ALPHABET = "0123456789ABCDEFGHJKLMNPQRTUWXY";
  const CREDIT_CODE_WEIGHTS = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];
  const ID_CARD_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const ID_CARD_CHECK_CODES = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];
  // GB 32100-2015：第 1 位登记管理部门（9 工商），第 2 位机构类别（1 企业），公司名称均为企业
  const CREDIT_CODE_PREFIX = "91";
  const ORG_CODE_WEIGHTS = [3, 7, 9, 10, 5, 8, 4, 2];
  const ORG_CODE_BODY_CHARS = "0123456789ABCDEFGHJKLMNPQRTUWXY";
  // 同一组数据共用一个地区：身份证地区码、信用代码登记机关码、地址、邮编、座机区号保持一致
  const REGIONS = Object.freeze([
    { code: "110101", province: "北京市", city: "", district: "东城区", postalCode: "100000", areaCode: "010" },
    { code: "120101", province: "天津市", city: "", district: "和平区", postalCode: "300000", areaCode: "022" },
    { code: "310101", province: "上海市", city: "", district: "黄浦区", postalCode: "200000", areaCode: "021" },
    { code: "500103", province: "重庆市", city: "", district: "渝中区", postalCode: "400000", areaCode: "023" },
    { code: "130102", province: "河北省", city: "石家庄市", district: "长安区", postalCode: "050000", areaCode: "0311" },
    { code: "140105", province: "山西省", city: "太原市", district: "小店区", postalCode: "030000", areaCode: "0351" },
    { code: "210102", province: "辽宁省", city: "沈阳市", district: "和平区", postalCode: "110000", areaCode: "024" },
    { code: "210202", province: "辽宁省", city: "大连市", district: "中山区", postalCode: "116000", areaCode: "0411" },
    { code: "220104", province: "吉林省", city: "长春市", district: "朝阳区", postalCode: "130000", areaCode: "0431" },
    { code: "230103", province: "黑龙江省", city: "哈尔滨市", district: "南岗区", postalCode: "150000", areaCode: "0451" },
    { code: "320102", province: "江苏省", city: "南京市", district: "玄武区", postalCode: "210000", areaCode: "025" },
    { code: "330106", province: "浙江省", city: "杭州市", district: "西湖区", postalCode: "310000", areaCode: "0571" },
    { code: "340104", province: "安徽省", city: "合肥市", district: "蜀山区", postalCode: "230000", areaCode: "0551" },
    { code: "350102", province: "福建省", city: "福州市", district: "鼓楼区", postalCode: "350000", areaCode: "0591" },
    { code: "350203", province: "福建省", city: "厦门市", district: "思明区", postalCode: "361000", areaCode: "0592" },
    { code: "360102", province: "江西省", city: "南昌市", district: "东湖区", postalCode: "330000", areaCode: "0791" },
    { code: "370102", province: "山东省", city: "济南市", district: "历下区", postalCode: "250000", areaCode: "0531" },
    { code: "370202", province: "山东省", city: "青岛市", district: "市南区", postalCode: "266000", areaCode: "0532" },
    { code: "410105", province: "河南省", city: "郑州市", district: "金水区", postalCode: "450000", areaCode: "0371" },
    { code: "420102", province: "湖北省", city: "武汉市", district: "江岸区", postalCode: "430000", areaCode: "027" },
    { code: "430104", province: "湖南省", city: "长沙市", district: "岳麓区", postalCode: "410000", areaCode: "0731" },
    { code: "440103", province: "广东省", city: "广州市", district: "荔湾区", postalCode: "510000", areaCode: "020" },
    { code: "440304", province: "广东省", city: "深圳市", district: "福田区", postalCode: "518000", areaCode: "0755" },
    { code: "450103", province: "广西壮族自治区", city: "南宁市", district: "青秀区", postalCode: "530000", areaCode: "0771" },
    { code: "460106", province: "海南省", city: "海口市", district: "龙华区", postalCode: "570000", areaCode: "0898" },
    { code: "510107", province: "四川省", city: "成都市", district: "武侯区", postalCode: "610000", areaCode: "028" },
    { code: "520102", province: "贵州省", city: "贵阳市", district: "南明区", postalCode: "550000", areaCode: "0851" },
    { code: "530102", province: "云南省", city: "昆明市", district: "五华区", postalCode: "650000", areaCode: "0871" },
    { code: "610113", province: "陕西省", city: "西安市", district: "雁塔区", postalCode: "710000", areaCode: "029" },
    { code: "620102", province: "甘肃省", city: "兰州市", district: "城关区", postalCode: "730000", areaCode: "0931" }
  ]);
  const BANK_CARD_PREFIXES = ["622202", "622848", "621226", "621700", "955880", "622262"];
  const BANK_CARD_LENGTHS = [16, 19];
  const MOBILE_PREFIXES = ["130", "131", "132", "133", "135", "136", "137", "138", "139", "150", "151", "152", "155", "156", "157", "158", "159", "166", "167", "170", "171", "172", "173", "175", "176", "177", "178", "180", "181", "182", "183", "185", "186", "187", "188", "189", "191", "193", "195", "196", "198", "199"];
  const EMAIL_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
  // RFC 2606 / RFC 6761 保留域名，永远不会投递到真实邮箱
  const EMAIL_DOMAINS = ["example.com", "example.org", "example.net", "test.example"];
  const ADDRESS_ROADS = ["安宁", "朝阳", "长乐", "春和", "德馨", "锦程", "瑞景", "松涛", "文昌", "云栖"];
  const ADDRESS_COMMUNITIES = ["澜庭", "锦苑", "景园", "兰庭", "清苑", "瑞府", "书苑", "星城", "雅苑", "悦府"];
  const COMPANY_REGION_PREFIXES = ["华东", "华南", "华北", "华中", "西南", "中科", "云栖", "青禾", "星海", "远望"];
  const COMPANY_BRAND_CHARS = ["安", "诚", "达", "峰", "光", "航", "华", "嘉", "科", "联", "铭", "诺", "启", "盛", "泰", "信", "远", "云", "智", "众"];
  const COMPANY_INDUSTRIES = ["科技", "信息", "数据", "网络", "电子", "软件", "商贸", "供应链", "生物", "咨询"];
  const COMPANY_SUFFIXES = ["有限公司", "有限责任公司", "集团有限公司", "科技有限公司"];
  const FAMILY_NAMES = ["赵", "钱", "孙", "李", "周", "吴", "郑", "王", "冯", "陈", "褚", "卫", "蒋", "沈", "韩", "杨", "朱", "秦", "许", "何", "吕", "张", "孔", "曹", "严", "华", "金", "魏", "陶", "姜"];
  const GIVEN_NAME_CHARS = ["安", "北", "晨", "岱", "恩", "帆", "歌", "禾", "嘉", "岚", "朗", "铭", "宁", "沛", "清", "然", "舒", "童", "唯", "熙", "言", "予", "舟", "知", "子", "远", "修", "祺", "衡", "悦"];
  const ID_CARD_MIN_AGE = 16;
  const ID_CARD_MAX_AGE = 65;
  const DAY_MS = 24 * 60 * 60 * 1000;
  const fieldMetaApi = getFieldMetaApi();
  const GeneratedFieldLabels = Object.freeze(
    Object.fromEntries(
      fieldMetaApi.getFieldDefinitions().map(function (definition) {
        return [definition.key, definition.label];
      })
    )
  );

  function pick(list, rng) {
    return list[randomInt(list.length, rng)];
  }

  function randomInt(max, rng) {
    const source = typeof rng === "function" ? rng : Math.random;
    const raw = Number(source());
    if (!Number.isFinite(raw)) return 0;
    const value = raw < 0 ? 0 : raw >= 1 ? 0.999999999999 : raw;
    return Math.floor(value * max);
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  function daysInMonth(year, month) {
    if (month === 2) return isLeapYear(year) ? 29 : 28;
    return [4, 6, 9, 11].includes(month) ? 30 : 31;
  }

  function getCreditCodeCheckChar(base17) {
    let sum = 0;
    for (let i = 0; i < base17.length; i += 1) {
      const char = base17[i];
      const index = CREDIT_CODE_ALPHABET.indexOf(char);
      if (index < 0) return "";
      sum += index * CREDIT_CODE_WEIGHTS[i];
    }
    const codePoint = (31 - (sum % 31)) % 31;
    return CREDIT_CODE_ALPHABET[codePoint];
  }

  function validateUnifiedSocialCreditCode(code) {
    if (!/^[0-9A-Z]{18}$/.test(code || "")) return false;
    const base17 = code.slice(0, 17);
    return getCreditCodeCheckChar(base17) === code.slice(17);
  }

  function getOrgCodeCharValue(char) {
    if (/^[0-9]$/.test(char)) return Number(char);
    if (/^[A-Z]$/.test(char)) return char.charCodeAt(0) - 55;
    return -1;
  }

  // GB 11714-1997 组织机构代码校验码：前 8 位本体代码加权求和
  function getOrgCodeCheckChar(body8) {
    let sum = 0;
    for (let i = 0; i < 8; i += 1) {
      const value = getOrgCodeCharValue(body8[i]);
      if (value < 0) return "";
      sum += value * ORG_CODE_WEIGHTS[i];
    }
    const check = 11 - (sum % 11);
    if (check === 10) return "X";
    if (check === 11) return "0";
    return String(check);
  }

  function validateOrganizationCode(code) {
    if (!/^[0-9A-Z]{8}[0-9X]$/.test(code || "")) return false;
    return getOrgCodeCheckChar(code.slice(0, 8)) === code.slice(8);
  }

  // 结构校验：校验位 + 第 3–8 位为数字行政区划码 + 第 9–17 位为合法组织机构代码
  function validateUnifiedSocialCreditCodeStructure(code) {
    if (!validateUnifiedSocialCreditCode(code)) return false;
    return /^\d{6}$/.test(code.slice(2, 8)) && validateOrganizationCode(code.slice(8, 17));
  }

  function generateOrganizationCode(rng) {
    let body = "";
    while (body.length < 8) {
      // 本体代码以数字为主，偶尔出现字母，接近真实分布
      body += randomInt(5, rng) === 0
        ? ORG_CODE_BODY_CHARS[10 + randomInt(ORG_CODE_BODY_CHARS.length - 10, rng)]
        : String(randomInt(10, rng));
    }
    return body + getOrgCodeCheckChar(body);
  }

  function generateUnifiedSocialCreditCode(rng, context) {
    const region = resolveRegion(context, rng);
    const base17 = CREDIT_CODE_PREFIX + region.code + generateOrganizationCode(rng);
    return base17 + getCreditCodeCheckChar(base17);
  }

  function findRegionByCode(code) {
    const normalized = String(code || "");
    for (let i = 0; i < REGIONS.length; i += 1) {
      if (REGIONS[i].code === normalized) return REGIONS[i];
    }
    return null;
  }

  function getRegionPrefix(region) {
    return region.province + region.city + region.district;
  }

  // 从已有数据推断地区，单独重新生成某个字段时保持与同组其他字段一致
  function inferRegionFromProfile(profile) {
    if (!profile || typeof profile !== "object") return null;
    const idNumber = String(profile.idNumber || "");
    const byId = /^\d{6}/.test(idNumber) ? findRegionByCode(idNumber.slice(0, 6)) : null;
    if (byId) return byId;
    const creditCode = String(profile.creditCode || "");
    const byCredit = creditCode.length >= 8 ? findRegionByCode(creditCode.slice(2, 8)) : null;
    if (byCredit) return byCredit;
    const address = String(profile.address || "");
    for (let i = 0; i < REGIONS.length; i += 1) {
      if (address && address.indexOf(getRegionPrefix(REGIONS[i])) === 0) return REGIONS[i];
    }
    const postalCode = String(profile.postalCode || "");
    for (let i = 0; i < REGIONS.length; i += 1) {
      if (postalCode && REGIONS[i].postalCode === postalCode) return REGIONS[i];
    }
    const landline = String(profile.landline || "");
    for (let i = 0; i < REGIONS.length; i += 1) {
      if (landline && landline.indexOf(REGIONS[i].areaCode + "-") === 0) return REGIONS[i];
    }
    return null;
  }

  // context 可以是地区对象，也可以是同组的 profile；都没有时随机选一个地区
  function resolveRegion(context, rng) {
    if (context && typeof context === "object") {
      if (context.region && findRegionByCode(context.region.code)) return findRegionByCode(context.region.code);
      if (typeof context.code === "string" && findRegionByCode(context.code)) return findRegionByCode(context.code);
      const inferred = inferRegionFromProfile(context.profile || context);
      if (inferred) return inferred;
    }
    return pick(REGIONS, rng);
  }

  function generateChineseName(rng) {
    const familyName = pick(FAMILY_NAMES, rng);
    const givenA = pick(GIVEN_NAME_CHARS, rng);
    const useTwoChars = randomInt(2, rng) === 1;
    if (!useTwoChars) return familyName + givenA;
    return familyName + givenA + pick(GIVEN_NAME_CHARS, rng);
  }

  function generateCompanyName(rng) {
    return [
      pick(COMPANY_REGION_PREFIXES, rng),
      pick(COMPANY_BRAND_CHARS, rng),
      pick(COMPANY_BRAND_CHARS, rng),
      pick(COMPANY_INDUSTRIES, rng),
      pick(COMPANY_SUFFIXES, rng)
    ].join("");
  }

  function getIdCheckChar(base17) {
    let sum = 0;
    for (let i = 0; i < base17.length; i += 1) sum += Number(base17[i]) * ID_CARD_WEIGHTS[i];
    return ID_CARD_CHECK_CODES[sum % 11];
  }

  function validateChineseIdNumber(idNumber) {
    if (!/^\d{17}[\dX]$/.test(idNumber || "")) return false;
    const birth = idNumber.slice(6, 14);
    const year = Number(birth.slice(0, 4));
    const month = Number(birth.slice(4, 6));
    const day = Number(birth.slice(6, 8));
    if (!year || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return false;
    return getIdCheckChar(idNumber.slice(0, 17)) === idNumber.slice(17);
  }

  function shiftYearsUtc(date, years) {
    const year = date.getFullYear() - years;
    const month = date.getMonth() + 1;
    const day = Math.min(date.getDate(), daysInMonth(year, month));
    return Date.UTC(year, month - 1, day);
  }

  // 出生日期范围：截至 now 年龄满 ID_CARD_MIN_AGE 岁且未满 ID_CARD_MAX_AGE + 1 岁
  function pickIdCardBirthDate(rng, now) {
    const today = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
    const latest = shiftYearsUtc(today, ID_CARD_MIN_AGE);
    const earliest = shiftYearsUtc(today, ID_CARD_MAX_AGE + 1) + DAY_MS;
    const totalDays = Math.round((latest - earliest) / DAY_MS) + 1;
    const birth = new Date(earliest + randomInt(totalDays, rng) * DAY_MS);
    return String(birth.getUTCFullYear()) + pad2(birth.getUTCMonth() + 1) + pad2(birth.getUTCDate());
  }

  function generateChineseIdNumber(rng, now, context) {
    const region = resolveRegion(context, rng);
    const birthDate = pickIdCardBirthDate(rng, now);
    const serial = String(100 + randomInt(900, rng));
    const base17 = region.code + birthDate + serial;
    return base17 + getIdCheckChar(base17);
  }

  function getLuhnCheckDigit(base) {
    let sum = 0;
    let shouldDouble = true;
    for (let i = base.length - 1; i >= 0; i -= 1) {
      let digit = Number(base[i]);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return String((10 - (sum % 10)) % 10);
  }

  function validateBankCardNumber(cardNumber) {
    const normalized = String(cardNumber || "");
    if (!/^\d{16,19}$/.test(normalized)) return false;
    return getLuhnCheckDigit(normalized.slice(0, -1)) === normalized.slice(-1);
  }

  function generateBankCardNumber(rng) {
    const prefix = pick(BANK_CARD_PREFIXES, rng);
    const totalLength = pick(BANK_CARD_LENGTHS, rng);
    let base = prefix;
    while (base.length < totalLength - 1) base += String(randomInt(10, rng));
    return base + getLuhnCheckDigit(base);
  }

  function generateAccountNumber(rng) {
    const length = 6 + randomInt(7, rng);
    let account = "";
    while (account.length < length) account += String(randomInt(10, rng));
    return account;
  }

  function generateMobileNumber(rng) {
    let mobile = pick(MOBILE_PREFIXES, rng);
    while (mobile.length < 11) mobile += String(randomInt(10, rng));
    return mobile;
  }

  function generateEmailAddress(rng) {
    const length = 5 + randomInt(7, rng);
    let local = EMAIL_CHARS[randomInt(26, rng)];
    while (local.length < length) local += EMAIL_CHARS[randomInt(EMAIL_CHARS.length, rng)];
    return local + "@" + pick(EMAIL_DOMAINS, rng);
  }

  function generateLandlineNumber(rng, context) {
    const areaCode = resolveRegion(context, rng).areaCode;
    const localLength = 7 + randomInt(2, rng);
    // 本地号码首位不为 0 或 1（0 为长途前缀，1 为特服号）
    let localNumber = String(2 + randomInt(7, rng));
    while (localNumber.length < localLength) localNumber += String(randomInt(10, rng));
    return areaCode + "-" + localNumber;
  }

  function generateAddress(rng, context) {
    const region = resolveRegion(context, rng);
    const road = pick(ADDRESS_ROADS, rng) + "路";
    const community = pick(ADDRESS_COMMUNITIES, rng) + "小区";
    const roadNo = String(1 + randomInt(300, rng));
    const buildingNo = String(1 + randomInt(20, rng));
    const unitNo = String(1 + randomInt(8, rng));
    const roomNo = String(101 + randomInt(8908, rng));
    return getRegionPrefix(region) + road + roadNo + "号" + community + buildingNo + "栋" + unitNo + "单元" + roomNo + "室";
  }

  function generatePostalCode(rng, context) {
    return resolveRegion(context, rng).postalCode;
  }

  // context：同组 profile（用于推断地区）或 { region }；为空时各字段独立随机
  function generateFieldValue(fieldKey, rng, context) {
    if (fieldKey === "creditCode") return generateUnifiedSocialCreditCode(rng, context);
    if (fieldKey === "companyName") return generateCompanyName(rng);
    if (fieldKey === "fullName") return generateChineseName(rng);
    if (fieldKey === "idNumber") return generateChineseIdNumber(rng, undefined, context);
    if (fieldKey === "bankCard") return generateBankCardNumber(rng);
    if (fieldKey === "account") return generateAccountNumber(rng);
    if (fieldKey === "mobile") return generateMobileNumber(rng);
    if (fieldKey === "email") return generateEmailAddress(rng);
    if (fieldKey === "landline") return generateLandlineNumber(rng, context);
    if (fieldKey === "address") return generateAddress(rng, context);
    if (fieldKey === "postalCode") return generatePostalCode(rng, context);
    return "";
  }

  const REGION_FIELD_KEYS = Object.freeze(["creditCode", "idNumber", "address", "postalCode", "landline"]);

  // 换一个地区重新生成全部地区相关字段，其余字段保持不变；用于一整轮填充结束后，避免地区一直不变
  function rerollProfileRegion(profile, rng) {
    const source = profile && typeof profile === "object" ? profile : {};
    const current = inferRegionFromProfile(source);
    const candidates = current && REGIONS.length > 1
      ? REGIONS.filter(function (region) { return region !== current; })
      : REGIONS;
    const context = { region: pick(candidates, rng) };
    const next = Object.assign({}, source);
    REGION_FIELD_KEYS.forEach(function (fieldKey) {
      if (Object.prototype.hasOwnProperty.call(source, fieldKey)) next[fieldKey] = generateFieldValue(fieldKey, rng, context);
    });
    return next;
  }

  function generateProfile(rng) {
    const context = { region: pick(REGIONS, rng) };
    return Object.fromEntries(
      fieldMetaApi.getFieldKeys().map(function (fieldKey) {
        return [fieldKey, generateFieldValue(fieldKey, rng, context)];
      })
    );
  }

  function formatProfileForCopy(profile, fieldKeys) {
    const orderedFieldKeys = Array.isArray(fieldKeys) ? fieldKeys.slice() : fieldMetaApi.getFieldKeys();
    return orderedFieldKeys
      .map(function (key) {
        return fieldMetaApi.getFieldLabel(key) + ": " + (profile && profile[key] ? profile[key] : "");
      })
      .join("\n");
  }

  const api = {
    CREDIT_CODE_ALPHABET,
    GeneratedFieldLabels,
    REGIONS,
    REGION_FIELD_KEYS,
    formatProfileForCopy,
    generateAddress,
    generateAccountNumber,
    generateBankCardNumber,
    generateCompanyName,
    generateChineseIdNumber,
    generateChineseName,
    generateEmailAddress,
    generateFieldValue,
    generateLandlineNumber,
    generateMobileNumber,
    generatePostalCode,
    generateProfile,
    generateUnifiedSocialCreditCode,
    inferRegionFromProfile,
    rerollProfileRegion,
    validateBankCardNumber,
    validateChineseIdNumber,
    validateOrganizationCode,
    validateUnifiedSocialCreditCode,
    validateUnifiedSocialCreditCodeStructure
  };

  rootScope.ChromeTestDataGenerators = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
