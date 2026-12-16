// server/src/db.js
import mongoose from "mongoose";
import { config } from "./config.js";

/** Connects to MongoDB Atlas. Fails at startup if the URI is missing. */
export async function connectDb() {
  if (!config.mongoUri) throw new Error("MONGODB_URI is not set");
  mongoose.set("strictQuery", true);
  await mongoose.connect(config.mongoUri);
}