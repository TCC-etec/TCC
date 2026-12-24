import { test } from "node:test";
import assert from "node:assert/strict";
import { Prisma, StockMovementType, EntryMethod, ProductUnit } from "../src/generated/prisma/client.js";
import { monthlyStockReport, reportYear } from "../src/helpers/stock-monthly-report.js";

test("relatório separa unidades, doações e ajustes e preenche meses vazios", () => {
  const rows = monthlyStockReport(2026, [
    { type: StockMovementType.ENTRY, entryMethod: EntryMethod.DONATION, createdAt: new Date("2026-03-10T12:00:00Z"),
      items: [{ quantity: new Prisma.Decimal("2.5"), product: { unit: ProductUnit.KG } },
        { quantity: new Prisma.Decimal("1"), product: { unit: ProductUnit.L } }] },
    { type: StockMovementType.EXIT, entryMethod: null, createdAt: new Date("2026-03-20T12:00:00Z"),
      items: [{ quantity: new Prisma.Decimal("1.25"), product: { unit: ProductUnit.KG } }] },
    { type: StockMovementType.ADJUSTMENT, entryMethod: null, createdAt: new Date("2026-03-20T12:00:00Z"), items: [] },
  ]);
  assert.equal(rows.length, 12);
  assert.equal(rows[2].entries, 1);
  assert.equal(rows[2].exits, 1);
  assert.equal(rows[2].donations, 1);
  assert.deepEqual(rows[2].quantities.KG, { entries: "2.5", exits: "1.25", donations: "2.5" });
  assert.equal(rows[2].quantities.L.entries, "1");
  assert.equal(rows[0].entries, 0);
});

test("virada do ano usa o fuso da instituição", () => {
  const date = new Date("2027-01-01T01:00:00Z");
  assert.equal(reportYear(date), 2026);
  const rows = monthlyStockReport(2026, [{ type: StockMovementType.ENTRY, entryMethod: EntryMethod.COLLECTION,
    createdAt: date, items: [] }]);
  assert.equal(rows[11].entries, 1);
  assert.equal(rows[11].donations, 0);
});
