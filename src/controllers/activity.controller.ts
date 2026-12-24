import { respond, id, actor } from "./registry.controller-helpers.js";
import * as activity from "../services/activity.service.js";
import { eventListSchema } from "../validators/activity.validator.js";
import { Request, Response } from "express";
import { decideEventRequest, eventRequests } from "../services/event-decision.service.js";
import { eventRequestListSchema } from "../validators/activity.validator.js";
import z from "zod";

export const listCalendars = respond(200, async () => activity.calendars());
export const listRequests = respond(200, req => eventRequests(eventRequestListSchema.parse(req.query)));
export const listEvents = respond(200, (req) =>
  activity.events(eventListSchema.parse(req.query)),
);
export const getEvent = respond(200, (req) => activity.event(id(req)));
export const requestCreation = respond(201, (req) =>
  activity.requestEvent(req.body, actor(req)),
);
export const requestUpdate = respond(201, (req) =>
  activity.requestEvent(req.body, actor(req), id(req)),
);
export const recordAttendance = respond(200, (req) =>
  activity.recordAttendance(
    id(req),
    req.body.conferenceId,
    req.body.memberCount,
    actor(req),
  ),
);
export const listVisits = respond(200, (req) =>
  activity.visits(id(req, "familyId"), actor(req)),
);
export const createVisit = respond(201, (req) =>
  activity.createVisit(id(req, "familyId"), req.body, actor(req)),
);

export async function decideRequest(req: Request, res: Response) {
  const requestId = z.uuid().parse(req.params.id);
  const { decision, note } = req.body;

  const result = await decideEventRequest(requestId, decision, req.userId!, note);
  res.status(200).json(result);
}
