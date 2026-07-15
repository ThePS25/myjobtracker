import type { Request, Response } from "express";
import { pipeline } from "node:stream/promises";
import { asyncHandler } from "../middleware/errorHandler.js";
import * as documentService from "../services/document.service.js";
import { AppError } from "../utils/AppError.js";
import type { DocumentType } from "../utils/enums.js";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const data = await documentService.listDocuments(req.params.id);
  res.json({ success: true, data });
});

export const upload = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("File is required", 400);
  }
  const type = (req.body.type || "Other") as DocumentType;
  const data = await documentService.uploadDocument(
    req.params.id,
    req.file,
    type
  );
  res.status(201).json({ success: true, data });
});

export const download = asyncHandler(async (req: Request, res: Response) => {
  const { doc, downloadStream } = await documentService.getDocumentForDownload(
    req.params.docId
  );
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${encodeURIComponent(doc.originalName)}"`
  );
  res.setHeader("Content-Type", doc.mimeType);
  await pipeline(downloadStream, res);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const data = await documentService.deleteDocument(req.params.docId);
  res.json({ success: true, data });
});
