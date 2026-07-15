import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReferral extends Document {
  applicationId: Types.ObjectId;
  name: string;
  linkedIn?: string;
  referralRequested: boolean;
  referralCompleted: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const referralSchema = new Schema<IReferral>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    name: { type: String, default: "" },
    linkedIn: { type: String, default: "" },
    referralRequested: { type: Boolean, default: false },
    referralCompleted: { type: Boolean, default: false },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Referral = mongoose.model<IReferral>("Referral", referralSchema);
