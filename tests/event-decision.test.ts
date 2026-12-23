import { test } from "node:test";
import assert from "node:assert/strict";
import { eventProposal } from "../src/helpers/event-decision.js";

const data = {
  calendarKind: "VICENTINOS",
  name: "Evento fictício",
  eventDate: "2027-03-15",
  location: "Sala fictícia",
  theme: "Encontro",
  speaker: "Pessoa fictícia",
};
test("pedido de inclusão e alteração preserva dados válidos", () => {
  assert.equal(
    eventProposal("CREATE_EVENT", "Event", null, data).name,
    data.name,
  );
  assert.equal(
    eventProposal("UPDATE_EVENT", "Event", "id", data).calendarKind,
    "VICENTINOS",
  );
});
test("pedido inconsistente ou com data inválida é recusado", () => {
  assert.throws(() => eventProposal("UPDATE_EVENT", "Event", null, data));
  assert.throws(() =>
    eventProposal("CREATE_EVENT", "Event", null, {
      ...data,
      eventDate: "2027-02-31",
    }),
  );
});
