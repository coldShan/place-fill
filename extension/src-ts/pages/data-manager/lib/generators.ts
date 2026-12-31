import { FIELD_KEYS, normalizeProfile, type ProfileFieldKey, type ProfileFieldMap } from "../page-model";

export type GeneratorsApi = {
  generateFieldValue?: (fieldKey: string, rng?: () => number, context?: unknown) => string;
  generateProfile?: () => Record<string, string>;
  validateBankCardNumber?: (value: string) => boolean;
  validateChineseIdNumber?: (value: string) => boolean;
  validateUnifiedSocialCreditCode?: (value: string) => boolean;
};

declare global {
  interface Window {
    ChromeTestDataGenerators?: GeneratorsApi;
  }
}

export function getGeneratorsApi(): GeneratorsApi {
  return (typeof window !== "undefined" && window.ChromeTestDataGenerators) || {};
}

// profile 为同组的其他字段；地区相关字段（身份证、信用代码、地址、邮编、座机）会沿用其中的地区
export function generateFieldValue(
  fieldKey: ProfileFieldKey,
  api: GeneratorsApi = getGeneratorsApi(),
  profile?: Partial<ProfileFieldMap>
): string {
  return typeof api.generateFieldValue === "function"
    ? String(api.generateFieldValue(fieldKey, undefined, profile) || "")
    : "";
}

export function generateRandomProfile(api: GeneratorsApi = getGeneratorsApi()): ProfileFieldMap {
  if (typeof api.generateProfile === "function") return normalizeProfile(api.generateProfile());
  return normalizeProfile(Object.fromEntries(FIELD_KEYS.map(function (fieldKey) {
    return [fieldKey, generateFieldValue(fieldKey, api)];
  })));
}
