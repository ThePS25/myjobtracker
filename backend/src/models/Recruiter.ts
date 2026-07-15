import mongoose, { Schema, Document, Types } from "mongoose";

export interface IRecruiter extends Document {
  applicationId: Types.ObjectId;
  name: string;
  linkedIn?: string;
  email?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const recruiterSchema = new Schema<IRecruiter>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    name: { type: String, default: "" },
    linkedIn: { type: String, default: "" },
    email: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Recruiter = mongoose.model<IRecruiter>("Recruiter", recruiterSchema);
