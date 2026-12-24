import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";
import { Prisma } from "../generated/prisma/client.js";

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, "NOT_FOUND", "Rota não encontrada."));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Uma gravação concorrente pode invalidar uma transação serializável.
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
    res.status(409).json({ error: { code: "TRANSACTION_CONFLICT", message: "Os dados mudaram durante a operação. Consulte o estado atual antes de tentar novamente." } });
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(422).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Os dados enviados são inválidos.",
        details: error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (isMalformedJsonError(error)) {
    res.status(400).json({
      error: { code: "INVALID_JSON", message: "O corpo da requisição contém JSON inválido." },
    });
    return;
  }

  if (isPayloadTooLargeError(error)) {
    res.status(413).json({
      error: { code: "PAYLOAD_TOO_LARGE", message: "O corpo da requisição excede o limite permitido." },
    });
    return;
  }

  // Não imprime o objeto de erro bruto, que pode incluir URLs de conexão ou dados do request.
  console.error("Erro interno não tratado na API.");
  res.status(500).json({
    error: { code: "INTERNAL_SERVER_ERROR", message: "Erro interno do servidor." },
  });
}

function isMalformedJsonError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    typeof error === "object" &&
    error !== null &&
    "body" in error
  );
}

function isPayloadTooLargeError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  );
}
