import { Types } from "mongoose";
import { Application } from "../models/Application.js";
import { Recruiter } from "../models/Recruiter.js";
import { Referral } from "../models/Referral.js";
import { Reminder } from "../models/Reminder.js";
import { Interview } from "../models/Interview.js";
import { DocumentFile } from "../models/Document.js";
import { Activity } from "../models/Activity.js";
import { AppError } from "../utils/AppError.js";
import { logActivity } from "./activity.service.js";
import { deleteGridFsFile } from "./document.service.js";

export interface ApplicationFilters {
  search?: string;
  status?: string;
  company?: string;
  source?: string;
  dateFrom?: string;
  dateTo?: string;
  priority?: string;
  workMode?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  dateApplied: { applicationDate: -1 },
  dateAppliedAsc: { applicationDate: 1 },
  company: { companyName: 1 },
  companyDesc: { companyName: -1 },
  status: { status: 1 },
  priority: { priority: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
};

export async function listApplications(filters: ApplicationFilters) {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(100, Math.max(1, filters.limit || 25));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (filters.search) {
    query.$or = [
      { companyName: { $regex: filters.search, $options: "i" } },
      { role: { $regex: filters.search, $options: "i" } },
      { "recruiter.name": { $regex: filters.search, $options: "i" } },
      { "referral.name": { $regex: filters.search, $options: "i" } },
    ];
  }

  if (filters.status) {
    const statuses = filters.status.split(",").map((s) => s.trim());
    query.status = statuses.length === 1 ? statuses[0] : { $in: statuses };
  }
  if (filters.company) {
    query.companyName = { $regex: filters.company, $options: "i" };
  }
  if (filters.source) {
    query.applicationSource = filters.source;
  }
  if (filters.priority) {
    query.priority = filters.priority;
  }
  if (filters.workMode) {
    query.workMode = filters.workMode;
  }
  if (filters.dateFrom || filters.dateTo) {
    const dateQuery: Record<string, Date> = {};
    if (filters.dateFrom) dateQuery.$gte = new Date(filters.dateFrom);
    if (filters.dateTo) {
      const end = new Date(filters.dateTo);
      end.setHours(23, 59, 59, 999);
      dateQuery.$lte = end;
    }
    query.applicationDate = dateQuery;
  }

  const sortKey = filters.sort || "newest";
  const sort = SORT_MAP[sortKey] || SORT_MAP.newest;

  const [items, total] = await Promise.all([
    Application.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Application.countDocuments(query),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getApplicationById(id: string): Promise<Record<string, unknown>> {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid application id", 400);
  }

  const application = await Application.findById(id).lean();
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  const [interviews, documents, reminder, activities] = await Promise.all([
    Interview.find({ applicationId: id }).sort({ date: 1, createdAt: 1 }).lean(),
    DocumentFile.find({ applicationId: id }).sort({ createdAt: -1 }).lean(),
    Reminder.findOne({ applicationId: id }).lean(),
    Activity.find({ applicationId: id }).sort({ createdAt: -1 }).lean(),
  ]);

  return { ...application, interviews, documents, reminder, activities };
}

export async function createApplication(data: Record<string, unknown>) {
  const application = await Application.create(data);

  if (application.recruiter?.name) {
    await Recruiter.create({
      applicationId: application._id,
      ...application.recruiter,
    });
  }
  if (application.referral?.name) {
    await Referral.create({
      applicationId: application._id,
      ...application.referral,
    });
  }

  await logActivity(
    application._id,
    "created",
    `Created application for ${application.role} at ${application.companyName}`
  );

  return application;
}

export async function updateApplication(
  id: string,
  data: Record<string, unknown>
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid application id", 400);
  }

  const existing = await Application.findById(id);
  if (!existing) {
    throw new AppError("Application not found", 404);
  }

  const previousStatus = existing.status;
  const previousResume = JSON.stringify(existing.resume);

  Object.assign(existing, data);
  await existing.save();

  if (data.recruiter) {
    await Recruiter.findOneAndUpdate(
      { applicationId: id },
      { applicationId: id, ...(data.recruiter as object) },
      { upsert: true, new: true }
    );
  }
  if (data.referral) {
    await Referral.findOneAndUpdate(
      { applicationId: id },
      { applicationId: id, ...(data.referral as object) },
      { upsert: true, new: true }
    );
  }

  if (data.status && data.status !== previousStatus) {
    if (data.status === "Offer") {
      await logActivity(
        id,
        "offer_received",
        `Offer received from ${existing.companyName}`,
        { from: previousStatus, to: data.status }
      );
    } else {
      await logActivity(
        id,
        "status_changed",
        `Status changed from ${previousStatus} to ${data.status}`,
        { from: previousStatus, to: data.status }
      );
    }
  } else if (data.resume && JSON.stringify(data.resume) !== previousResume) {
    await logActivity(id, "resume_updated", "Resume tracking details updated");
  } else {
    await logActivity(id, "updated", "Application details updated");
  }

  return existing;
}

export async function deleteApplication(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid application id", 400);
  }

  const application = await Application.findById(id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  const docs = await DocumentFile.find({ applicationId: id });
  for (const doc of docs) {
    await deleteGridFsFile(doc.gridFsFileId);
  }

  await Promise.all([
    Interview.deleteMany({ applicationId: id }),
    DocumentFile.deleteMany({ applicationId: id }),
    Activity.deleteMany({ applicationId: id }),
    Reminder.deleteMany({ applicationId: id }),
    Recruiter.deleteMany({ applicationId: id }),
    Referral.deleteMany({ applicationId: id }),
    Application.findByIdAndDelete(id),
  ]);

  return { success: true };
}

export async function addNote(applicationId: string, content: string) {
  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  app.notes.push({ content } as (typeof app.notes)[number]);
  await app.save();

  const note = app.notes[app.notes.length - 1];
  await logActivity(applicationId, "note_added", "Note added");

  return note;
}

export async function updateNote(
  applicationId: string,
  noteId: string,
  content: string
) {
  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  const note = (app.notes as unknown as { id: (id: string) => { content: string; deleteOne: () => void } | null }).id(noteId);
  if (!note) throw new AppError("Note not found", 404);

  note.content = content;
  await app.save();
  await logActivity(applicationId, "note_updated", "Note updated");

  return note;
}

export async function deleteNote(applicationId: string, noteId: string) {
  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  const note = (app.notes as unknown as { id: (id: string) => { content: string; deleteOne: () => void } | null }).id(noteId);
  if (!note) throw new AppError("Note not found", 404);

  note.deleteOne();
  await app.save();

  return { success: true };
}
