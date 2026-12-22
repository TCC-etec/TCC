import { Router } from "express";
import * as bags from "../controllers/bag.controller.js";
import { validateBody } from "../validators/validate-body.js";
import { templateSchema, templateUpdateSchema, distributionSchema } from "../validators/bag.validator.js";

export const bagRouter = Router();
bagRouter.get("/bags/templates", bags.listTemplates);
bagRouter.get("/bags/templates/:id", bags.getTemplate);
bagRouter.post("/bags/templates", validateBody(templateSchema), bags.createTemplate);
bagRouter.patch("/bags/templates/:id", validateBody(templateUpdateSchema), bags.updateTemplate);
bagRouter.post("/bags/templates/:id/archive", bags.archiveTemplate);
bagRouter.post("/bags/distributions", validateBody(distributionSchema), bags.distribute);
bagRouter.get("/bags/distributions", bags.listDistributions);
bagRouter.get("/bags/distributions/:id", bags.getDistribution);
