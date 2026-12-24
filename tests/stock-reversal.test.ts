import { test } from "node:test";
import assert from "node:assert/strict";
import { StockMovementType } from "../src/generated/prisma/client.js";
import { reversalType } from "../src/helpers/stock-reversal.js";
import { reconciliationSchema, reversalSchema } from "../src/validators/stock.validator.js";

test("estorno compensa entradas e saídas e recusa ajustes", () => {
  assert.equal(reversalType(StockMovementType.ENTRY), StockMovementType.EXIT);
  assert.equal(reversalType(StockMovementType.EXIT), StockMovementType.ENTRY);
  assert.equal(reversalType(StockMovementType.ADJUSTMENT), null);
});
test("reconciliação respeita precisão e capacidade", () => {
  assert.equal(reconciliationSchema.safeParse({ physical: "0.125", notes: "Contagem fictícia" }).success, true);
  assert.equal(reconciliationSchema.safeParse({ physical: 0, notes: "Contagem fictícia" }).success, true);
  assert.equal(reconciliationSchema.safeParse({ physical: 0.0001, notes: "Contagem fictícia" }).success, false);
  assert.equal(reconciliationSchema.safeParse({ physical: "100000000000", notes: "Contagem fictícia" }).success, false);
  assert.equal(reversalSchema.safeParse({ reason: "" }).success, false);
});
