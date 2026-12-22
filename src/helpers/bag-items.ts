import { Prisma } from "../generated/prisma/client.js";

// O mesmo produto pode vir do modelo e dos avulsos. A baixa consolida as quantidades.
export function consolidateBagItems(items: { productId: string; quantity: number | Prisma.Decimal; templateItemId?: string }[]) {
  const totals = new Map<string, { productId: string; quantity: Prisma.Decimal; templateItemId?: string }>();
  for (const item of items) {
    const previous = totals.get(item.productId);
    totals.set(item.productId, { productId: item.productId,
      quantity: (previous?.quantity ?? new Prisma.Decimal(0)).add(item.quantity),
      templateItemId: previous?.templateItemId ?? item.templateItemId });
  }
  return [...totals.values()];
}
