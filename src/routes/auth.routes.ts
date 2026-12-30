import { Router } from "express";

import {
  login,
  register,
  me,
  changePasswordController,
  deactivate,
} from "../controllers/auth.controller.js";

import {
  validateBody,
  loginSchema,
  createUserSchema,
  changePasswordSchema,
} from "../validators/validate-body.js";
import { authMiddleware, checkRole } from "../middlewares/auth.middleware.js";
import { loginRateLimit } from "../middlewares/rate-limit.middleware.js";

export const authRouter = Router();

authRouter.post("/users/:id/deactivate", authMiddleware, checkRole("ADMIN"), deactivate);

// Login
authRouter.post(
  "/login",
  loginRateLimit,
  validateBody(loginSchema),
  login,
);

// Cadastro de usuário (somente administradores)
authRouter.post(
  "/register",
  authMiddleware,
  checkRole("ADMIN"),
  validateBody(createUserSchema),
  register,
);

// Consultar dados do usuário autenticado
authRouter.get(
  "/me",
  authMiddleware,
  me,
);

// Alterar senha do usuário autenticado
authRouter.patch(
  "/change-password",
  authMiddleware,
  validateBody(changePasswordSchema),
  changePasswordController,
);
