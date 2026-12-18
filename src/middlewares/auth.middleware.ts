import { NextFunction, Request, Response, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: {
        role: UserRole;
      };
    }
  }
}

type UserRole = "ADMIN" | "USER";


export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação não fornecido."));

  try {
    const payload = jwt.verify(authorization.slice(7), env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação inválido."));
    }
    req.userId = payload.sub;
    next();
  } catch {
    next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação inválido ou expirado."));
  }
}


export const checkRole = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new HttpError(
          401,
          "UNAUTHENTICATED",
          "Você precisa estar autenticado.",
        ),
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new HttpError(
          403,
          "FORBIDDEN",
          "Você não possui permissão para realizar esta operação.",
        ),
      );
    }

    next();
  };
};