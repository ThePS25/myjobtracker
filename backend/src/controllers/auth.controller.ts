import type { Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as authService from "../services/auth.service.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { AppError } from "../utils/AppError.js";

export const register = asyncHandler(async (req, res: Response) => {
  const data = await authService.register(req.body);
  res.status(201).json({ success: true, data });
});

export const login = asyncHandler(async (req, res: Response) => {
  const data = await authService.login(req.body);
  res.json({ success: true, data });
});

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const data = await authService.getMe(req.user.id);
  res.json({ success: true, data });
});
