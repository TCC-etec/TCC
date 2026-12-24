import {
  Router,
  type Request,
  type Response,
  type RequestHandler,
} from "express";
import { z, type ZodType } from "zod";
import { authMiddleware, checkRole } from "../middlewares/auth.middleware.js";
import { stockRouter } from "./stock.routes.js";
import { bagRouter } from "./bag.routes.js";
import { activityRouter } from "./activity.routes.js";
import { validateBody } from "../validators/validate-body.js";
import {
  idSchema,
  listSchema,
  conferenceSchema,
  conferenceUpdateSchema,
  memberSchema,
  memberUpdateSchema,
  familySchema,
  familyUpdateSchema,
  officeSchema,
} from "../validators/registry.validator.js";
import { registry } from "../services/registry.service.js";

export const registryRouter = Router();
registryRouter.use(authMiddleware);
registryRouter.use(stockRouter);
registryRouter.use(bagRouter);
registryRouter.use(activityRouter);

const id = (req: Request, key = "id") => idSchema.parse(req.params[key]);
const actor = (req: Request) => {
  if (!req.userId) throw new Error("Usuário da operação indisponível.");
  return req.userId;
};
const list = (req: Request) => listSchema.parse(req.query);
const conferenceFilter = (req: Request) =>
  req.query.conferenceId === undefined
    ? undefined
    : idSchema.parse(req.query.conferenceId);
const body = (schema: ZodType) => validateBody(schema);
const reply =
  (
    status: number,
    handler: (req: Request) => Promise<unknown>,
  ): RequestHandler =>
  async (req: Request, res: Response) => {
    res.status(status).json(await handler(req));
  };

registryRouter.get(
  "/conferences",
  reply(200, (req) => registry.conferences(list(req))),
);
registryRouter.get(
  "/conferences/:id",
  reply(200, (req) => registry.conference(id(req))),
);
registryRouter.post(
  "/conferences",
  checkRole("ADMIN"),
  body(conferenceSchema),
  reply(201, (req) => registry.createConference(req.body, actor(req))),
);
registryRouter.patch(
  "/conferences/:id",
  body(conferenceUpdateSchema),
  reply(200, (req) => registry.updateConference(id(req), req.body, actor(req))),
);
registryRouter.post(
  "/conferences/:id/archive",
  checkRole("ADMIN"),
  reply(200, (req) => registry.archiveConference(id(req), actor(req))),
);

registryRouter.get(
  "/members",
  reply(200, (req) => registry.members(list(req), conferenceFilter(req))),
);
registryRouter.get(
  "/members/:id",
  reply(200, (req) => registry.member(id(req))),
);
registryRouter.post(
  "/members",
  body(memberSchema),
  checkRole("ADMIN"),
  reply(201, (req) => registry.createMember(req.body, actor(req))),
);
registryRouter.patch(
  "/members/:id",
  body(memberUpdateSchema),
  reply(200, (req) => registry.updateMember(id(req), req.body, actor(req))),
);
registryRouter.post(
  "/members/:id/archive",
  checkRole("ADMIN"),
  reply(200, (req) => registry.archiveMember(id(req), actor(req))),
);
registryRouter.post(
  "/members/:id/offices",
  checkRole("ADMIN"),
  body(officeSchema),
  reply(201, (req) => registry.assignOffice(id(req), req.body, actor(req))),
);
registryRouter.patch(
  "/members/:id/offices/:officeId/end",
  body(z.object({ endsOn: z.iso.date() })),
  reply(200, (req) =>
    registry.endOffice(
      id(req),
      id(req, "officeId"),
      req.body.endsOn,
      actor(req),
    ),
  ),
);

registryRouter.get(
  "/families",
  reply(200, (req) => registry.families(list(req), actor(req), conferenceFilter(req))),
);
registryRouter.get(
  "/families/:id",
  reply(200, (req) => registry.family(id(req), actor(req))),
);
registryRouter.post(
  "/families",
  body(familySchema),
  reply(201, (req) => registry.createFamily(req.body, actor(req))),
);
registryRouter.patch(
  "/families/:id",
  body(familyUpdateSchema),
  reply(200, (req) => registry.updateFamily(id(req), req.body, actor(req))),
);
registryRouter.post(
  "/families/:id/archive",
  reply(200, (req) => registry.archiveFamily(id(req), actor(req))),
);
