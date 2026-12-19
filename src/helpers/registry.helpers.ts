import { Prisma, RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import type { ListInput } from "../validators/registry.validator.js";

// Datas sem horário usam UTC para preservar o dia ao gravar em colunas DATE.
export const asDate = (value: string) => new Date(value + "T00:00:00.000Z");
export const pageResult = <T>(items: T[], total: number, query: ListInput) => ({
  items,
  total,
  page: query.page,
  limit: query.limit,
  pages: Math.ceil(total / query.limit),
});
export const paging = (query: ListInput) => ({
  skip: (query.page - 1) * query.limit,
  take: query.limit,
});
export const statusFilter = (query: ListInput) =>
  query.includeArchived ? {} : { status: RecordStatus.ACTIVE };
export const missing = () =>
  new HttpError(404, "NOT_FOUND", "Registro não encontrado.");

export async function audit(
  tx: Prisma.TransactionClient,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
) {
  // O log participa da transação para não registrar alterações que falharam.
  await tx.auditLog.create({ data: { actorId, action, entityType, entityId } });
}

export async function activeConference(
  tx: Prisma.TransactionClient,
  id: string,
) {
  if (
    !(await tx.conference.findFirst({
      where: { id, isActive: true },
      select: { id: true },
    }))
  )
    throw missing();
}

export async function activeMember(tx: Prisma.TransactionClient, id: string) {
  if (
    !(await tx.member.findFirst({
      where: { id, status: RecordStatus.ACTIVE },
      select: { id: true },
    }))
  )
    throw missing();
}

export async function activeFamily(tx: Prisma.TransactionClient, id: string) {
  if (
    !(await tx.family.findFirst({
      where: { id, status: RecordStatus.ACTIVE },
      select: { id: true },
    }))
  )
    throw missing();
}
