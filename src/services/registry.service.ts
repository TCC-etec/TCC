import * as conferences from "./conference.service.js";
import * as members from "./member.service.js";
import * as families from "./family.service.js";

// Mantém o contrato usado pelas rotas existentes e delega as regras aos serviços de cada cadastro.
export const registry = {
  ...conferences,
  ...members,
  ...families,
};
