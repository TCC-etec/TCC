import { Prisma, StockMovementType } from "../generated/prisma/client.js";

// Ajustes já carregam o sinal da diferença. Saídas sempre reduzem o saldo.
export function calculateBalance(rows: { type: StockMovementType; quantity: Prisma.Decimal }[]) {
  return rows.reduce((total, row) => row.type === StockMovementType.EXIT
    ? total.sub(row.quantity) : total.add(row.quantity), new Prisma.Decimal(0));
}
