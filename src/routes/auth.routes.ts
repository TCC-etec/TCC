import { Router } from "express";

import {
  login,
  register,
  me,
  changePasswordController,
} from "../controllers/auth.controller.js";

import {
  validateBody,
  loginSchema,
  createUserSchema,
  changePasswordSchema,
} from "../validators/validate-body.js";
import { authMiddleware, checkRole } from "../middlewares/auth.middleware.js";

export const authRouter = Router();

// Login
authRouter.post(
  "/login",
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