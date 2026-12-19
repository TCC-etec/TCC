import { prisma } from "../db/prisma.js";
import { Prisma, RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type {
  ConferenceInput,
  MemberInput,
  FamilyInput,
  OfficeInput,
  ListInput,
} from "../validators/registry.validator.js";

const asDate = (value: string) => new Date(value + "T00:00:00.000Z");
const pageResult = <T>(items: T[], total: number, query: ListInput) => ({
  items,
  total,
  page: query.page,
  limit: query.limit,
  pages: Math.ceil(total / query.limit),
});
const paging = (query: ListInput) => ({
  skip: (query.page - 1) * query.limit,
  take: query.limit,
});
const statusFilter = (query: ListInput) =>
  query.includeArchived ? {} : { status: RecordStatus.ACTIVE };
const missing = () =>
  new HttpError(404, "NOT_FOUND", "Registro não encontrado.");

async function audit(
  tx: Prisma.TransactionClient,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
) {
  await tx.auditLog.create({ data: { actorId, action, entityType, entityId } });
}

async function activeConference(tx: Prisma.TransactionClient, id: string) {
  if (
    !(await tx.conference.findFirst({
      where: { id, isActive: true },
      select: { id: true },
    }))
  )
    throw missing();
}

async function activeMember(tx: Prisma.TransactionClient, id: string) {
  if (
    !(await tx.member.findFirst({
      where: { id, status: RecordStatus.ACTIVE },
      select: { id: true },
    }))
  )
    throw missing();
}

async function activeFamily(tx: Prisma.TransactionClient, id: string) {
  if (
    !(await tx.family.findFirst({
      where: { id, status: RecordStatus.ACTIVE },
      select: { id: true },
    }))
  )
    throw missing();
}

export const registry = {
  async conferences(q: ListInput) {
    const where = {
      ...(q.includeArchived ? {} : { isActive: true }),
      name: { contains: q.search, mode: "insensitive" as const },
    };
    const [items, total] = await prisma.$transaction([
      prisma.conference.findMany({
        where,
        ...paging(q),
        orderBy: [{ name: "asc" }, { id: "asc" }],
      }),
      prisma.conference.count({ where }),
    ]);
    return pageResult(items, total, q);
  },
  async conference(id: string) {
    const item = await prisma.conference.findUnique({ where: { id } });
    if (!item) throw missing();
    return item;
  },
  async createConference(data: ConferenceInput, actor: string) {
    return prisma.$transaction(async (tx) => {
      const item = await tx.conference.create({ data });
      await audit(tx, actor, "CREATE", "Conference", item.id);
      return item;
    });
  },
  async updateConference(
    id: string,
    data: Partial<ConferenceInput>,
    actor: string,
  ) {
    return prisma.$transaction(async (tx) => {
      await activeConference(tx, id);
      const item = await tx.conference.update({ where: { id }, data });
      await audit(tx, actor, "UPDATE", "Conference", id);
      return item;
    });
  },
  async archiveConference(id: string, actor: string) {
    return prisma.$transaction(
      async (tx) => {
        await activeConference(tx, id);
        const [members, families] = await Promise.all([
          tx.member.count({
            where: { conferenceId: id, status: RecordStatus.ACTIVE },
          }),
          tx.family.count({
            where: { conferenceId: id, status: RecordStatus.ACTIVE },
          }),
        ]);
        if (members || families)
          throw new HttpError(
            409,
            "CONFERENCE_IN_USE",
            "A conferência possui membros ou famílias ativos.",
          );
        const item = await tx.conference.update({
          where: { id },
          data: { isActive: false },
        });
        await audit(tx, actor, "ARCHIVE", "Conference", id);
        return item;
      },
      { isolationLevel: "Serializable" },
    );
  },
  async members(q: ListInput, conferenceId?: string) {
    const where: Prisma.MemberWhereInput = {
      ...statusFilter(q),
      ...(conferenceId ? { conferenceId } : {}),
      OR: [
        { fullName: { contains: q.search, mode: "insensitive" } },
        { cpf: { contains: q.search } },
      ],
    };
    const [items, total] = await prisma.$transaction([
      prisma.member.findMany({
        where,
        ...paging(q),
        orderBy: [{ fullName: "asc" }, { id: "asc" }],
        include: { councilAssignments: true },
      }),
      prisma.member.count({ where }),
    ]);
    return pageResult(items, total, q);
  },
  async member(id: string) {
    const item = await prisma.member.findUnique({
      where: { id },
      include: { councilAssignments: true },
    });
    if (!item) throw missing();
    return item;
  },
  async createMember(data: MemberInput, actor: string) {
    return prisma.$transaction(async (tx) => {
      await activeConference(tx, data.conferenceId);
      const item = await tx.member.create({
        data: {
          ...data,
          dateOfBirth: asDate(data.dateOfBirth),
          createdByUserId: actor,
        },
      });
      await audit(tx, actor, "CREATE", "Member", item.id);
      return item;
    });
  },
  async updateMember(id: string, data: Partial<MemberInput>, actor: string) {
    return prisma.$transaction(async (tx) => {
      await activeMember(tx, id);
      if (data.conferenceId) await activeConference(tx, data.conferenceId);
      const item = await tx.member.update({
        where: { id },
        data: {
          ...data,
          dateOfBirth: data.dateOfBirth ? asDate(data.dateOfBirth) : undefined,
        },
      });
      await audit(tx, actor, "UPDATE", "Member", id);
      return item;
    });
  },
  async archiveMember(id: string, actor: string) {
    return prisma.$transaction(async (tx) => {
      await activeMember(tx, id);
      const item = await tx.member.update({
        where: { id },
        data: { status: RecordStatus.ARCHIVED, archivedAt: new Date() },
      });
      await audit(tx, actor, "ARCHIVE", "Member", id);
      return item;
    });
  },
  async assignOffice(id: string, data: OfficeInput, actor: string) {
    return prisma.$transaction(
      async (tx) => {
        await activeMember(tx, id);
        const existing = await tx.councilOfficeAssignment.findFirst({
          where: {
            memberId: id,
            office: data.office,
            OR: [{ endsOn: null }, { endsOn: { gte: asDate(data.startsOn) } }],
            ...(data.endsOn ? { startsOn: { lte: asDate(data.endsOn) } } : {}),
          },
        });
        if (existing)
          throw new HttpError(
            409,
            "OFFICE_OVERLAP",
            "Já existe um vínculo neste período.",
          );
        const item = await tx.councilOfficeAssignment.create({
          data: {
            memberId: id,
            office: data.office,
            startsOn: asDate(data.startsOn),
            endsOn: data.endsOn ? asDate(data.endsOn) : null,
            assignedByUserId: actor,
          },
        });
        await audit(tx, actor, "ASSIGN", "CouncilOfficeAssignment", item.id);
        return item;
      },
      { isolationLevel: "Serializable" },
    );
  },
  async endOffice(memberId: string, id: string, endsOn: string, actor: string) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.councilOfficeAssignment.findFirst({
        where: { id, memberId, endsOn: null },
      });
      if (!current) throw missing();
      if (asDate(endsOn) < current.startsOn)
        throw new HttpError(422, "INVALID_DATE", "Fim anterior ao início.");
      const item = await tx.councilOfficeAssignment.update({
        where: { id },
        data: { endsOn: asDate(endsOn) },
      });
      await audit(tx, actor, "END", "CouncilOfficeAssignment", id);
      return item;
    });
  },
  async families(q: ListInput, conferenceId?: string) {
    const where: Prisma.FamilyWhereInput = {
      ...statusFilter(q),
      ...(conferenceId ? { conferenceId } : {}),
      OR: [
        { address: { contains: q.search, mode: "insensitive" } },
        {
          householdMembers: {
            some: { fullName: { contains: q.search, mode: "insensitive" } },
          },
        },
      ],
    };
    const [items, total] = await prisma.$transaction([
      prisma.family.findMany({
        where,
        ...paging(q),
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        include: { householdMembers: true },
      }),
      prisma.family.count({ where }),
    ]);
    return pageResult(items, total, q);
  },
  async family(id: string) {
    const item = await prisma.family.findUnique({
      where: { id },
      include: { householdMembers: true },
    });
    if (!item) throw missing();
    return item;
  },
  async createFamily(data: FamilyInput, actor: string) {
    const { householdMembers, ...fields } = data;
    return prisma.$transaction(async (tx) => {
      await activeConference(tx, data.conferenceId);
      const item = await tx.family.create({
        data: {
          ...fields,
          createdByUserId: actor,
          householdMembers: {
            create: householdMembers.map((m) => ({
              ...m,
              dateOfBirth: asDate(m.dateOfBirth),
            })),
          },
        },
        include: { householdMembers: true },
      });
      await audit(tx, actor, "CREATE", "Family", item.id);
      return item;
    });
  },
  async updateFamily(id: string, data: Partial<FamilyInput>, actor: string) {
    const { householdMembers, ...fields } = data;
    return prisma.$transaction(async (tx) => {
      await activeFamily(tx, id);
      if (data.conferenceId) await activeConference(tx, data.conferenceId);
      const current = await tx.family.findUniqueOrThrow({ where: { id } });
      if (
        !(fields.isRenting ?? current.isRenting) &&
        Number(fields.monthlyRent ?? current.monthlyRent) !== 0
      )
        throw new HttpError(
          422,
          "INVALID_RENT",
          "Informe zero quando não houver aluguel.",
        );
      const item = await tx.family.update({
        where: { id },
        data: {
          ...fields,
          ...(householdMembers
            ? {
                householdMembers: {
                  deleteMany: {},
                  create: householdMembers.map((m) => ({
                    ...m,
                    dateOfBirth: asDate(m.dateOfBirth),
                  })),
                },
              }
            : {}),
        },
        include: { householdMembers: true },
      });
      await audit(tx, actor, "UPDATE", "Family", id);
      return item;
    });
  },
  async archiveFamily(id: string, actor: string) {
    return prisma.$transaction(async (tx) => {
      await activeFamily(tx, id);
      const item = await tx.family.update({
        where: { id },
        data: { status: RecordStatus.ARCHIVED, archivedAt: new Date() },
      });
      await audit(tx, actor, "ARCHIVE", "Family", id);
      return item;
    });
  },
};
