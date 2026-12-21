import { Prisma } from "../generated/prisma/client.js";

// O ajuste representa a diferença entre a contagem física e o saldo registrado.
export function reconciliationDifference(system: string | number | Prisma.Decimal, physical: string | number | Prisma.Decimal) {
  const counted = new Prisma.Decimal(physical);
  if (counted.isNegative()) throw new RangeError("A quantidade física não pode ser negativa.");
  return counted.sub(system);
}
