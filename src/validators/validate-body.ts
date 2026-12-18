import type { RequestHandler } from "express";
import { HttpError } from "../utils/http-error.js";
import { z, type ZodType } from "zod";


export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      next(
        new HttpError(
          422,
          "VALIDATION_ERROR",
          "Os dados enviados são inválidos.",
          details,
        ),
      );
      return;
    }

    req.body = result.data;
    next();
  };
}


export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .transform((email) => email.toLowerCase()),

  password: z
    .string()
    .min(1, "Informe sua senha."),
});

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "O nome deve ter pelo menos 3 caracteres.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),

  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .max(254, "O e-mail deve ter no máximo 254 caracteres.")
    .transform((email) => email.toLowerCase()),

  password: z
    .string()
    .min(12, "A senha deve ter pelo menos 12 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Informe sua senha atual."),

  newPassword: z
    .string()
    .min(12, "A nova senha deve ter pelo menos 12 caracteres.")
    .max(128, "A nova senha deve ter no máximo 128 caracteres."),
}).refine(
  (data) => data.currentPassword !== data.newPassword,
  {
    message: "A nova senha deve ser diferente da senha atual.",
    path: ["newPassword"],
  }
);


export type LoginInput = z.infer<typeof loginSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;