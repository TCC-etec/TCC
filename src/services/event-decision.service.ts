import { prisma } from "../db/prisma.js";
import { ApprovalStatus, RecordStatus } from "../generated/prisma/client.js";
import { asDate, audit, missing } from "../helpers/registry.helpers.js";
import { eventProposal } from "../helpers/event-decision.js";
import { HttpError } from "../utils/http-error.js";
import { requireAvailableEventDate } from "../helpers/event-date.js";
import type { Prisma } from "../generated/prisma/client.js";
import type { EventData } from "../validators/activity.validator.js";

type Decision = "APPROVED" | "REJECTED";

export async function eventRequests(query: { status: "PENDING" | "APPROVED" | "REJECTED"; page: number; limit: number }) {
  const where = { targetType: "Event", actionType: { in: ["CREATE_EVENT", "UPDATE_EVENT"] }, status: query.status };
  const [items, total] = await prisma.$transaction([
    prisma.approvalRequest.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: [{ requestedAt: "asc" }, { id: "asc" }] }),
    prisma.approvalRequest.count({ where }),
  ]);
  return { items, total, page: query.page, limit: query.limit, pages: Math.ceil(total / query.limit) };
}

// A alteração preserva o identificador e os registros de participação existentes.
async function applyEventUpdate(tx: Prisma.TransactionClient, eventId: string, data: EventData, calendarId: string, actorId: string) {
  if (!(await tx.event.findFirst({ where: { id: eventId, status: RecordStatus.ACTIVE }, select: { id: true } }))) throw missing();
  await tx.event.update({ where: { id: eventId }, data: { calendarId, name: data.name,
    eventDate: asDate(data.eventDate), location: data.location, theme: data.theme, speaker: data.speaker, approvedByUserId: actorId } });
  return eventId;
}

// A decisão e a publicação pertencem à mesma transação. O chamador deve fornecer o autor da decisão.
export async function decideEventRequest(requestId: string, decision: Decision, actorId: string, note?: string) {
  return prisma.$transaction(async tx => {
    const request = await tx.approvalRequest.findUnique({ where: { id: requestId } });
    if (!request) throw missing();
    if (request.status !== ApprovalStatus.PENDING)
      throw new HttpError(409, "REQUEST_ALREADY_DECIDED", "A solicitação já foi decidida.");
    const data = eventProposal(request.actionType, request.targetType, request.targetId, request.requestedData);
    // A atualização condicional impede duas decisões sobre o mesmo pedido.
    const changed = await tx.approvalRequest.updateMany({ where: { id: requestId, status: ApprovalStatus.PENDING }, data: {
      status: decision, decidedByUserId: actorId, decidedAt: new Date(), decisionNote: note,
    } });
    if (changed.count !== 1) throw new HttpError(409, "REQUEST_ALREADY_DECIDED", "A solicitação já foi decidida.");

    if (decision === "APPROVED") {
      const calendar = await tx.calendar.findUnique({ where: { kind: data.calendarKind }, select: { id: true } });
      if (!calendar) throw missing();
      // A agenda pode mudar enquanto o pedido aguarda decisão. Revalidar antes de publicar.
      await requireAvailableEventDate(tx, calendar.id, asDate(data.eventDate), request.targetId ?? undefined);
      const fields = { calendarId: calendar.id, name: data.name, eventDate: asDate(data.eventDate),
        location: data.location, theme: data.theme, speaker: data.speaker };
      let eventId: string;
      if (request.actionType === "CREATE_EVENT") {
        const event = await tx.event.create({ data: { ...fields, createdByUserId: request.requestedByUserId, approvedByUserId: actorId } });
        eventId = event.id;
      } else {
        eventId = await applyEventUpdate(tx, request.targetId!, data, calendar.id, actorId);
      }
      await tx.approvalRequest.update({ where: { id: requestId }, data: { eventId } });
      await audit(tx, actorId, request.actionType === "CREATE_EVENT" ? "CREATE" : "UPDATE", "Event", eventId);
    }
    await audit(tx, actorId, decision, "ApprovalRequest", requestId);
    return tx.approvalRequest.findUniqueOrThrow({ where: { id: requestId } });
  }, { isolationLevel: "Serializable" });
}

export function rejectEventRequest(requestId: string, actorId: string, note?: string) {
  return decideEventRequest(requestId, "REJECTED", actorId, note);
}
