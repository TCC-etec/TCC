import { test } from "node:test";
import assert from "node:assert/strict";
import type { Prisma } from "../src/generated/prisma/client.js";
import { accessibleFamily, familyScope, requireFamilyConference } from "../src/helpers/family-access.js";
import { HttpError } from "../src/utils/http-error.js";

function database(user: unknown) {
  let filter: unknown;
  const db = {
    user: { findFirst: async () => user },
    family: { findFirst: async ({ where }: { where: unknown }) => {
      filter = where;
      const query = where as { id: string; conferenceId?: string };
      return query.id === "family-b" && (!query.conferenceId || query.conferenceId === "b")
        ? { id: "family-b", conferenceId: "b" } : null;
    } },
  } as unknown as Prisma.TransactionClient;
  return { db, filter: () => filter };
}

test("usuário comum só acessa a conferência vinculada", async () => {
  const { db, filter } = database({ role: "USER", member: { conferenceId: "a", status: "ACTIVE", conference: { isActive: true } } });
  const scope = await familyScope(db, "user");
  assert.deepEqual(scope, { admin: false, conferenceId: "a" });
  assert.throws(() => requireFamilyConference(scope, "b"), (e: unknown) => e instanceof HttpError && e.statusCode === 404);
  await assert.rejects(accessibleFamily(db, "user", "family-b"), (e: unknown) => e instanceof HttpError && e.statusCode === 404);
  assert.deepEqual(filter(), { id: "family-b", conferenceId: "a" });
});

test("administrador pode consultar outra conferência", async () => {
  const { db } = database({ role: "ADMIN", member: null });
  assert.equal((await accessibleFamily(db, "admin", "family-b")).item.conferenceId, "b");
});

test("conta comum sem vínculo ativo não acessa famílias", async () => {
  const { db } = database({ role: "USER", member: null });
  await assert.rejects(familyScope(db, "user"), (e: unknown) => e instanceof HttpError && e.statusCode === 403);
});
