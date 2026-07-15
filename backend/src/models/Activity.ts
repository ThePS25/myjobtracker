import mongoose, { Schema, Document, Types } from "mongoose";
import { ACTIVITY_TYPE, type ActivityType } from "../utils/enums.js";

export interface IActivity extends Document {
  applicationId: Types.ObjectId;
  type: ActivityType;
  message: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ACTIVITY_TYPE,
      required: true,
    },
    message: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

activitySchema.index({ applicationId: 1, createdAt: -1 });

export const Activity = mongoose.model<IActivity>("Activity", activitySchema);
