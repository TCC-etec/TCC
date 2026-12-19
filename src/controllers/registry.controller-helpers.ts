import type { Request, RequestHandler } from "express";
import { idSchema, listSchema } from "../validators/registry.validator.js";

export const id = (req: Request, key = "id") => idSchema.parse(req.params[key]);
export const actor = (req: Request) => {
  if (!req.userId) throw new Error("Usuário da operação indisponível.");
  return req.userId;
};
export const list = (req: Request) => listSchema.parse(req.query);
export const conferenceFilter = (req: Request) => req.query.conferenceId === undefined
  ? undefined : idSchema.parse(req.query.conferenceId);

// Padroniza a resposta HTTP; as regras e transações ficam nos serviços.
export const respond = (status: number, operation: (req: Request) => Promise<unknown>): RequestHandler =>
  async (req, res) => { res.status(status).json(await operation(req)); };

