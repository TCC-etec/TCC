import { prisma } from "../db/prisma.js";
import { Prisma, RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type { MemberInput, OfficeInput, ListInput } from "../validators/registry.validator.js";
import { asDate, pageResult, paging, statusFilter, missing, audit, activeConference, activeMember } from "../helpers/registry.helpers.js";

export async function members(q: ListInput, conferenceId?: string) {
  const where: Prisma.MemberWhereInput = { ...statusFilter(q), ...(conferenceId ? { conferenceId } : {}),
    OR: [{ fullName: { contains: q.search, mode: "insensitive" } }, { cpf: { contains: q.search } }] };
  const [items, total] = await prisma.$transaction([
    prisma.member.findMany({ where, ...paging(q), orderBy: [{ fullName: "asc" }, { id: "asc" }], include: { councilAssignments: true } }),
    prisma.member.count({ where }),
  ]);
  return pageResult(items, total, q);
}

export async function member(id: string) {
  const item = await prisma.member.findUnique({ where: { id }, include: { councilAssignments: true } });
  if (!item) throw missing();
  return item;
}

export async function createMember(data: MemberInput, actor: string) {
  return prisma.$transaction(async tx => {
    await activeConference(tx, data.conferenceId);
    const item = await tx.member.create({ data: { ...data, dateOfBirth: asDate(data.dateOfBirth), createdByUserId: actor } });
    await audit(tx, actor, "CREATE", "Member", item.id);
    return item;
  });
}

export async function updateMember(id: string, data: Partial<MemberInput>, actor: string) {
  return prisma.$transaction(async tx => {
    await activeMember(tx, id);
    if (data.conferenceId) {
      const current = await tx.member.findUniqueOrThrow({ where: { id }, select: { conferenceId: true } });
      if (data.conferenceId !== current.conferenceId) {
        const user = await tx.user.findFirst({ where: { id: actor, isActive: true }, select: { role: true } });
        // Mudar a conferência altera o escopo de acesso de uma conta vinculada ao membro.
        if (user?.role !== "ADMIN") throw new HttpError(403, "FORBIDDEN", "Somente administradores podem transferir membros.");
      }
      await activeConference(tx, data.conferenceId);
    }
    const item = await tx.member.update({ where: { id }, data: { ...data, dateOfBirth: data.dateOfBirth ? asDate(data.dateOfBirth) : undefined } });
    await audit(tx, actor, "UPDATE", "Member", id);
    return item;
  }, { isolationLevel: "Serializable" });
}

export async function archiveMember(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    await activeMember(tx, id);
    const item = await tx.member.update({ where: { id }, data: { status: RecordStatus.ARCHIVED, archivedAt: new Date() } });
    await audit(tx, actor, "ARCHIVE", "Member", id);
    return item;
  });
}

export async function assignOffice(id: string, data: OfficeInput, actor: string) {
  return prisma.$transaction(async tx => {
    await activeMember(tx, id);
    // Impede dois períodos sobrepostos para o mesmo cargo e membro.
    const existing = await tx.councilOfficeAssignment.findFirst({ where: { memberId: id, office: data.office,
      OR: [{ endsOn: null }, { endsOn: { gte: asDate(data.startsOn) } }],
      ...(data.endsOn ? { startsOn: { lte: asDate(data.endsOn) } } : {}) } });
    if (existing) throw new HttpError(409, "OFFICE_OVERLAP", "Já existe um vínculo neste período.");
    const item = await tx.councilOfficeAssignment.create({ data: { memberId: id, office: data.office,
      startsOn: asDate(data.startsOn), endsOn: data.endsOn ? asDate(data.endsOn) : null, assignedByUserId: actor } });
    await audit(tx, actor, "ASSIGN", "CouncilOfficeAssignment", item.id);
    return item;
  }, { isolationLevel: "Serializable" });
}

export async function endOffice(memberId: string, id: string, endsOn: string, actor: string) {
  return prisma.$transaction(async tx => {
    const current = await tx.councilOfficeAssignment.findFirst({ where: { id, memberId, endsOn: null } });
    if (!current) throw missing();
    if (asDate(endsOn) < current.startsOn) throw new HttpError(422, "INVALID_DATE", "Fim anterior ao início.");
    const item = await tx.councilOfficeAssignment.update({ where: { id }, data: { endsOn: asDate(endsOn) } });
    await audit(tx, actor, "END", "CouncilOfficeAssignment", id);
    return item;
  });
}
