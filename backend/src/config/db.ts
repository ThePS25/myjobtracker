import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";
import { env } from "./env.js";

let gridFsBucket: GridFSBucket | null = null;

export async function connectDB(): Promise<void> {
  if (!env.mongoUri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env and add your Atlas connection string.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri);

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB connection established but database handle is unavailable.");
  }

  gridFsBucket = new GridFSBucket(db, { bucketName: "documents" });
  console.log("MongoDB connected");
}

export function getGridFSBucket(): GridFSBucket {
  if (!gridFsBucket) {
    throw new Error("GridFS bucket not initialized. Call connectDB() first.");
  }
  return gridFsBucket;
}
