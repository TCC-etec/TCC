import { prisma } from "../db/prisma.js";
import { Prisma, RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type { FamilyInput, ListInput } from "../validators/registry.validator.js";
import { asDate, pageResult, paging, statusFilter, missing, audit, activeConference, activeFamily } from "../helpers/registry.helpers.js";

export async function families(q: ListInput, conferenceId?: string) {
  const where: Prisma.FamilyWhereInput = { ...statusFilter(q), ...(conferenceId ? { conferenceId } : {}),
    OR: [{ address: { contains: q.search, mode: "insensitive" } }, { householdMembers: { some: { fullName: { contains: q.search, mode: "insensitive" } } } }] };
  const [items, total] = await prisma.$transaction([
    prisma.family.findMany({ where, ...paging(q), orderBy: [{ createdAt: "desc" }, { id: "asc" }], include: { householdMembers: true } }),
    prisma.family.count({ where }),
  ]);
  return pageResult(items, total, q);
}

export async function family(id: string) {
  const item = await prisma.family.findUnique({ where: { id }, include: { householdMembers: true } });
  if (!item) throw missing();
  return item;
}

export async function createFamily(data: FamilyInput, actor: string) {
  const { householdMembers, ...fields } = data;
  return prisma.$transaction(async tx => {
    await activeConference(tx, data.conferenceId);
    const item = await tx.family.create({ data: { ...fields, createdByUserId: actor,
      householdMembers: { create: householdMembers.map(m => ({ ...m, dateOfBirth: asDate(m.dateOfBirth) })) } },
      include: { householdMembers: true } });
    await audit(tx, actor, "CREATE", "Family", item.id);
    return item;
  });
}

export async function updateFamily(id: string, data: Partial<FamilyInput>, actor: string) {
  const { householdMembers, ...fields } = data;
  return prisma.$transaction(async tx => {
    await activeFamily(tx, id);
    if (data.conferenceId) await activeConference(tx, data.conferenceId);
    const current = await tx.family.findUniqueOrThrow({ where: { id } });
    if (!(fields.isRenting ?? current.isRenting) && Number(fields.monthlyRent ?? current.monthlyRent) !== 0)
      throw new HttpError(422, "INVALID_RENT", "Informe zero quando não houver aluguel.");
    // A lista enviada substitui os integrantes na mesma transação do cadastro.
    const item = await tx.family.update({ where: { id }, data: { ...fields,
      ...(householdMembers ? { householdMembers: { deleteMany: {}, create: householdMembers.map(m => ({ ...m, dateOfBirth: asDate(m.dateOfBirth) })) } } : {}) },
      include: { householdMembers: true } });
    await audit(tx, actor, "UPDATE", "Family", id);
    return item;
  });
}

export async function archiveFamily(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    await activeFamily(tx, id);
    const item = await tx.family.update({ where: { id }, data: { status: RecordStatus.ARCHIVED, archivedAt: new Date() } });
    await audit(tx, actor, "ARCHIVE", "Family", id);
    return item;
  });
}
