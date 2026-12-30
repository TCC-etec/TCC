import { prisma } from "../db/prisma.js";
import {
  Prisma,
  StockAlertStatus,
  StockMovementType,
} from "../generated/prisma/client.js";
import { audit, missing } from "../helpers/registry.helpers.js";
import { reconciliationDifference } from "../helpers/stock-reconciliation.js";
import { balance, checkNegativeBalances, requireAdultMovement } from "./stock.service.js";
import { HttpError } from "../utils/http-error.js";
import { reversalType } from "../helpers/stock-reversal.js";
import { invalidateAfterStockWrite } from "../helpers/report-cache.js";

// A correção preserva o saldo anterior e a contagem física na mesma transação.
export async function reconcileProduct(
  productId: string,
  physical: string | number | Prisma.Decimal,
  notes: string,
  actorId: string,
) {
  return invalidateAfterStockWrite(prisma.$transaction(
    async (tx) => {
      await requireAdultMovement(tx, actorId);
      if (
        !(await tx.product.findFirst({
          where: { id: productId, isActive: true },
          select: { id: true },
        }))
      )
        throw missing();
      const system = await balance(tx, productId);
      const counted = new Prisma.Decimal(physical);
      const difference = reconciliationDifference(system, counted);
      // Os campos de quantidade no banco aceitam até 11 dígitos inteiros e 3 decimais.
      if (system.abs().gt("99999999999.999") || difference.abs().gt("99999999999.999"))
        throw new HttpError(422, "QUANTITY_LIMIT", "O saldo ou ajuste excede o limite de registro.");
      const adjustment = await tx.stockMovement.create({
        data: {
          type: StockMovementType.ADJUSTMENT,
          createdByUserId: actorId,
          createdAt: new Date(),
          items: { create: { productId, quantity: difference } },
        },
        include: { items: true },
      });
      const item = await tx.stockReconciliation.create({
        data: {
          createdByUserId: actorId,
          adjustmentMovementId: adjustment.id,
          notes,
          items: {
            create: {
              productId,
              systemQuantity: system,
              physicalQuantity: counted,
              difference,
              adjustmentMovementItemId: adjustment.items[0].id,
            },
          },
        },
        include: { items: true },
      });
      await tx.stockAlert.updateMany({
        where: { productId, status: StockAlertStatus.OPEN },
        data: {
          status: StockAlertStatus.RESOLVED,
          reconciliationId: item.id,
          resolvedByUserId: actorId,
          resolvedAt: new Date(),
          resolutionNote: notes,
        },
      });
      await audit(tx, actorId, "RECONCILE", "StockReconciliation", item.id);
      return item;
    },
    { isolationLevel: "Serializable" },
  ));
}

// O estorno lança a compensação uma única vez e mantém o movimento original.
export async function reverseMovement(movementId: string, reason: string, actorId: string) {
  return invalidateAfterStockWrite(prisma.$transaction(async tx => {
    await requireAdultMovement(tx, actorId);
    const original = await tx.stockMovement.findUnique({
      where: { id: movementId }, include: { items: true, reversal: { select: { id: true } } },
    });
    if (!original) throw missing();
    if (original.reversal || original.reversalOfId)
      throw new HttpError(409, "ALREADY_REVERSED", "Movimento já estornado ou originado de estorno.");
    const type = reversalType(original.type);
    if (!type) throw new HttpError(409, "INVALID_REVERSAL", "Ajustes devem ser corrigidos por nova reconciliação.");
    const reversal = await tx.stockMovement.create({ data: {
      type, reversalOfId: original.id, reversalReason: reason, createdByUserId: actorId, createdAt: new Date(),
      items: { create: original.items.map(item => ({ productId: item.productId, quantity: item.quantity })) },
    }, include: { items: true } });
    await checkNegativeBalances(tx, original.items.map(item => item.productId), reversal.id);
    await audit(tx, actorId, "REVERSE", "StockMovement", reversal.id);
    return reversal;
  }, { isolationLevel: "Serializable" }));
}
