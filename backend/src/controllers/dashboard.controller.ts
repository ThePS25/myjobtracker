import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as dashboardService from "../services/dashboard.service.js";

export const dashboard = asyncHandler(async (_req: Request, res: Response) => {
  const data = await dashboardService.getDashboard();
  res.json({ success: true, data });
});

export const analytics = asyncHandler(async (_req: Request, res: Response) => {
  const data = await dashboardService.getAnalytics();
  res.json({ success: true, data });
});
