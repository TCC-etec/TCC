import { prisma } from "../db/prisma.js";
import { StockMovementType } from "../generated/prisma/client.js";
import { monthlyStockReport, REPORT_TIME_ZONE, reportYear } from "../helpers/stock-monthly-report.js";
import { cachedReport } from "../helpers/report-cache.js";

export async function monthlyStock(year = reportYear()) {
  return cachedReport(year, () => loadMonthlyStock(year));
}

async function loadMonthlyStock(year: number) {
  // A margem UTC inclui os limites do ano local. O agrupamento descarta os meses fora do ano.
  const start = new Date(Date.UTC(year - 1, 11, 31));
  const end = new Date(Date.UTC(year + 1, 0, 2));
  const movements = await prisma.stockMovement.findMany({
    // O movimento compensatório e seu original não representam novas entradas ou entregas.
    where: { type: { in: [StockMovementType.ENTRY, StockMovementType.EXIT] }, reversalOfId: null,
      reversal: { is: null }, createdAt: { gte: start, lt: end } },
    select: { type: true, entryMethod: true, createdAt: true,
      items: { select: { quantity: true, product: { select: { unit: true } } } } },
  });
  return { year, timeZone: REPORT_TIME_ZONE, months: monthlyStockReport(year, movements) };
}
