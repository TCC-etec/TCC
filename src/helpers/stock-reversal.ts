import { StockMovementType } from "../generated/prisma/client.js";

export function reversalType(type: StockMovementType): StockMovementType | null {
  if (type === StockMovementType.ENTRY) return StockMovementType.EXIT;
  if (type === StockMovementType.EXIT) return StockMovementType.ENTRY;
  return null;
}
