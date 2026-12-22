import { prisma } from "../db/prisma.js";
import { Prisma, StockMovementType, StockAlertKind, StockAlertStatus, DestinationType, EntryMethod } from "../generated/prisma/client.js";
import { audit, missing, activeFamily } from "../helpers/registry.helpers.js";
import { HttpError } from "../utils/http-error.js";
import { isAdult } from "../helpers/stock-rules.js";
import type { ProductInput, EntryInput, ExitInput } from "../validators/stock.validator.js";

type Tx = Prisma.TransactionClient;
const conflict = (message: string) => new HttpError(409, "STOCK_CONFLICT", message);

export async function products() {
  return prisma.product.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }] });
}
export async function product(id: string) {
  const item = await prisma.product.findUnique({ where: { id } });
  if (!item) throw missing();
  return item;
}
export async function createProduct(data: ProductInput, actor: string) {
  try {
    return await prisma.$transaction(async tx => {
      const item = await tx.product.create({ data });
      await audit(tx, actor, "CREATE", "Product", item.id);
      return item;
    });
  } catch (error) {
    // O nome é único no banco; uma repetição deve retornar conflito ao cliente.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      throw conflict("Já existe um produto com esse nome.");
    throw error;
  }
}
export async function updateProduct(id: string, data: Partial<ProductInput>, actor: string) {
  return prisma.$transaction(async tx => {
    const current = await tx.product.findFirst({ where: { id, isActive: true } });
    if (!current) throw missing();
    // Trocar a unidade depois de movimentar mudaria o significado do histórico.
    if (data.unit && data.unit !== current.unit && await tx.stockMovementItem.count({ where: { productId: id } }))
      throw conflict("Não altere a unidade de um produto com movimentações.");
    const item = await tx.product.update({ where: { id }, data });
    await audit(tx, actor, "UPDATE", "Product", id);
    return item;
  }, { isolationLevel: "Serializable" });
}
export async function archiveProduct(id: string, actor: string) {
  return prisma.$transaction(async tx => {
    if (!(await tx.product.findFirst({ where: { id, isActive: true } }))) throw missing();
    const item = await tx.product.update({ where: { id }, data: { isActive: false, archivedAt: new Date() } });
    await audit(tx, actor, "ARCHIVE", "Product", id);
    return item;
  }, { isolationLevel: "Serializable" });
}

// Ajustes armazenam a diferença com sinal; entradas somam e saídas subtraem.
export async function balance(tx: Tx, productId: string) {
  const groups = await tx.stockMovementItem.groupBy({ by: ["movementId"], where: { productId }, _sum: { quantity: true } });
  if (!groups.length) return new Prisma.Decimal(0);
  const movements = await tx.stockMovement.findMany({ where: { id: { in: groups.map(g => g.movementId) } }, select: { id: true, type: true } });
  const types = new Map(movements.map(m => [m.id, m.type]));
  return groups.reduce((sum, g) => {
    const qty = g._sum.quantity ?? new Prisma.Decimal(0);
    return types.get(g.movementId) === StockMovementType.EXIT ? sum.sub(qty) : sum.add(qty);
  }, new Prisma.Decimal(0));
}

// Compartilhado com entregas para que uma saída gere o mesmo alerta de estoque.
export async function checkNegativeBalances(tx: Tx, productIds: string[], movementId: string) {
  for (const productId of productIds) {
    const current = await balance(tx, productId);
    if (current.isNegative() && !(await tx.stockAlert.findFirst({ where: { productId, kind: StockAlertKind.NEGATIVE_BALANCE, status: StockAlertStatus.OPEN } })))
      await tx.stockAlert.create({ data: { productId, kind: StockAlertKind.NEGATIVE_BALANCE, observedBalance: current, movementId } });
  }
}
export async function productBalance(id: string) {
  await product(id);
  return prisma.$transaction(async tx => ({ productId: id, balance: (await balance(tx, id)).toString() }), { isolationLevel: "RepeatableRead" });
}

export async function movement(data: EntryInput | ExitInput, actor: string) {
  const isEntry = "entryMethod" in data;
  return prisma.$transaction(async tx => {
    // A idade vem do cadastro institucional e é calculada na data da operação.
    const user = await tx.user.findUnique({ where: { id: actor }, select: { member: { select: { dateOfBirth: true } } } });
    if (!user?.member || !isAdult(user.member.dateOfBirth, new Date()))
      throw new HttpError(422, "AGE_REQUIREMENT", "A movimentação exige membro com 18 anos ou mais.");
    const ids = data.items.map(i => i.productId);
    if (await tx.product.count({ where: { id: { in: ids }, isActive: true } }) !== ids.length) throw missing();
    if (!isEntry && data.destinationType === DestinationType.FAMILY) await activeFamily(tx, data.familyRecipientId!);
    if (!isEntry && data.destinationType === DestinationType.MEMBER &&
      !(await tx.member.findFirst({ where: { id: data.memberRecipientId, status: "ACTIVE" }, select: { id: true } }))) throw missing();
    if (!isEntry && data.destinationType === DestinationType.ORGANIZATION &&
      !(await tx.organization.findFirst({ where: { id: data.organizationRecipientId, isActive: true }, select: { id: true } }))) throw missing();
    if (isEntry && data.donationAuthorizedByMemberId &&
      !(await tx.member.findFirst({ where: { id: data.donationAuthorizedByMemberId, status: "ACTIVE" }, select: { id: true } }))) throw missing();
    const item = await tx.stockMovement.create({ data: {
      type: isEntry ? StockMovementType.ENTRY : StockMovementType.EXIT,
      ...(isEntry ? { entryMethod: data.entryMethod, donationPlace: data.donationPlace,
        donationAuthorizedByMemberId: data.donationAuthorizedByMemberId } : {
        destinationType: data.destinationType, familyRecipientId: data.familyRecipientId,
        organizationRecipientId: data.organizationRecipientId, memberRecipientId: data.memberRecipientId, destinationDescription: data.destinationDescription,
      }),
      createdByUserId: actor, createdAt: new Date(),
      items: { create: data.items.map(i => ({ productId: i.productId, quantity: new Prisma.Decimal(i.quantity) })) },
    }, include: { items: true } });
    // O saldo negativo é permitido. O alerta registra a divergência na mesma transação.
    await checkNegativeBalances(tx, ids, item.id);
    await audit(tx, actor, "CREATE", "StockMovement", item.id);
    return item;
  }, { isolationLevel: "Serializable" });
}

export async function movements() {
  return prisma.stockMovement.findMany({ include: { items: true }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 100 });
}
export async function alerts() {
  return prisma.stockAlert.findMany({ orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 100 });
}
