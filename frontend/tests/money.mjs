import test from "node:test";
import assert from "node:assert/strict";
import { formatMoney } from "../src/lib/money.ts";
test("currency scale and safe minor units", () => {
  assert.equal(
    formatMoney({ currency: "USD", minorUnits: 9007199254740991 }),
    "$90,071,992,547,409.91",
  );
  assert.equal(formatMoney({ currency: "JPY", minorUnits: 31 }), "¥31");
  assert.equal(formatMoney({ currency: "USD", minorUnits: -1 }), "-$0.01");
  assert.match(formatMoney({ currency: "KWD", minorUnits: 1001 }), /1\.001$/);
  assert.throws(
    () => formatMoney({ currency: "USD", minorUnits: 2.1 }),
    RangeError,
  );
});
