import { prisma } from "../db/prisma.js";
import { Prisma, DestinationType, StockMovementType } from "../generated/prisma/client.js";
import { activeFamily, audit, missing } from "../helpers/registry.helpers.js";
import { consolidateBagItems } from "../helpers/bag-items.js";
import { isAdult } from "../helpers/stock-rules.js";
import { accessibleFamily } from "../helpers/family-access.js";
import { invalidateAfterStockWrite } from "../helpers/report-cache.js";
import { HttpError } from "../utils/http-error.js";
import { checkNegativeBalances } from "./stock.service.js";
import type { TemplateInput, DistributionInput } from "../validators/bag.validator.js";

type Tx = Prisma.TransactionClient;
const distributionInclude = {
  // O vínculo de estorno informa que a entrega original foi compensada no estoque.
  stockMovement: { include: { reversal: { select: { id: true, createdAt: true, reversalReason: true } } } },
  items: { include: { movementItem: true } },
} satisfies Prisma.BagDistributionInclude;
async function activeProducts(tx: Tx, ids: string[]) {
  if (await tx.product.count({ where: { id: { in: ids }, isActive: true } }) !== ids.length) throw missing();
}
export async function templates() {
  return prisma.bagTemplate.findMany({ include: { items: { where: { isActive: true } } }, orderBy: { name: "asc" } });
}
export async function template(id: string) {
  const item = await prisma.bagTemplate.findUnique({ where: { id }, include: { items: { where: { isActive: true } } } });
  if (!item) throw missing();
  return item;
}
export async function createTemplate(data: TemplateInput, actor: string) {
  return prisma.$transaction(async tx => {
    await activeProducts(tx, data.items.map(i => i.productId));
    const item = await tx.bagTemplate.create({ data: { name: data.name,
      items: { create: data.items.map(i => ({ productId: i.productId, suggestedQty: new Prisma.Decimal(i.quantity) })) } }, include: { items: true } });
    await audit(tx, actor, "CREATE", "BagTemplate", item.id);
    return item;
  });
}
export async function updateTemplate(id: string, data: Partial<TemplateInput>, actor: string) {
  return prisma.$transaction(async tx => {
    if (!(await tx.bagTemplate.findFirst({ where: { id, isActive: true } }))) throw missing();
    if (data.items) {
      await activeProducts(tx, data.items.map(i => i.productId));
      // Desativar itens preserva os vínculos de entregas anteriores.
      await tx.bagTemplateItem.updateMany({ where: { templateId: id }, data: { isActive: false } });
      for (const i of data.items) await tx.bagTemplateItem.upsert({
        where: { templateId_productId: { templateId: id, productId: i.productId } },
        create: { templateId: id, productId: i.productId, suggestedQty: new Prisma.Decimal(i.quantity) },
        update: { suggestedQty: new Prisma.Decimal(i.quantity), isActive: true },
      });
    }
    const item = await tx.bagTemplate.update({ where: { id }, data: { name: data.name }, include: { items: { where: { isActive: true } } } });
    await audit(tx, actor, "UPDATE", "BagTemplate", id);
    return item;
  }, { isolationLevel: "Serializable" });
}
export async function archiveTemplate(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    if (!(await tx.bagTemplate.findFirst({ where: { id, isActive: true } }))) throw missing();
    const item = await tx.bagTemplate.update({ where: { id }, data: { isActive: false } });
    await audit(tx, actor, "ARCHIVE", "BagTemplate", id);
    return item;
  });
}

export async function distribute(data: DistributionInput, actor: string) {
  return invalidateAfterStockWrite(prisma.$transaction(tx => distributeInTransaction(tx, data, actor), { isolationLevel: "Serializable" }));
}

// O chamador mantém a entrega e a baixa dentro da mesma transação.
export async function distributeInTransaction(tx: Tx, data: DistributionInput, actor: string) {
    const user = await tx.user.findUnique({ where: { id: actor }, select: { member: { select: { dateOfBirth: true } } } });
    if (!user?.member || !isAdult(user.member.dateOfBirth, new Date()))
      throw new HttpError(422, "AGE_REQUIREMENT", "A movimentação exige membro com 18 anos ou mais.");
    if (data.familyId) await accessibleFamily(tx, actor, data.familyId, true);
    if (data.memberId && !(await tx.member.findFirst({ where: { id: data.memberId, status: "ACTIVE" }, select: { id: true } }))) throw missing();
    if (data.organizationId && !(await tx.organization.findFirst({ where: { id: data.organizationId, isActive: true }, select: { id: true } }))) throw missing();
    const model = data.templateId ? await tx.bagTemplate.findFirst({ where: { id: data.templateId, isActive: true },
      include: { items: { where: { isActive: true } } } }) : null;
    if (data.templateId && !model) throw missing();
    let items: ReturnType<typeof consolidateBagItems>;
    try {
      items = consolidateBagItems([
        ...(model?.items.map(i => ({ productId: i.productId, quantity: i.suggestedQty, templateItemId: i.id })) ?? []),
        ...data.extraItems,
      ]);
    } catch (error) {
      if (error instanceof RangeError) throw new HttpError(422, "QUANTITY_LIMIT", error.message);
      throw error;
    }
    if (!items.length) throw new HttpError(422, "EMPTY_DISTRIBUTION", "Informe itens para a entrega.");
    await activeProducts(tx, items.map(i => i.productId));
    // Uma única saída contém os totais consolidados e é vinculada à entrega.
    const now = new Date();
    const movement = await tx.stockMovement.create({ data: {
      type: StockMovementType.EXIT, destinationType: data.familyId ? DestinationType.FAMILY : data.memberId ? DestinationType.MEMBER : DestinationType.ORGANIZATION,
      familyRecipientId: data.familyId, memberRecipientId: data.memberId, organizationRecipientId: data.organizationId,
      createdByUserId: actor, createdAt: now,
      items: { create: items.map(i => ({ productId: i.productId, quantity: i.quantity })) },
    }, include: { items: true } });
    const byProduct = new Map(movement.items.map(i => [i.productId, i.id]));
    const delivery = await tx.bagDistribution.create({ data: {
      stockMovementId: movement.id, templateId: model?.id, performedByUserId: actor, distributedAt: now,
      items: { create: items.map(i => ({ movementItemId: byProduct.get(i.productId)!, templateItemId: i.templateItemId })) },
    }, include: { items: { include: { movementItem: true } } } });
    await checkNegativeBalances(tx, items.map(i => i.productId), movement.id);
    await audit(tx, actor, "CREATE", "StockMovement", movement.id);
    await audit(tx, actor, "CREATE", "BagDistribution", delivery.id);
    return delivery;
}
export async function distributions() {
  return prisma.bagDistribution.findMany({ include: distributionInclude,
    orderBy: [{ distributedAt: "desc" }, { id: "asc" }], take: 100 });
}
export async function distribution(id: string) {
  const item = await prisma.bagDistribution.findUnique({ where: { id },
    include: distributionInclude });
  if (!item) throw missing();
  return item;
}
