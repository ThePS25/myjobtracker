import mongoose, { Schema, Document, Types } from "mongoose";
import { DOCUMENT_TYPE, type DocumentType } from "../utils/enums.js";

export interface IDocumentFile extends Document {
  applicationId: Types.ObjectId;
  type: DocumentType;
  originalName: string;
  mimeType: string;
  size: number;
  gridFsFileId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocumentFile>(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: DOCUMENT_TYPE,
      required: true,
    },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    gridFsFileId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  { timestamps: true }
);

export const DocumentFile = mongoose.model<IDocumentFile>(
  "Document",
  documentSchema
);
