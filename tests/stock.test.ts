import { test } from "node:test";
import assert from "node:assert/strict";
import { productSchema, entrySchema, exitSchema } from "../src/validators/stock.validator.js";
import { isAdult } from "../src/helpers/stock-rules.js";

const productId = "123e4567-e89b-42d3-a456-426614174000";
const items = [{ productId, quantity: 1.125 }];

test("produto exige unidade conhecida", () => {
  assert.equal(productSchema.safeParse({ name: "Arroz fictício", unit: "KG" }).success, true);
  assert.equal(productSchema.safeParse({ name: "Arroz fictício", unit: "OUTRA" }).success, false);
});
test("entrada aceita fração e exige origem da doação", () => {
  assert.equal(entrySchema.safeParse({ entryMethod: "COLLECTION", items }).success, true);
  assert.equal(entrySchema.safeParse({ entryMethod: "DONATION", items }).success, false);
  assert.equal(entrySchema.safeParse({ entryMethod: "DONATION", donationPlace: "Local fictício", items }).success, true);
  assert.equal(entrySchema.safeParse({ entryMethod: "COLLECTION", items: [{ productId, quantity: 0 }] }).success, false);
});
test("saída exige um destino compatível", () => {
  assert.equal(exitSchema.safeParse({ destinationType: "FAMILY", familyRecipientId: productId, items }).success, true);
  assert.equal(exitSchema.safeParse({ destinationType: "FAMILY", items }).success, false);
  assert.equal(exitSchema.safeParse({ destinationType: "OTHER", destinationDescription: "Destino fictício", items }).success, true);
});
test("idade considera o aniversário", () => {
  const birth = new Date("2008-06-15T00:00:00Z");
  assert.equal(isAdult(birth, new Date("2026-06-14T12:00:00Z")), false);
  assert.equal(isAdult(birth, new Date("2026-06-15T12:00:00Z")), true);
});
