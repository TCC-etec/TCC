import { Prisma, StockMovementType, EntryMethod, ProductUnit } from "../generated/prisma/client.js";

export const REPORT_TIME_ZONE = "America/Sao_Paulo";
const monthFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: REPORT_TIME_ZONE, year: "numeric", month: "2-digit",
});

type ReportMovement = {
  type: StockMovementType;
  entryMethod: EntryMethod | null;
  createdAt: Date;
  items: { quantity: Prisma.Decimal; product: { unit: ProductUnit } }[];
};

// Quantidades de unidades diferentes nunca são somadas na mesma série.
export function monthlyStockReport(year: number, movements: ReportMovement[]) {
  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1, entries: 0, exits: 0, donations: 0,
    quantities: Object.fromEntries(Object.values(ProductUnit).map(unit =>
      [unit, { entries: new Prisma.Decimal(0), exits: new Prisma.Decimal(0), donations: new Prisma.Decimal(0) }]
    )) as Record<ProductUnit, { entries: Prisma.Decimal; exits: Prisma.Decimal; donations: Prisma.Decimal }>,
  }));
  for (const movement of movements) {
    const parts = monthFormatter.formatToParts(movement.createdAt);
    const localYear = Number(parts.find(part => part.type === "year")?.value);
    const month = Number(parts.find(part => part.type === "month")?.value);
    if (localYear !== year || month < 1 || month > 12 || movement.type === StockMovementType.ADJUSTMENT) continue;
    const row = months[month - 1];
    const isEntry = movement.type === StockMovementType.ENTRY;
    const isDonation = isEntry && movement.entryMethod === EntryMethod.DONATION;
    if (isEntry) row.entries++;
    else row.exits++;
    if (isDonation) row.donations++;
    for (const item of movement.items) {
      const totals = row.quantities[item.product.unit];
      if (isEntry) totals.entries = totals.entries.add(item.quantity);
      else totals.exits = totals.exits.add(item.quantity);
      if (isDonation) totals.donations = totals.donations.add(item.quantity);
    }
  }
  return months.map(row => ({
    month: row.month, entries: row.entries, exits: row.exits, donations: row.donations,
    quantities: Object.fromEntries(Object.entries(row.quantities).map(([unit, totals]) =>
      [unit, { entries: totals.entries.toString(), exits: totals.exits.toString(), donations: totals.donations.toString() }]
    )),
  }));
}

export function reportYear(now = new Date()) {
  return Number(monthFormatter.formatToParts(now).find(part => part.type === "year")?.value);
}
