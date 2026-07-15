import type { Response, NextFunction } from "express";
import { verifyToken } from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";
import type { AuthenticatedRequest } from "../types/auth.js";

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    const token = header.slice(7);
    req.user = verifyToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

/** Optional auth: attaches user if token present, never blocks. */
export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next();
  }
  try {
    req.user = verifyToken(header.slice(7));
  } catch {
    // ignore invalid token for optional paths
  }
  next();
}
