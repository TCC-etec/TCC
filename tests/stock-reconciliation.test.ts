import { test } from "node:test";
import assert from "node:assert/strict";
import { reconciliationDifference } from "../src/helpers/stock-reconciliation.js";

test("diferença preserva frações e corrige saldo negativo", () => {
  assert.equal(reconciliationDifference("-1.5", "2.125").toString(), "3.625");
  assert.equal(reconciliationDifference("5", "0").toString(), "-5");
  assert.equal(reconciliationDifference("2", "2").toString(), "0");
  assert.throws(() => reconciliationDifference("2", "-1"), RangeError);
});
