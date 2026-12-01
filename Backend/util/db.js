import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let retryTimer = null;

const dbConnection = async () => {
  const DB = process.env.DB;

  if (!DB) {
    console.error("Missing DB connection string in .env");
    return;
  }

  try {
    await mongoose.connect(DB, {
      family: 4, // Force IPv4 to match your MongoDB Atlas whitelisted IP
      serverSelectionTimeoutMS: 10000,
    });
    console.log("Database is connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    clearTimeout(retryTimer);
    retryTimer = setTimeout(dbConnection, 5000);
  }
};

export default dbConnection;