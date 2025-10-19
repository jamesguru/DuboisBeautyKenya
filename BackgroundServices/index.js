// Update your main cron service file
import express from "express";
import dotenv from "dotenv";
import dbConnection from "./utils/db.js";
import cron from "node-cron";
import sendWelcomeEmail from "./EmailServices/sendWelcomeEmail.js";
import sendPendingOrderEmail from "./EmailServices/sendPendingOrderEmail.js";
import sendDeliveredOrderEmail from "./EmailServices/sendDeliveredOrderEmail.js";
import sendPromotionEmail from "./EmailServices/sendPromotionemail.js";
import sendTimetableEmail from "./EmailServices/sendTimetabeEmail.js"; 
import sendSkincareReminder from "./EmailServices/sendSkincareReminder.js";
import { scheduleAnalyticsCleanup } from "./EmailServices/clearAnalytics.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT;

// SCHEDULE SERVICES
const services = () => {
  // Run every 10 seconds to check for new timetable requests
  cron.schedule("*/10 * * * * *", () => {
    sendWelcomeEmail();
    sendPendingOrderEmail();
    sendDeliveredOrderEmail();
    sendTimetableEmail();
  });

  // Morning reminders at 5:00 AM EAT (2:00 AM UTC)
  cron.schedule("0 2 * * *", () => {
    console.log("Starting morning skincare reminders...");
    sendSkincareReminder('morning');
  });

  // Evening reminders at 7:00 PM EAT (4:00 PM UTC)
  cron.schedule("0 16 * * *", () => {
    console.log("Starting evening skincare reminders...");
    sendSkincareReminder('evening');
  });
};

const promotion = () => {
  cron.schedule("30 5 * * 5", () => {
    sendPromotionEmail();
  });
};

services();
scheduleAnalyticsCleanup();
promotion();

app.listen(PORT, () => {
  console.log(`Background services is running on port ${PORT}`);
  dbConnection();
});