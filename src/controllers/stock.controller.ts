import { respond, id, actor } from "./registry.controller-helpers.js";
import * as stock from "../services/stock.service.js";
import { ProductUnit } from "../generated/prisma/enums.js";
import { Request, Response } from "express";
import { z } from "zod";
import { reconcileProduct, reverseMovement } from "../services/stock-maintenance.service.js";
import { monthlyStock } from "../services/stock-report.service.js";

export const units = respond(200, async () => Object.values(ProductUnit));
export const listProducts = respond(200, () => stock.products());
export const getProduct = respond(200, req => stock.product(id(req)));
export const createProduct = respond(201, req => stock.createProduct(req.body, actor(req)));
export const updateProduct = respond(200, req => stock.updateProduct(id(req), req.body, actor(req)));
export const archiveProduct = respond(200, req => stock.archiveProduct(id(req), actor(req)));
export const balance = respond(200, req => stock.productBalance(id(req)));
export const entry = respond(201, req => stock.movement(req.body, actor(req)));
export const exit = respond(201, req => stock.movement(req.body, actor(req)));
export const movements = respond(200, () => stock.movements());
export const alerts = respond(200, () => stock.alerts());
export const reverse = respond(201, req => reverseMovement(id(req), req.body.reason, actor(req)));
export const monthlyReport = respond(200, req => {
  const { year } = z.object({ year: z.coerce.number().int().min(1900).max(9998).optional() }).parse(req.query);
  return monthlyStock(year);
});
export async function reconcile(req: Request, res: Response) {
  const productId = z.uuid().parse(req.params.id);
  const { physical, notes } = req.body;

  const result = await reconcileProduct(productId, physical, notes, req.userId!);
  res.status(201).json(result);
}
