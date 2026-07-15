import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as reminderService from "../services/reminder.service.js";
import { Activity } from "../models/Activity.js";

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await reminderService.getReminder(req.params.id);
  res.json({ success: true, data });
});

export const upsert = asyncHandler(async (req: Request, res: Response) => {
  const data = await reminderService.upsertReminder(req.params.id, req.body);
  res.json({ success: true, data });
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const overdue = req.query.overdue === "true";
  const data = await reminderService.listReminders(overdue);
  res.json({ success: true, data });
});

export const listActivities = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await Activity.find({ applicationId: req.params.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data });
  }
);
