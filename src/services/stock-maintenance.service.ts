import { prisma } from "../db/prisma.js";
import {
  Prisma,
  StockAlertStatus,
  StockMovementType,
} from "../generated/prisma/client.js";
import { audit, missing } from "../helpers/registry.helpers.js";
import { reconciliationDifference } from "../helpers/stock-reconciliation.js";
import { balance } from "./stock.service.js";

type Tx = Prisma.TransactionClient;

// A correção preserva o saldo anterior e a contagem física na mesma transação.
export async function reconcileProduct(
  productId: string,
  physical: string | number | Prisma.Decimal,
  notes: string,
  actorId: string,
) {
  return prisma.$transaction(
    async (tx) => {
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
  );
}
