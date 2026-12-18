import type { RequestHandler } from "express";
import { loginSchema, createUserSchema, ChangePasswordInput } from "../validators/validate-body.js";
import { loginService, meService, passwordResetService, registerService } from "../services/auth.service.js";
import { HttpError } from "../utils/http-error.js";

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const result = await loginService({ email, password });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const register: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = createUserSchema.parse(req.body);

    const result = await registerService({ name, email, password });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export const me: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new Error("User ID not found in request.");
    }
    const result = await meService({ userId });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export const changePasswordController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { currentPassword, newPassword } =
      req.body as ChangePasswordInput;

    const userId = req.userId;
    if (!userId) {
        throw new HttpError(400, "BAD_REQUEST", "User ID not found in request.");
    }

    const result = await passwordResetService({
      userId,
      currentPassword,
      newPassword,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};