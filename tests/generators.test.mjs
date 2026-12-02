import test from "node:test";
import assert from "node:assert/strict";
import generatorsPkg from "../extension/src/generators.js";
import fieldMetaPkg from "../extension/src/field-meta.js";

const {
  CREDIT_CODE_ALPHABET,
  GeneratedFieldLabels,
  formatProfileForCopy,
  generateAddress,
  generateAccountNumber,
  generateFieldValue,
  generateBankCardNumber,
  generateCompanyName,
  generateChineseIdNumber,
  generateChineseName,
  generateEmailAddress,
  generateLandlineNumber,
  generateMobileNumber,
  generatePostalCode,
  generateProfile,
  generateUnifiedSocialCreditCode,
  inferRegionFromProfile,
  REGION_FIELD_KEYS,
  REGIONS,
  rerollProfileRegion,
  validateBankCardNumber,
  validateChineseIdNumber,
  validateOrganizationCode,
  validateUnifiedSocialCreditCode,
  validateUnifiedSocialCreditCodeStructure
} = generatorsPkg;
const { getFieldDefinitions, getFieldKeys } = fieldMetaPkg;

function createRng(values) {
  let index = 0;
  return function rng() {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

test("generateUnifiedSocialCreditCode returns 18 chars with valid checksum", () => {
  const code = generateUnifiedSocialCreditCode(createRng([0.02, 0.14, 0.31, 0.48, 0.52, 0.67, 0.73, 0.89]));

  assert.equal(code.length, 18);
  assert.match(code, /^[0-9A-Z]{18}$/);
  for (const char of code) {
    assert.equal(CREDIT_CODE_ALPHABET.includes(char), true);
  }
  assert.equal(validateUnifiedSocialCreditCode(code), true);
});

test("generateUnifiedSocialCreditCode follows GB 32100 structure", () => {
  for (let i = 0; i < 200; i += 1) {
    const code = generateUnifiedSocialCreditCode();
    assert.equal(code.slice(0, 2), "91");
    assert.equal(REGIONS.some((region) => region.code === code.slice(2, 8)), true);
    assert.equal(validateOrganizationCode(code.slice(8, 17)), true, code);
    assert.equal(validateUnifiedSocialCreditCodeStructure(code), true, code);
  }
});

test("validateOrganizationCode accepts real codes and rejects bad check digits", () => {
  assert.equal(validateOrganizationCode("M000100Y4"), true);
  assert.equal(validateOrganizationCode("M000100Y5"), false);
  assert.equal(validateUnifiedSocialCreditCodeStructure("91350100M000100Y43"), true);
});

test("validateUnifiedSocialCreditCodeStructure rejects checksum-only codes", () => {
  // 仅最后一位校验码正确、组织机构代码校验位错误
  const base17 = "91110101ABCDEFGH1";
  const alphabet = CREDIT_CODE_ALPHABET;
  const weights = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];
  let sum = 0;
  for (let i = 0; i < 17; i += 1) sum += alphabet.indexOf(base17[i]) * weights[i];
  const code = base17 + alphabet[(31 - (sum % 31)) % 31];
  assert.equal(validateUnifiedSocialCreditCode(code), true);
  assert.equal(validateUnifiedSocialCreditCodeStructure(code), false);
});

test("generateChineseName returns a compact Chinese full name", () => {
  const name = generateChineseName(createRng([0.01, 0.24, 0.77, 0.41]));

  assert.match(name, /^[\u4e00-\u9fa5]{2,3}$/);
});

test("generateCompanyName returns a compact Chinese company name", () => {
  const companyName = generateCompanyName(createRng([0.05, 0.21, 0.34, 0.48, 0.62]));

  assert.match(companyName, /^[\u4e00-\u9fa5]{4,}(有限责任公司|有限公司|集团有限公司|科技有限公司)$/);
});

test("generateChineseIdNumber returns legal birthday and checksum", () => {
  const idNumber = generateChineseIdNumber(createRng([0.05, 0.17, 0.39, 0.44, 0.62, 0.86, 0.21]));

  assert.equal(idNumber.length, 18);
  assert.match(idNumber, /^\d{17}[\dX]$/);
  assert.equal(validateChineseIdNumber(idNumber), true);

  const birth = idNumber.slice(6, 14);
  const year = Number(birth.slice(0, 4));
  const month = Number(birth.slice(4, 6));
  const day = Number(birth.slice(6, 8));

  const currentYear = new Date().getFullYear();
  assert.equal(year >= currentYear - 66 && year <= currentYear - 16, true);
  assert.equal(month >= 1 && month <= 12, true);
  assert.equal(day >= 1 && day <= 31, true);
});

test("generateChineseIdNumber keeps age between 16 and 65 as of now", () => {
  const now = new Date(2026, 9, 19);
  const oldestIdNumber = generateChineseIdNumber(createRng([0, 0, 0]), now);
  const youngestIdNumber = generateChineseIdNumber(createRng([0, 0.999999, 0]), now);

  assert.equal(oldestIdNumber.slice(6, 14), "19601020");
  assert.equal(youngestIdNumber.slice(6, 14), "20101019");
  assert.equal(validateChineseIdNumber(oldestIdNumber), true);
  assert.equal(validateChineseIdNumber(youngestIdNumber), true);
});

test("generateChineseIdNumber clamps leap-day birthdays to a valid date", () => {
  const now = new Date(2024, 1, 29);
  const youngestIdNumber = generateChineseIdNumber(createRng([0, 0.999999, 0]), now);
  const oldestIdNumber = generateChineseIdNumber(createRng([0, 0, 0]), now);

  assert.equal(youngestIdNumber.slice(6, 14), "20080229");
  assert.equal(oldestIdNumber.slice(6, 14), "19580301");
});

test("generateBankCardNumber returns number with luhn checksum", () => {
  const bankCard = generateBankCardNumber(createRng([0.11, 0.28, 0.35, 0.57, 0.63, 0.79, 0.91]));

  assert.match(bankCard, /^\d{16,19}$/);
  assert.equal(validateBankCardNumber(bankCard), true);
});

test("generateAccountNumber returns a 6 to 12 digit numeric account", () => {
  const account = generateAccountNumber(createRng([0.31, 0.42, 0.58, 0.67, 0.74, 0.86, 0.93]));

  assert.match(account, /^\d{6,12}$/);
});

test("generateMobileNumber returns a mainland mobile number", () => {
  const mobile = generateMobileNumber(createRng([0.08, 0.33, 0.49, 0.61, 0.75, 0.94]));

  assert.match(mobile, /^1[3-9]\d{9}$/);
});

test("generateEmailAddress only uses reserved, undeliverable domains", () => {
  const email = generateEmailAddress(createRng([0.07, 0.18, 0.29, 0.41, 0.55, 0.68, 0.82]));

  assert.match(email, /^[a-z][a-z0-9]{4,10}@(example\.com|example\.org|example\.net|test\.example)$/);
});

test("generateLandlineNumber returns a mainland landline number", () => {
  const landline = generateLandlineNumber(createRng([0.09, 0.22, 0.37, 0.44, 0.58, 0.63, 0.79, 0.91]));

  assert.match(landline, /^0\d{2,3}-[2-8]\d{6,7}$/);
});

test("generateAddress returns a constrained Chinese address format", () => {
  const address = generateAddress(createRng([0.03, 0.16, 0.28, 0.35, 0.47, 0.59, 0.66, 0.74, 0.83, 0.95]));

  assert.match(address, /^[\u4e00-\u9fa5]{5,16}[\u4e00-\u9fa5]{2,6}路\d{1,3}号[\u4e00-\u9fa5]{2,6}小区\d{1,2}栋\d{1,2}单元\d{2,4}室$/);
  assert.equal(address.length >= 8 && address.length <= 45, true);
});

test("generatePostalCode returns a six digit postal code", () => {
  assert.match(generatePostalCode(createRng([0.42])), /^\d{6}$/);
});

test("generateProfile returns all fixed fields and formatProfileForCopy keeps stable order", () => {
  const profile = generateProfile(createRng([0.04, 0.12, 0.27, 0.36, 0.48, 0.58, 0.67, 0.81, 0.93]));

  assert.deepEqual(Object.keys(profile), getFieldKeys());
  assert.equal(validateUnifiedSocialCreditCode(profile.creditCode), true);
  assert.match(profile.companyName, /^[\u4e00-\u9fa5]{4,}(有限责任公司|有限公司|集团有限公司|科技有限公司)$/);
  assert.equal(validateChineseIdNumber(profile.idNumber), true);
  assert.equal(validateBankCardNumber(profile.bankCard), true);
  assert.match(profile.account, /^\d{6,12}$/);
  assert.match(profile.fullName, /^[\u4e00-\u9fa5]{2,3}$/);
  assert.match(profile.mobile, /^1[3-9]\d{9}$/);
  assert.match(profile.email, /^[a-z][a-z0-9]{4,10}@(example\.com|example\.org|example\.net|test\.example)$/);
  assert.match(profile.landline, /^0\d{2,3}-[2-8]\d{6,7}$/);
  assert.match(profile.address, /^[\u4e00-\u9fa5]{5,16}[\u4e00-\u9fa5]{2,6}路\d{1,3}号[\u4e00-\u9fa5]{2,6}小区\d{1,2}栋\d{1,2}单元\d{2,4}室$/);
  assert.equal(profile.address.length >= 8 && profile.address.length <= 45, true);
  assert.match(profile.postalCode, /^\d{6}$/);

  const formatted = formatProfileForCopy(profile);
  const lines = formatted.split("\n");

  assert.deepEqual(
    lines,
    getFieldDefinitions().map(function (definition) {
      return `${GeneratedFieldLabels[definition.key]}: ${profile[definition.key]}`;
    })
  );

  assert.deepEqual(formatProfileForCopy(profile, ["companyName", "mobile"]).split("\n"), [
    `公司名称: ${profile.companyName}`,
    `手机号: ${profile.mobile}`
  ]);
});

test("generateFieldValue regenerates only the requested field shape", () => {
  const mobile = generateFieldValue("mobile", createRng([0.08, 0.33, 0.49, 0.61, 0.75, 0.94]));
  const email = generateFieldValue("email", createRng([0.07, 0.18, 0.29, 0.41, 0.55, 0.68, 0.82]));
  const landline = generateFieldValue("landline", createRng([0.09, 0.22, 0.37, 0.44, 0.58, 0.63, 0.79, 0.91]));
  const account = generateFieldValue("account", createRng([0.31, 0.42, 0.58, 0.67, 0.74, 0.86, 0.93]));
  const address = generateFieldValue("address", createRng([0.03, 0.16, 0.28, 0.35, 0.47, 0.59, 0.66, 0.74, 0.83, 0.95]));
  const idNumber = generateFieldValue("idNumber", createRng([0.05, 0.17, 0.39, 0.44, 0.62, 0.86, 0.21]));
  const creditCode = generateFieldValue("creditCode", createRng([0.02, 0.14, 0.31, 0.48, 0.52, 0.67, 0.73, 0.89]));
  const companyName = generateFieldValue("companyName", createRng([0.05, 0.21, 0.34, 0.48, 0.62]));
  const postalCode = generateFieldValue("postalCode", createRng([0.42]));

  assert.match(mobile, /^1[3-9]\d{9}$/);
  assert.match(email, /^[a-z][a-z0-9]{4,10}@(example\.com|example\.org|example\.net|test\.example)$/);
  assert.match(landline, /^0\d{2,3}-[2-8]\d{6,7}$/);
  assert.match(account, /^\d{6,12}$/);
  assert.match(address, /^[\u4e00-\u9fa5]{5,16}[\u4e00-\u9fa5]{2,6}路\d{1,3}号[\u4e00-\u9fa5]{2,6}小区\d{1,2}栋\d{1,2}单元\d{2,4}室$/);
  assert.equal(validateChineseIdNumber(idNumber), true);
  assert.equal(validateUnifiedSocialCreditCode(creditCode), true);
  assert.match(companyName, /^[\u4e00-\u9fa5]{4,}(有限责任公司|有限公司|集团有限公司|科技有限公司)$/);
  assert.match(postalCode, /^\d{6}$/);
  assert.equal(generateFieldValue("unknown"), "");
});

test("generateProfile keeps region-linked fields consistent", () => {
  for (let i = 0; i < 100; i += 1) {
    const profile = generateProfile();
    const region = REGIONS.find((item) => item.code === profile.idNumber.slice(0, 6));
    assert.ok(region, profile.idNumber);
    assert.equal(profile.creditCode.slice(2, 8), region.code);
    assert.equal(profile.address.startsWith(region.province + region.city + region.district), true, profile.address);
    assert.equal(profile.postalCode, region.postalCode);
    assert.equal(profile.landline.startsWith(region.areaCode + "-"), true, profile.landline);
  }
});

test("generateFieldValue keeps region of the given profile when regenerating one field", () => {
  const profile = generateProfile();
  const region = inferRegionFromProfile(profile);
  for (let i = 0; i < 20; i += 1) {
    assert.equal(generateFieldValue("idNumber", undefined, profile).slice(0, 6), region.code);
    assert.equal(generateFieldValue("creditCode", undefined, profile).slice(2, 8), region.code);
    assert.equal(generateFieldValue("postalCode", undefined, profile), region.postalCode);
    assert.equal(generateFieldValue("landline", undefined, profile).startsWith(region.areaCode + "-"), true);
    assert.equal(generateFieldValue("address", undefined, profile).startsWith(region.province + region.city + region.district), true);
  }
});

test("inferRegionFromProfile falls back through address, postal code and landline", () => {
  const region = REGIONS.find((item) => item.code === "330106");
  assert.equal(inferRegionFromProfile({ address: "浙江省杭州市西湖区文昌路1号" }), region);
  assert.equal(inferRegionFromProfile({ postalCode: "310000" }), region);
  assert.equal(inferRegionFromProfile({ landline: "0571-88886666" }), region);
  assert.equal(inferRegionFromProfile({ idNumber: "999999199001011234" }), null);
  assert.equal(inferRegionFromProfile(null), null);
});

test("rerollProfileRegion moves every region field to another region and keeps the rest", () => {
  for (let i = 0; i < 30; i += 1) {
    const profile = generateProfile();
    const before = inferRegionFromProfile(profile);
    const next = rerollProfileRegion(profile);
    const after = inferRegionFromProfile(next);
    assert.notEqual(after, before);
    assert.equal(next.creditCode.slice(2, 8), after.code);
    assert.equal(next.postalCode, after.postalCode);
    assert.equal(next.landline.startsWith(after.areaCode + "-"), true);
    assert.equal(next.address.startsWith(after.province + after.city + after.district), true);
    for (const key of Object.keys(profile)) {
      if (!REGION_FIELD_KEYS.includes(key)) assert.equal(next[key], profile[key]);
    }
    assert.equal(profile.idNumber.slice(0, 6), before.code, "input profile is not mutated");
  }
});
