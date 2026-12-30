import { test } from "node:test";
import assert from "node:assert/strict";
import { cachedReport, invalidateReports } from "../src/helpers/report-cache.js";

test("cache reutiliza o relatório e invalida após gravação", async () => {
  invalidateReports();
  let calls = 0;
  const load = async () => ({ year: 2026, timeZone: "America/Sao_Paulo", months: [] as never[] });
  const counted = async () => { calls++; return load(); };
  await cachedReport(2026, counted);
  await cachedReport(2026, counted);
  assert.equal(calls, 1);
  invalidateReports();
  await cachedReport(2026, counted);
  assert.equal(calls, 2);
  invalidateReports();
});

test("consulta iniciada antes de uma alteração não repopula o cache", async () => {
  invalidateReports();
  let finish!: () => void;
  const pending = cachedReport(2027, async () => {
    await new Promise<void>(resolve => { finish = resolve; });
    return { year: 2027, timeZone: "America/Sao_Paulo", months: [] };
  });
  invalidateReports();
  finish();
  await pending;
  let loaded = false;
  await cachedReport(2027, async () => { loaded = true; return { year: 2027, timeZone: "America/Sao_Paulo", months: [] }; });
  assert.equal(loaded, true);
  invalidateReports();
});
