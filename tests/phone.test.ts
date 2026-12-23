import assert from "node:assert/strict";
import test from "node:test";
import { formatPhone, isPhone } from "../app/utils/phone.ts";

/** One key at a time, as the form sees it. */
const type = (keys: string) => [...keys].reduce((typed, key) => formatPhone(typed + key), "");

test("a Kenyan number reads the same however it's typed", () => {
  for (const keys of ["0721596259", "721596259", "254721596259", "+254721596259", "+254 0721 596 259", "0721 596 259"]) {
    assert.equal(type(keys), "(254) 721 596 259", keys);
    assert.equal(formatPhone(keys), "(254) 721 596 259", `pasted ${keys}`);
  }
  assert.equal(type("0110123456"), "(254) 110 123 456");
  assert.ok(isPhone("(254) 721 596 259"));
  assert.ok(!isPhone("(254) 721 596 25"));
});

test("numbers from abroad are left as typed", () => {
  for (const keys of ["+971 50 123 4567", "+1 202 555 0143", "+86 138 0013 8000", "00971501234567"]) {
    assert.equal(type(keys), keys);
    assert.ok(isPhone(keys), keys);
  }
});

test("a number can be rubbed out", () => {
  let typed = "(254) 721 596 259";
  for (let n = 0; n < 20; n++) typed = formatPhone(typed.slice(0, -1));
  assert.equal(typed, "");
});
