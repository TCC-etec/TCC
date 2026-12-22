import { Prisma } from "../generated/prisma/client.js";

// A coluna de quantidade usa Decimal(14,3).
const maximumQuantity = new Prisma.Decimal("99999999999.999");

// O mesmo produto pode vir do modelo e dos avulsos. A baixa consolida as quantidades.
export function consolidateBagItems(items: { productId: string; quantity: number | Prisma.Decimal; templateItemId?: string }[]) {
  const totals = new Map<string, { productId: string; quantity: Prisma.Decimal; templateItemId?: string }>();
  for (const item of items) {
    const previous = totals.get(item.productId);
    const quantity = (previous?.quantity ?? new Prisma.Decimal(0)).add(item.quantity);
    if (quantity.greaterThan(maximumQuantity)) throw new RangeError("Quantidade consolidada excede o limite.");
    totals.set(item.productId, { productId: item.productId,
      quantity,
      templateItemId: previous?.templateItemId ?? item.templateItemId });
  }
  return [...totals.values()];
}
