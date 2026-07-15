import mongoose, { Schema, Document, Types } from "mongoose";
import {
  APPLICATION_STATUS,
  APPLICATION_SOURCE,
  EMPLOYMENT_TYPE,
  PRIORITY,
  WORK_MODE,
  type ApplicationStatus,
  type ApplicationSource,
  type EmploymentType,
  type Priority,
  type WorkMode,
} from "../utils/enums.js";

export interface INote {
  _id: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILinks {
  jobLink?: string;
  careersPage?: string;
  recruiterLinkedIn?: string;
  referralLinkedIn?: string;
  glassdoor?: string;
}

export interface IResumeTracking {
  resumeVersion?: string;
  coverLetterVersion?: string;
  portfolioLink?: string;
  github?: string;
  linkedIn?: string;
}

export interface IRecruiterEmbed {
  name?: string;
  linkedIn?: string;
  email?: string;
  notes?: string;
}

export interface IReferralEmbed {
  name?: string;
  linkedIn?: string;
  referralRequested?: boolean;
  referralCompleted?: boolean;
  notes?: string;
}

export interface IApplication extends Document {
  companyName: string;
  companyLogo?: string;
  website?: string;
  role: string;
  jobId?: string;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  experienceRequired?: string;
  salaryRange?: string;
  expectedSalary?: string;
  applicationDate?: Date;
  applicationSource?: ApplicationSource;
  priority: Priority;
  status: ApplicationStatus;
  jobDescription?: string;
  links: ILinks;
  resume: IResumeTracking;
  recruiter: IRecruiterEmbed;
  referral: IReferralEmbed;
  notes: INote[];
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    content: { type: String, required: true },
  },
  { timestamps: true }
);

const applicationSchema = new Schema<IApplication>(
  {
    companyName: { type: String, required: true, trim: true, index: true },
    companyLogo: { type: String, default: "" },
    website: { type: String, default: "" },
    role: { type: String, required: true, trim: true },
    jobId: { type: String, default: "" },
    location: { type: String, default: "" },
    workMode: { type: String, enum: WORK_MODE },
    employmentType: { type: String, enum: EMPLOYMENT_TYPE },
    experienceRequired: { type: String, default: "" },
    salaryRange: { type: String, default: "" },
    expectedSalary: { type: String, default: "" },
    applicationDate: { type: Date, index: true },
    applicationSource: { type: String, enum: APPLICATION_SOURCE },
    priority: {
      type: String,
      enum: PRIORITY,
      default: "Medium",
      index: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUS,
      default: "Wishlist",
      index: true,
    },
    jobDescription: { type: String, default: "" },
    links: {
      jobLink: { type: String, default: "" },
      careersPage: { type: String, default: "" },
      recruiterLinkedIn: { type: String, default: "" },
      referralLinkedIn: { type: String, default: "" },
      glassdoor: { type: String, default: "" },
    },
    resume: {
      resumeVersion: { type: String, default: "" },
      coverLetterVersion: { type: String, default: "" },
      portfolioLink: { type: String, default: "" },
      github: { type: String, default: "" },
      linkedIn: { type: String, default: "" },
    },
    recruiter: {
      name: { type: String, default: "" },
      linkedIn: { type: String, default: "" },
      email: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    referral: {
      name: { type: String, default: "" },
      linkedIn: { type: String, default: "" },
      referralRequested: { type: Boolean, default: false },
      referralCompleted: { type: Boolean, default: false },
      notes: { type: String, default: "" },
    },
    notes: [noteSchema],
  },
  { timestamps: true }
);

applicationSchema.index({
  companyName: "text",
  role: "text",
  "recruiter.name": "text",
  "referral.name": "text",
});

export const Application = mongoose.model<IApplication>(
  "Application",
  applicationSchema
);
