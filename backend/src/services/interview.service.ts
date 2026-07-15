import { Types } from "mongoose";
import { Interview } from "../models/Interview.js";
import { Application } from "../models/Application.js";
import { AppError } from "../utils/AppError.js";
import { logActivity } from "./activity.service.js";

export async function listInterviews(applicationId: string) {
  return Interview.find({ applicationId }).sort({ date: 1, createdAt: 1 }).lean();
}

export async function createInterview(
  applicationId: string,
  data: Record<string, unknown>
) {
  if (!Types.ObjectId.isValid(applicationId)) {
    throw new AppError("Invalid application id", 400);
  }

  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  const interview = await Interview.create({
    ...data,
    applicationId,
  });

  await logActivity(
    applicationId,
    "interview_added",
    `Interview added: ${interview.roundName}`,
    { interviewId: interview._id }
  );

  return interview;
}

export async function updateInterview(
  applicationId: string,
  interviewId: string,
  data: Record<string, unknown>
) {
  const interview = await Interview.findOneAndUpdate(
    { _id: interviewId, applicationId },
    data,
    { new: true, runValidators: true }
  );

  if (!interview) throw new AppError("Interview not found", 404);

  await logActivity(
    applicationId,
    "interview_updated",
    `Interview updated: ${interview.roundName}`,
    { interviewId: interview._id }
  );

  return interview;
}

export async function deleteInterview(
  applicationId: string,
  interviewId: string
) {
  const interview = await Interview.findOneAndDelete({
    _id: interviewId,
    applicationId,
  });

  if (!interview) throw new AppError("Interview not found", 404);

  return { success: true };
}
