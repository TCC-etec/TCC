import "dotenv/config";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient, ProductUnit } from "../src/generated/prisma/client.js";

const enabled = process.env.RUN_DB_INTEGRATION === "1";

test("distribuição e baixa são revertidas juntas em banco isolado", {
  skip: enabled ? false : "Defina RUN_DB_INTEGRATION=1 e TEST_DATABASE_URL em banco isolado.",
}, async () => {
  const url = process.env.TEST_DATABASE_URL;
  // A igualdade evita reutilizar a URL principal por engano. A separação do banco deve ser conferida manualmente.
  assert.ok(url && url !== process.env.DATABASE_URL, "Configure uma URL exclusiva de teste.");
  const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });
  const marker = randomUUID();
  const failure = new Error("Falha sintética após a distribuição");
  let movementId: string | undefined;
  let distributionId: string | undefined;
  try {
    const { distributeInTransaction } = await import("../src/services/bag.service.js");
    await assert.rejects(db.$transaction(async tx => {
      const user = await tx.user.create({ data: {
        name: "Usuário sintético", email: marker + "@example.invalid", passwordHash: "not-a-login-hash",
      } });
      const conference = await tx.conference.create({ data: { name: "Teste " + marker } });
      const member = await tx.member.create({ data: {
        fullName: "Membro sintético", cpf: marker.replace(/\D/g, "").padEnd(11, "0").slice(0, 11),
        email: marker + "@example.invalid", phone: "000000000", address: "Endereço sintético",
        dateOfBirth: new Date("1990-01-01T00:00:00Z"), conferenceId: conference.id, createdByUserId: user.id,
      } });
      await tx.user.update({ where: { id: user.id }, data: { memberId: member.id } });
      const product = await tx.product.create({ data: { name: "Produto " + marker, unit: ProductUnit.KG } });
      const delivery = await distributeInTransaction(tx, {
        memberId: member.id, extraItems: [{ productId: product.id, quantity: 1 }],
      }, user.id);
      movementId = delivery.stockMovementId;
      distributionId = delivery.id;
      throw failure;
    }, { isolationLevel: "Serializable", timeout: 30000 }), error => error === failure);
    assert.ok(movementId && distributionId, "A gravação sintética deve ocorrer antes da falha.");
    assert.equal(await db.stockMovement.count({ where: { id: movementId } }), 0);
    assert.equal(await db.bagDistribution.count({ where: { id: distributionId } }), 0);
  } finally {
    await db.$disconnect();
  }
});
