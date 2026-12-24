import { Router } from "express";
import * as activity from "../controllers/activity.controller.js";
import { validateBody } from "../validators/validate-body.js";
import { eventDataSchema, attendanceSchema, visitSchema } from "../validators/activity.validator.js";
import { checkRole } from "../middlewares/auth.middleware.js";
import { decideEventRequest } from "../services/event-decision.service.js";
import { eventDecisionSchema } from "../validators/activity.validator.js";

export const activityRouter = Router();

activityRouter.get("/calendars", activity.listCalendars);

activityRouter.get("/events", activity.listEvents);
// A rota fixa deve preceder /events/:id para que "requests" não seja tratado como UUID.
activityRouter.get("/events/requests", checkRole("ADMIN"), activity.listRequests);
activityRouter.get("/events/:id", activity.getEvent);
activityRouter.post("/events/requests", validateBody(eventDataSchema), activity.requestCreation);
activityRouter.post("/events/:id/update-requests", validateBody(eventDataSchema), activity.requestUpdate);
activityRouter.put("/events/:id/attendance", validateBody(attendanceSchema), checkRole("ADMIN"), activity.recordAttendance);
activityRouter.post(
  "/events/requests/:id/decision",
  checkRole("ADMIN"),
  validateBody(eventDecisionSchema),
  activity.decideRequest,
);

activityRouter.get("/families/:familyId/visits", activity.listVisits);
activityRouter.post("/families/:familyId/visits", validateBody(visitSchema), activity.createVisit);
