import { Router } from "express";
import * as stock from "../controllers/stock.controller.js";
import { validateBody } from "../validators/validate-body.js";
import {
  productSchema,
  productUpdateSchema,
  entrySchema,
  exitSchema,
} from "../validators/stock.validator.js";
import { checkRole } from "../middlewares/auth.middleware.js";
import { reconciliationSchema, reversalSchema } from "../validators/stock.validator.js";

export const stockRouter = Router();
stockRouter.get("/stock/units", stock.units);
stockRouter.get("/stock/products", stock.listProducts);
stockRouter.get("/stock/products/:id", stock.getProduct);
stockRouter.post(
  "/stock/products",
  validateBody(productSchema),
  stock.createProduct,
);
stockRouter.patch(
  "/stock/products/:id",
  checkRole("ADMIN"),
  validateBody(productUpdateSchema),
  stock.updateProduct,
);
stockRouter.post(
  "/stock/products/:id/archive",
  checkRole("ADMIN"),
  stock.archiveProduct,
);
stockRouter.get("/stock/products/:id/balance", stock.balance);
stockRouter.get("/stock/movements", stock.movements);
stockRouter.post("/stock/movements/:id/reversal", checkRole("ADMIN"), validateBody(reversalSchema), stock.reverse);
stockRouter.post("/stock/entries", validateBody(entrySchema), stock.entry);
stockRouter.post("/stock/exits", validateBody(exitSchema), stock.exit);
stockRouter.get("/stock/alerts", stock.alerts);
stockRouter.get("/stock/reports/monthly", stock.monthlyReport);
stockRouter.post(
  "/stock/products/:id/reconciliations",
  checkRole("ADMIN"),
  validateBody(reconciliationSchema),
  stock.reconcile,
);
