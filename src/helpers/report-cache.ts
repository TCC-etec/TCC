import { LRUCache } from "lru-cache";
import type { monthlyStockReport } from "./stock-monthly-report.js";

type Report = { year: number; timeZone: string; months: ReturnType<typeof monthlyStockReport> };
const cache = new LRUCache<number, Report>({ max: 12, ttl: 15_000 });
let generation = 0;

export async function cachedReport(year: number, load: () => Promise<Report>): Promise<Report> {
  const found = cache.get(year);
  if (found) return found;
  const version = generation;
  const result = await load();
  // Uma gravação durante a consulta invalida o resultado em andamento.
  if (version === generation) cache.set(year, result);
  return result;
}

export function invalidateReports() {
  generation++;
  cache.clear();
}

// Somente gravações confirmadas invalidam o relatório.
export async function invalidateAfterStockWrite<T>(write: Promise<T>): Promise<T> {
  const result = await write;
  invalidateReports();
  return result;
}
