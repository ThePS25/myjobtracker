import mongoose, { Schema, Document, Types } from "mongoose";
import {
  INTERVIEW_RESULT,
  type InterviewResult,
} from "../utils/enums.js";

export interface IInterview extends Document {
  applicationId: Types.ObjectId;
  roundName: string;
  date?: Date;
  time?: string;
  interviewer?: string;
  feedback?: string;
  questionsAsked?: string;
  result: InterviewResult;
  createdAt: Date;
  updatedAt: Date;
}

const interviewSchema = new Schema<IInterview>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    roundName: { type: String, required: true },
    date: { type: Date },
    time: { type: String, default: "" },
    interviewer: { type: String, default: "" },
    feedback: { type: String, default: "" },
    questionsAsked: { type: String, default: "" },
    result: {
      type: String,
      enum: INTERVIEW_RESULT,
      default: "Pending",
    },
  },
  { timestamps: true }
);

interviewSchema.index({ date: 1 });

export const Interview = mongoose.model<IInterview>("Interview", interviewSchema);
