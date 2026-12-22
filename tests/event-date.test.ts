import { test } from "node:test";
import assert from "node:assert/strict";
import type { Prisma } from "../src/generated/prisma/client.js";
import { requireAvailableEventDate } from "../src/helpers/event-date.js";
import { HttpError } from "../src/utils/http-error.js";

test("data ocupada no calendário retorna conflito", async () => {
  const tx = { event: { findFirst: async () => ({ id: "existing" }) } } as unknown as Prisma.TransactionClient;
  await assert.rejects(requireAvailableEventDate(tx, "calendar", new Date("2027-03-15T00:00:00Z")),
    (error: unknown) => error instanceof HttpError && error.statusCode === 409);
});

test("alteração desconsidera o próprio evento na consulta", async () => {
  let filter: unknown;
  const tx = { event: { findFirst: async (args: { where: unknown }) => { filter = args.where; return null; } } } as unknown as Prisma.TransactionClient;
  await requireAvailableEventDate(tx, "calendar", new Date("2027-03-15T00:00:00Z"), "current");
  assert.equal((filter as { id: { not: string } }).id.not, "current");
});
