import { Types } from "mongoose";
import { Readable } from "node:stream";
import type { Request } from "express";
import { DocumentFile } from "../models/Document.js";
import { Application } from "../models/Application.js";
import { getGridFSBucket } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { logActivity } from "./activity.service.js";
import type { DocumentType } from "../utils/enums.js";

type UploadedFile = NonNullable<Request["file"]>;

export async function uploadDocument(
  applicationId: string,
  file: UploadedFile,
  type: DocumentType
) {
  if (!Types.ObjectId.isValid(applicationId)) {
    throw new AppError("Invalid application id", 400);
  }

  const app = await Application.findById(applicationId);
  if (!app) throw new AppError("Application not found", 404);

  const bucket = getGridFSBucket();
  const uploadStream = bucket.openUploadStream(file.originalname, {
    contentType: file.mimetype,
    metadata: { applicationId, type },
  });

  await new Promise<void>((resolve, reject) => {
    Readable.from(file.buffer)
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve());
  });

  const doc = await DocumentFile.create({
    applicationId,
    type,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    gridFsFileId: uploadStream.id,
  });

  await logActivity(
    applicationId,
    "document_added",
    `Document added: ${file.originalname}`,
    { type, documentId: doc._id }
  );

  return doc;
}

export async function listDocuments(applicationId: string) {
  return DocumentFile.find({ applicationId }).sort({ createdAt: -1 }).lean();
}

export async function getDocumentForDownload(docId: string) {
  if (!Types.ObjectId.isValid(docId)) {
    throw new AppError("Invalid document id", 400);
  }

  const doc = await DocumentFile.findById(docId);
  if (!doc) throw new AppError("Document not found", 404);

  const bucket = getGridFSBucket();
  const downloadStream = bucket.openDownloadStream(doc.gridFsFileId);

  return { doc, downloadStream };
}

export async function deleteDocument(docId: string) {
  if (!Types.ObjectId.isValid(docId)) {
    throw new AppError("Invalid document id", 400);
  }

  const doc = await DocumentFile.findById(docId);
  if (!doc) throw new AppError("Document not found", 404);

  await deleteGridFsFile(doc.gridFsFileId);
  await DocumentFile.findByIdAndDelete(docId);

  return { success: true };
}

export async function deleteGridFsFile(fileId: Types.ObjectId) {
  try {
    const bucket = getGridFSBucket();
    await bucket.delete(fileId);
  } catch {
    // File may already be missing
  }
}
