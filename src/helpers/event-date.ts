import type { Prisma } from "../generated/prisma/client.js";
import { RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";

// A mesma data pode existir em calendários distintos. O conflito é local ao calendário.
export async function requireAvailableEventDate(tx: Prisma.TransactionClient, calendarId: string, eventDate: Date, excludeId?: string) {
  const existing = await tx.event.findFirst({ where: {
    calendarId, eventDate, status: RecordStatus.ACTIVE, ...(excludeId ? { id: { not: excludeId } } : {}),
  }, select: { id: true } });
  if (existing) throw new HttpError(409, "EVENT_DATE_CONFLICT", "Já existe um evento nesta data e calendário.");
}
