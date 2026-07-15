import { Types } from "mongoose";
import { Reminder } from "../models/Reminder.js";
import { Application } from "../models/Application.js";
import { AppError } from "../utils/AppError.js";
import { logActivity } from "./activity.service.js";

export async function getReminder(applicationId: string) {
  return Reminder.findOne({ applicationId }).lean();
}

export async function upsertReminder(
  applicationId: string,
  data: {
    nextFollowUpDate?: Date | string | null;
    lastContactedDate?: Date | string | null;
    notes?: string;
  }
) {
  if (!Types.ObjectId.isValid(applicationId)) {
    throw new AppError("Invalid application id", 400);
  }

  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  const payload: Record<string, unknown> = {
    applicationId,
    notes: data.notes ?? "",
  };

  if (data.nextFollowUpDate !== undefined) {
    payload.nextFollowUpDate = data.nextFollowUpDate
      ? new Date(data.nextFollowUpDate)
      : null;
  }
  if (data.lastContactedDate !== undefined) {
    payload.lastContactedDate = data.lastContactedDate
      ? new Date(data.lastContactedDate)
      : null;
  }

  const reminder = await Reminder.findOneAndUpdate(
    { applicationId },
    payload,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await logActivity(
    applicationId,
    "follow_up_updated",
    "Follow-up reminder updated"
  );

  return reminder;
}

export async function listReminders(overdueOnly = false) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const query: Record<string, unknown> = {
    nextFollowUpDate: { $exists: true, $ne: null },
  };

  if (overdueOnly) {
    query.nextFollowUpDate = { $lt: now };
  }

  const reminders = await Reminder.find(query)
    .sort({ nextFollowUpDate: 1 })
    .populate("applicationId", "companyName role status")
    .lean();

  return reminders;
}
