import * as families from "../services/family.service.js";
import { respond, id, actor, list, conferenceFilter } from "./registry.controller-helpers.js";

export const listFamilies = respond(200, req => families.families(list(req), actor(req), conferenceFilter(req)));
export const getFamily = respond(200, req => families.family(id(req), actor(req)));
export const createFamily = respond(201, req => families.createFamily(req.body, actor(req)));
export const updateFamily = respond(200, req => families.updateFamily(id(req), req.body, actor(req)));
export const archiveFamily = respond(200, req => families.archiveFamily(id(req), actor(req)));
