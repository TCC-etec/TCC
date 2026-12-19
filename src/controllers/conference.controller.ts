import * as conferences from "../services/conference.service.js";
import { respond, id, actor, list } from "./registry.controller-helpers.js";

export const listConferences = respond(200, req => conferences.conferences(list(req)));
export const getConference = respond(200, req => conferences.conference(id(req)));
export const createConference = respond(201, req => conferences.createConference(req.body, actor(req)));
export const updateConference = respond(200, req => conferences.updateConference(id(req), req.body, actor(req)));
export const archiveConference = respond(200, req => conferences.archiveConference(id(req), actor(req)));

