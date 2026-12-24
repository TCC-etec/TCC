import { prisma } from "../db/prisma.js";
import { ApprovalStatus, CalendarKind, RecordStatus } from "../generated/prisma/client.js";
import type { Prisma } from "../generated/prisma/client.js";
import { activeConference, activeFamily, asDate, audit, missing } from "../helpers/registry.helpers.js";
import type { EventData, EventList, VisitData } from "../validators/activity.validator.js";
import { requireAvailableEventDate } from "../helpers/event-date.js";
import { accessibleFamily } from "../helpers/family-access.js";

const calendarNames: Record<CalendarKind, string> = {
  VICENTINOS: "Vicentinos", METROPOLITANO: "Metropolitano", CENTRAL: "Central",
};

// A visualização da unidade inclui eventos metropolitanos, sem duplicar registros.
export function calendars() {
  return Object.entries(calendarNames).map(([kind, name]) => ({ kind, name }));
}

export async function events(query: EventList) {
  const kinds = query.calendarKind === CalendarKind.VICENTINOS
    ? [CalendarKind.VICENTINOS, CalendarKind.METROPOLITANO]
    : query.calendarKind ? [query.calendarKind] : Object.values(CalendarKind);
  return prisma.event.findMany({
    where: {
      status: RecordStatus.ACTIVE, calendar: { kind: { in: kinds } },
      ...(query.from || query.to ? { eventDate: {
        ...(query.from ? { gte: asDate(query.from) } : {}),
        ...(query.to ? { lte: asDate(query.to) } : {}),
      } } : {}),
    },
    include: { calendar: true, attendanceCounts: true },
    orderBy: [{ eventDate: "asc" }, { id: "asc" }],
  });
}

export async function event(id: string) {
  const item = await prisma.event.findFirst({ where: { id, status: RecordStatus.ACTIVE },
    include: { calendar: true, attendanceCounts: true } });
  if (!item) throw missing();
  return item;
}

// O pedido preserva os dados propostos sem alterar o calendário publicado.
export async function requestEvent(data: EventData, actorId: string, eventId?: string) {
  return prisma.$transaction(async tx => {
    if (eventId && !(await tx.event.findFirst({ where: { id: eventId, status: RecordStatus.ACTIVE }, select: { id: true } }))) throw missing();
    const calendar = await tx.calendar.findUnique({ where: { kind: data.calendarKind }, select: { id: true } });
    if (!calendar) throw missing();
    await requireAvailableEventDate(tx, calendar.id, asDate(data.eventDate), eventId);
    const item = await tx.approvalRequest.create({ data: {
      actionType: eventId ? "UPDATE_EVENT" : "CREATE_EVENT", targetType: "Event", targetId: eventId,
      eventId, requestedData: data as Prisma.InputJsonValue, requestedByUserId: actorId,
      status: ApprovalStatus.PENDING,
    } });
    await audit(tx, actorId, "REQUEST", "ApprovalRequest", item.id);
    return item;
  });
}

export async function recordAttendance(eventId: string, conferenceId: string, memberCount: number, actorId: string) {
  return prisma.$transaction(async tx => {
    if (!(await tx.event.findFirst({ where: { id: eventId, status: RecordStatus.ACTIVE }, select: { id: true } }))) throw missing();
    await activeConference(tx, conferenceId);
    // Há uma contagem por evento e conferência; uma nova contagem corrige a anterior.
    const item = await tx.eventAttendanceCount.upsert({
      where: { eventId_conferenceId: { eventId, conferenceId } },
      create: { eventId, conferenceId, memberCount, createdByUserId: actorId },
      update: { memberCount },
    });
    await audit(tx, actorId, "RECORD_ATTENDANCE", "EventAttendanceCount", item.id);
    return item;
  });
}

export async function visits(familyId: string, actorId: string) {
  return prisma.$transaction(async tx => {
    await accessibleFamily(tx, actorId, familyId, true);
    return tx.familyVisit.findMany({ where: { familyId }, orderBy: [{ visitDate: "desc" }, { createdAt: "desc" }] });
  });
}

export async function createVisit(familyId: string, data: VisitData, actorId: string) {
  return prisma.$transaction(async tx => {
    await accessibleFamily(tx, actorId, familyId, true);
    // visitDate representa o dia da visita; createdAt registra o instante do cadastro.
    const item = await tx.familyVisit.create({ data: {
      familyId, visitDate: asDate(data.visitDate), description: data.description, createdByUserId: actorId,
    } });
    await audit(tx, actorId, "CREATE", "FamilyVisit", item.id);
    return item;
  });
}
