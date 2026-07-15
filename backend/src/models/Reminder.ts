import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReminder extends Document {
  applicationId: Types.ObjectId;
  nextFollowUpDate?: Date;
  lastContactedDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reminderSchema = new Schema<IReminder>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      unique: true,
      index: true,
    },
    nextFollowUpDate: { type: Date },
    lastContactedDate: { type: Date },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

reminderSchema.index({ nextFollowUpDate: 1 });

export const Reminder = mongoose.model<IReminder>("Reminder", reminderSchema);
