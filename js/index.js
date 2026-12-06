/**
 * Validation and parsing utilities for Uzbekistan tax & banking identifiers:
 * - PINFL / JShShIR (14 digits, ICAO 7-3-1 checksum + DOB & gender extraction)
 * - INN / STIR (9 digits format check; Tax Committee check-digit formula is private)
 * - MXIK / IKPU (17 digits classification code)
 * - MFO (5 digits) & Bank Account (20 digits with balance account & currency info)
 */

const PINFL_WEIGHTS = [7, 3, 1];

const CENTURY_GENDER = {
  1: { century: 1800, gender: "male" },
  2: { century: 1800, gender: "female" },
  3: { century: 1900, gender: "male" },
  4: { century: 1900, gender: "female" },
  5: { century: 2000, gender: "male" },
  6: { century: 2000, gender: "female" },
};

function normalizeDigits(value) {
  return String(value ?? "").trim().replace(/\s+/g, "");
}

function isValidCalendarDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Computes the 14th check digit for the first 13 digits of an Uzbekistan PINFL.
 * @param {string} first13
 * @returns {number}
 */
export function computePinflCheckDigit(first13) {
  const s = normalizeDigits(first13);
  if (!/^\d{13}$/.test(s)) {
    throw new TypeError("first13 must contain exactly 13 digits");
  }
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += Number(s[i]) * PINFL_WEIGHTS[i % 3];
  }
  return sum % 10;
}

/**
 * Parses and validates an Uzbekistan 14-digit PINFL (JShShIR).
 * @param {string} pinfl
 * @returns {{ valid: boolean, reason?: string, gender?: "male"|"female", birthDate?: string, regionCode?: string }}
 */
export function parsePinfl(pinfl) {
  const s = normalizeDigits(pinfl);
  if (!/^\d{14}$/.test(s)) {
    return { valid: false, reason: "PINFL must contain exactly 14 digits" };
  }

  const meta = CENTURY_GENDER[Number(s[0])];
  if (!meta) {
    return { valid: false, reason: "First digit must be between 1 and 6" };
  }

  const day = Number(s.slice(1, 3));
  const month = Number(s.slice(3, 5));
  const year = meta.century + Number(s.slice(5, 7));

  if (!isValidCalendarDate(year, month, day)) {
    return { valid: false, reason: "Invalid birth date encoded in PINFL" };
  }

  const expectedDigit = computePinflCheckDigit(s.slice(0, 13));
  if (Number(s[13]) !== expectedDigit) {
    return { valid: false, reason: "Invalid PINFL check digit" };
  }

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");

  return {
    valid: true,
    gender: meta.gender,
    birthDate: `${year}-${mm}-${dd}`,
    regionCode: s.slice(7, 10),
  };
}

export function validatePinfl(pinfl) {
  return parsePinfl(pinfl).valid;
}

/**
 * Validates Uzbekistan 9-digit INN (STIR) format.
 * Note: Uzbekistan Tax Committee does not publish the check-digit algorithm publicly,
 * so this validates strict 9-digit numeric format and rejects all-zero / all-same digits.
 * @param {string} inn
 * @returns {boolean}
 */
export function validateInn(inn) {
  const s = normalizeDigits(inn);
  if (!/^\d{9}$/.test(s)) return false;
  if (/^(\d)\1{8}$/.test(s)) return false;
  return true;
}

/**
 * Validates and parses Uzbekistan 17-digit MXIK (IKPU) classification code.
 * @param {string} mxik
 */
export function parseMxik(mxik) {
  const s = normalizeDigits(mxik);
  if (!/^\d{17}$/.test(s)) {
    return { valid: false, reason: "MXIK (IKPU) must contain exactly 17 digits" };
  }
  return {
    valid: true,
    group: s.slice(0, 3),
    classCode: s.slice(3, 5),
    position: s.slice(5, 7),
    subposition: s.slice(7, 10),
    brand: s.slice(10, 13),
    attribute: s.slice(13, 17),
  };
}

export function validateMxik(mxik) {
  return parseMxik(mxik).valid;
}

/**
 * Validates Uzbekistan 5-digit bank MFO code.
 * @param {string} mfo
 * @returns {boolean}
 */
export function validateMfo(mfo) {
  const s = normalizeDigits(mfo);
  return /^\d{5}$/.test(s) && s !== "00000";
}

/**
 * Validates and parses Uzbekistan 20-digit bank account number.
 * @param {string} account
 */
export function parseBankAccount(account) {
  const s = normalizeDigits(account);
  if (!/^\d{20}$/.test(s)) {
    return { valid: false, reason: "Bank account must contain exactly 20 digits" };
  }
  return {
    valid: true,
    balanceAccount: s.slice(0, 5),
    currencyCode: s.slice(5, 8),
    controlKey: s[8],
    clientCode: s.slice(9, 17),
    sequenceNumber: s.slice(17, 20),
  };
}

export function validateBankAccount(account) {
  return parseBankAccount(account).valid;
}
