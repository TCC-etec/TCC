import { prisma } from "../db/prisma.js";
import { RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type { ConferenceInput, ListInput } from "../validators/registry.validator.js";
import { pageResult, paging, missing, audit, activeConference } from "../helpers/registry.helpers.js";

export async function conferences(q: ListInput) {
  const where = { ...(q.includeArchived ? {} : { isActive: true }), name: { contains: q.search, mode: "insensitive" as const } };
  const [items, total] = await prisma.$transaction([
    prisma.conference.findMany({ where, ...paging(q), orderBy: [{ name: "asc" }, { id: "asc" }] }),
    prisma.conference.count({ where }),
  ]);
  return pageResult(items, total, q);
}

export async function conference(id: string) {
  const item = await prisma.conference.findUnique({ where: { id } });
  if (!item) throw missing();
  return item;
}

export async function createConference(data: ConferenceInput, actor: string) {
  return prisma.$transaction(async tx => {
    const item = await tx.conference.create({ data });
    await audit(tx, actor, "CREATE", "Conference", item.id);
    return item;
  });
}

export async function updateConference(id: string, data: Partial<ConferenceInput>, actor: string) {
  return prisma.$transaction(async tx => {
    await activeConference(tx, id);
    const item = await tx.conference.update({ where: { id }, data });
    await audit(tx, actor, "UPDATE", "Conference", id);
    return item;
  });
}

export async function archiveConference(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    await activeConference(tx, id);
    const [members, families] = await Promise.all([
      tx.member.count({ where: { conferenceId: id, status: RecordStatus.ACTIVE } }),
      tx.family.count({ where: { conferenceId: id, status: RecordStatus.ACTIVE } }),
    ]);
    // Uma conferência arquivada não pode continuar recebendo vínculos ativos.
    if (members || families) throw new HttpError(409, "CONFERENCE_IN_USE", "A conferência possui membros ou famílias ativos.");
    const item = await tx.conference.update({ where: { id }, data: { isActive: false } });
    await audit(tx, actor, "ARCHIVE", "Conference", id);
    return item;
  }, { isolationLevel: "Serializable" });
}
