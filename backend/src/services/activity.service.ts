import { Activity } from "../models/Activity.js";
import type { ActivityType } from "../utils/enums.js";
import type { Types } from "mongoose";

export async function logActivity(
  applicationId: string | Types.ObjectId,
  type: ActivityType,
  message: string,
  metadata?: Record<string, unknown>
) {
  return Activity.create({
    applicationId,
    type,
    message,
    metadata,
  });
}
