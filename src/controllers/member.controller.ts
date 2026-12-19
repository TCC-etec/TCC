import * as members from "../services/member.service.js";
import { respond, id, actor, list, conferenceFilter } from "./registry.controller-helpers.js";

export const listMembers = respond(200, req => members.members(list(req), conferenceFilter(req)));
export const getMember = respond(200, req => members.member(id(req)));
export const createMember = respond(201, req => members.createMember(req.body, actor(req)));
export const updateMember = respond(200, req => members.updateMember(id(req), req.body, actor(req)));
export const archiveMember = respond(200, req => members.archiveMember(id(req), actor(req)));
export const assignOffice = respond(201, req => members.assignOffice(id(req), req.body, actor(req)));
export const endOffice = respond(200, req => members.endOffice(id(req), id(req, "officeId"), req.body.endsOn, actor(req)));

