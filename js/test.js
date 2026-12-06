import test from "node:test";
import assert from "node:assert/strict";
import {
  computePinflCheckDigit,
  parsePinfl,
  validatePinfl,
  validateInn,
  parseMxik,
  validateMxik,
  validateMfo,
  parseBankAccount,
  validateBankAccount,
} from "./index.js";

function makeSyntheticPinfl(first13) {
  return `${first13}${computePinflCheckDigit(first13)}`;
}

test("PINFL validates synthetic male 1990s PINFL and extracts fields", () => {
  const pinfl = makeSyntheticPinfl("3150592101001");
  const parsed = parsePinfl(pinfl);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.gender, "male");
  assert.equal(parsed.birthDate, "1992-05-15");
  assert.equal(parsed.regionCode, "101");
  assert.equal(validatePinfl(pinfl), true);
});

test("PINFL validates leap-day female 2000s PINFL and rejects bad check digit", () => {
  const validLeap = makeSyntheticPinfl("6290204202003");
  assert.equal(validatePinfl(validLeap), true);
  assert.equal(parsePinfl(validLeap).birthDate, "2004-02-29");

  const lastDigit = Number(validLeap[13]);
  const badCheck = `${validLeap.slice(0, 13)}${(lastDigit + 1) % 10}`;
  assert.equal(validatePinfl(badCheck), false);

  // 2003 is not a leap year -> Feb 29 must fail
  assert.equal(validatePinfl(makeSyntheticPinfl("6290203202003")), false);
  // First digit 7 is invalid
  assert.equal(validatePinfl(makeSyntheticPinfl("7150592101001")), false);
});

test("INN validates 9 digits and rejects all-same or wrong length", () => {
  assert.equal(validateInn("300000001"), true);
  assert.equal(validateInn(" 201 234 567 "), true);
  assert.equal(validateInn("111111111"), false);
  assert.equal(validateInn("12345678"), false);
  assert.equal(validateInn("12345678A"), false);
});

test("MXIK validates 17 digits and slices segments", () => {
  const parsed = parseMxik("01234567890123456");
  assert.equal(parsed.valid, true);
  assert.equal(parsed.group, "012");
  assert.equal(parsed.classCode, "34");
  assert.equal(parsed.position, "56");
  assert.equal(parsed.subposition, "789");
  assert.equal(parsed.brand, "012");
  assert.equal(parsed.attribute, "3456");
  assert.equal(validateMxik("0123456789012345"), false);
});

test("MFO and 20-digit bank account validation", () => {
  assert.equal(validateMfo("01018"), true);
  assert.equal(validateMfo("00000"), false);
  assert.equal(validateMfo("0101"), false);

  const acc = parseBankAccount("20208000100000001001");
  assert.equal(acc.valid, true);
  assert.equal(acc.balanceAccount, "20208");
  assert.equal(acc.currencyCode, "000");
  assert.equal(validateBankAccount("2020800010000000100"), false);
});
