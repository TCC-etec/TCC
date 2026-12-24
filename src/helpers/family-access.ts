import type { Prisma } from "../generated/prisma/client.js";
import { RecordStatus } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http-error.js";
import { missing } from "./registry.helpers.js";

type FamilyScope = { admin: true } | { admin: false; conferenceId: string };

// O cargo e a conferência vêm do banco, nunca dos dados enviados pelo cliente.
export async function familyScope(db: Prisma.TransactionClient, actor: string): Promise<FamilyScope> {
  const user = await db.user.findFirst({ where: { id: actor, isActive: true }, select: {
    role: true, member: { select: { conferenceId: true, status: true, conference: { select: { isActive: true } } } },
  } });
  if (!user) throw new HttpError(401, "UNAUTHORIZED", "Conta indisponível.");
  if (user.role === "ADMIN") return { admin: true };
  if (!user.member || user.member.status !== RecordStatus.ACTIVE || !user.member.conference.isActive)
    throw new HttpError(403, "FORBIDDEN", "Conta sem vínculo ativo com uma conferência.");
  return { admin: false, conferenceId: user.member.conferenceId };
}

// Um ID fora do escopo recebe a mesma resposta de um registro inexistente.
export function requireFamilyConference(scope: FamilyScope, conferenceId: string) {
  if (!scope.admin && scope.conferenceId !== conferenceId) throw missing();
}

export async function accessibleFamily(db: Prisma.TransactionClient, actor: string, id: string, activeOnly = false) {
  const scope = await familyScope(db, actor);
  const item = await db.family.findFirst({ where: { id,
    ...(!scope.admin ? { conferenceId: scope.conferenceId } : {}),
    ...(activeOnly ? { status: RecordStatus.ACTIVE } : {}),
  }, select: { id: true, conferenceId: true } });
  if (!item) throw missing();
  return { scope, item };
}
