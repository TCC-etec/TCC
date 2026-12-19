import { test } from "node:test";
import assert from "node:assert/strict";
import {
  conferenceSchema, memberSchema, officeSchema, familySchema, familyUpdateSchema, listSchema,
} from "../src/validators/registry.validator.js";

const conferenceId = "123e4567-e89b-42d3-a456-426614174000";
const member = {
  fullName: "Pessoa de Teste", cpf: "12345678901", email: "teste@example.invalid",
  phone: "11999999999", address: "Rua de Teste, 10", dateOfBirth: "1990-04-12", conferenceId,
};
const family = {
  conferenceId, address: "Rua de Teste, 20", grossMonthlyIncome: 1500,
  isRenting: true, monthlyRent: 500, monthlyWaterCost: 40, monthlyElectricityCost: 60,
  receivesGovernmentBenefit: false, followUpPeriod: "6 meses", incomeResidenceVerified: true,
  householdMembers: [{ fullName: "Integrante de Teste", dateOfBirth: "2000-01-01" }],
};

test("conferência exige nome", () => {
  assert.equal(conferenceSchema.safeParse({ name: "Jardim Paulista" }).success, true);
  assert.equal(conferenceSchema.safeParse({ name: " " }).success, false);
});

test("membro exige dados e vínculo válido", () => {
  assert.equal(memberSchema.safeParse(member).success, true);
  assert.equal(memberSchema.safeParse({ ...member, conferenceId: "inválido" }).success, false);
  assert.equal(memberSchema.safeParse({ ...member, dateOfBirth: "2020-02-31" }).success, false);
});

test("cargo exige período coerente", () => {
  assert.equal(officeSchema.safeParse({ office: "PRESIDENT", startsOn: "2025-01-01" }).success, true);
  assert.equal(officeSchema.safeParse({ office: "PRESIDENT", startsOn: "2025-01-01", endsOn: "2024-01-01" }).success, false);
});

test("família exige integrantes e valores coerentes", () => {
  assert.equal(familySchema.safeParse(family).success, true);
  assert.equal(familySchema.safeParse({ ...family, householdMembers: [] }).success, false);
  assert.equal(familySchema.safeParse({ ...family, isRenting: false }).success, false);
  assert.equal(familyUpdateSchema.safeParse({ monthlyWaterCost: -1 }).success, false);
});

test("paginação aplica padrões e limites", () => {
  assert.equal(listSchema.parse({}).limit, 20);
  assert.equal(listSchema.parse({ page: "2", limit: "10" }).page, 2);
  assert.equal(listSchema.safeParse({ limit: "101" }).success, false);
});
