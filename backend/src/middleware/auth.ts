import type { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/app-error.js";
import { verifyAuthToken } from "../utils/jwt.js";

export type AuthenticatedRequest = Request & {
  userId?: string;
  userEmail?: string;
};

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  if (!token) {
    next(new AppError("Authorization token is required.", 401));
    return;
  }

  try {
    const payload = verifyAuthToken(token);
    req.userId = payload.userId;
    req.userEmail = payload.email;
    next();
  } catch {
    next(new AppError("Invalid or expired token.", 401));
  }
}
