// @ts-ignore -- declarações de tipos do Node.js não estão disponíveis neste projeto
import { test } from "node:test";
// @ts-ignore -- declarações de tipos do Node.js não estão disponíveis neste projeto
import assert from "node:assert/strict";
import { eventDataSchema, eventListSchema, attendanceSchema, visitSchema } from "../src/validators/activity.validator.js";

const event = { calendarKind: "VICENTINOS", name: "Evento fictício", eventDate: "2026-12-18",
  location: "Sala de teste", theme: "Tema de teste", speaker: "Pessoa de teste" };

test("pedido exige calendário e data válidos", () => {
  assert.equal(eventDataSchema.safeParse(event).success, true);
  assert.equal(eventDataSchema.safeParse({ ...event, calendarKind: "OUTRO" }).success, false);
  assert.equal(eventDataSchema.safeParse({ ...event, eventDate: "2026-02-31" }).success, false);
});

test("consulta rejeita intervalo invertido", () => {
  assert.equal(eventListSchema.safeParse({ from: "2026-12-20", to: "2026-12-18" }).success, false);
  assert.equal(eventListSchema.safeParse({}).success, true);
});

test("participação aceita zero e rejeita quantidade negativa", () => {
  const data = { conferenceId: "123e4567-e89b-42d3-a456-426614174000", memberCount: 0 };
  assert.equal(attendanceSchema.safeParse(data).success, true);
  assert.equal(attendanceSchema.safeParse({ ...data, memberCount: -1 }).success, false);
});

test("visita exige data e descrição", () => {
  assert.equal(visitSchema.safeParse({ visitDate: "2026-12-18", description: "Visita fictícia" }).success, true);
  assert.equal(visitSchema.safeParse({ visitDate: "2026-12-18", description: " " }).success, false);
});
