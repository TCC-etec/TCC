import { NextFunction, Request, Response, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
import { prisma } from "../db/prisma.js";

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


export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação não fornecido."));
  }

  let userId: string;
  try {
    const payload = jwt.verify(authorization.slice(7), env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação inválido."));
    }
    userId = payload.sub;
  } catch {
    return next(new HttpError(401, "UNAUTHORIZED", "Token de autenticação inválido ou expirado."));
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, isActive: true },
    });
    // Uma conta desativada não pode continuar usando um token emitido anteriormente.
    if (!user || !user.isActive) {
      return next(new HttpError(401, "UNAUTHORIZED", "Conta indisponível."));
    }

    req.userId = userId;
    req.user = { role: user.role };
    next();
  } catch (error) {
    next(error);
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
