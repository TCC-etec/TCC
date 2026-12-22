import { test } from "node:test";
import assert from "node:assert/strict";
import { consolidateBagItems } from "../src/helpers/bag-items.js";
import { templateSchema, distributionSchema } from "../src/validators/bag.validator.js";

const id = "123e4567-e89b-42d3-a456-426614174000";
test("modelo exige itens com quantidades positivas", () => {
  assert.equal(templateSchema.safeParse({ name: "Bolsa fictícia", items: [{ productId: id, quantity: 1.5 }] }).success, true);
  assert.equal(templateSchema.safeParse({ name: "Bolsa fictícia", items: [] }).success, false);
});
test("entrega exige destinatário único e itens", () => {
  assert.equal(distributionSchema.safeParse({ familyId: id }).success, false);
  assert.equal(distributionSchema.safeParse({ familyId: id, memberId: id, templateId: id }).success, false);
  assert.equal(distributionSchema.safeParse({ memberId: id, extraItems: [{ productId: id, quantity: 1 }] }).success, true);
});
test("modelo e avulso do mesmo produto geram uma baixa consolidada", () => {
  const items = consolidateBagItems([{ productId: id, quantity: 1.125, templateItemId: "item" }, { productId: id, quantity: 0.25 }]);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity.toString(), "1.375");
  assert.equal(items[0].templateItemId, "item");
});

test("a soma não pode ultrapassar a capacidade da coluna", () => {
  assert.throws(() => consolidateBagItems([
    { productId: id, quantity: 99999999999 },
    { productId: id, quantity: 1 },
  ]), RangeError);
});
