import { test } from "node:test";
import assert from "node:assert/strict";
import { Prisma, StockMovementType } from "../src/generated/prisma/client.js";
import { calculateBalance } from "../src/helpers/stock-balance.js";

test("saldo inclui entradas, saídas e ajustes com sinal", () => {
  const rows = [
    { type: StockMovementType.ENTRY, quantity: new Prisma.Decimal("2.5") },
    { type: StockMovementType.EXIT, quantity: new Prisma.Decimal("5") },
    { type: StockMovementType.ADJUSTMENT, quantity: new Prisma.Decimal("-0.125") },
  ];
  assert.equal(calculateBalance(rows).toString(), "-2.625");
  assert.equal(calculateBalance([]).toString(), "0");
});
