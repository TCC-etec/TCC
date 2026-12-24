import { prisma } from "../db/prisma.js";
import { Prisma, RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type { FamilyInput, ListInput } from "../validators/registry.validator.js";
import { asDate, pageResult, paging, statusFilter, missing, audit, activeConference, activeFamily } from "../helpers/registry.helpers.js";
import { accessibleFamily, familyScope, requireFamilyConference } from "../helpers/family-access.js";

export async function families(q: ListInput, actor: string, conferenceId?: string) {
  const scope = await familyScope(prisma, actor);
  if (conferenceId) requireFamilyConference(scope, conferenceId);
  const where: Prisma.FamilyWhereInput = { ...statusFilter(q), ...(scope.admin ? (conferenceId ? { conferenceId } : {}) : { conferenceId: scope.conferenceId }),
    OR: [{ address: { contains: q.search, mode: "insensitive" } }, { householdMembers: { some: { fullName: { contains: q.search, mode: "insensitive" } } } }] };
  const [items, total] = await prisma.$transaction([
    prisma.family.findMany({ where, ...paging(q), orderBy: [{ createdAt: "desc" }, { id: "asc" }], include: { householdMembers: true } }),
    prisma.family.count({ where }),
  ]);
  return pageResult(items, total, q);
}

export async function family(id: string, actor: string) {
  const scope = await familyScope(prisma, actor);
  const item = await prisma.family.findFirst({ where: { id, ...(!scope.admin ? { conferenceId: scope.conferenceId } : {}) }, include: { householdMembers: true } });
  if (!item) throw missing();
  return item;
}

export async function createFamily(data: FamilyInput, actor: string) {
  const { householdMembers, ...fields } = data;
  return prisma.$transaction(async tx => {
    requireFamilyConference(await familyScope(tx, actor), data.conferenceId);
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
    const { scope } = await accessibleFamily(tx, actor, id, true);
    if (data.conferenceId) requireFamilyConference(scope, data.conferenceId);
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
  }, { isolationLevel: "Serializable" });
}

export async function archiveFamily(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    await accessibleFamily(tx, actor, id, true);
    const item = await tx.family.update({ where: { id }, data: { status: RecordStatus.ARCHIVED, archivedAt: new Date() } });
    await audit(tx, actor, "ARCHIVE", "Family", id);
    return item;
  }, { isolationLevel: "Serializable" });
}
