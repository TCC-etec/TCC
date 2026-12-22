import { respond, id, actor } from "./registry.controller-helpers.js";
import * as bags from "../services/bag.service.js";

export const listTemplates = respond(200, () => bags.templates());
export const getTemplate = respond(200, req => bags.template(id(req)));
export const createTemplate = respond(201, req => bags.createTemplate(req.body, actor(req)));
export const updateTemplate = respond(200, req => bags.updateTemplate(id(req), req.body, actor(req)));
export const archiveTemplate = respond(200, req => bags.archiveTemplate(id(req), actor(req)));
export const distribute = respond(201, req => bags.distribute(req.body, actor(req)));
export const listDistributions = respond(200, () => bags.distributions());
export const getDistribution = respond(200, req => bags.distribution(id(req)));
