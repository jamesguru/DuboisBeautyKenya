// EmailServices/sendSkincareReminder.js
import ejs from "ejs";
import dotenv from "dotenv";
import sendMail from "../helpers/sendMail.js";
import Timetable from "../models/timetable.model.js";

dotenv.config();

const sendSkincareReminder = async (timeOfDay) => {
  try {
    console.log(`Starting ${timeOfDay} skincare reminder process...`);
    
    // Find all timetable requests that have been processed (status: 1)
    const timetableRequests = await Timetable.find({ status: 1 });
    
    if (timetableRequests.length > 0) {
      console.log(`Sending ${timeOfDay} reminders to ${timetableRequests.length} users...`);
      
      for (let request of timetableRequests) {
        try {
          console.log(`Sending ${timeOfDay} reminder to ${request.email}...`);
          
          // Determine the routine type based on time of day
          const routineType = timeOfDay === 'morning' ? 'AM' : 'PM';
          const subjectTime = timeOfDay === 'morning' ? 'Morning' : 'Evening';
          
          // Render email template
          const emailHtml = await ejs.renderFile(
            "templates/reminder.ejs",
            {
              name: request.name,
              skinType: request.skinType,
              routineType: routineType,
              timeOfDay: timeOfDay,
              scheduledTime: timeOfDay === 'morning' ? request.morningTime : request.eveningTime,
              concerns: request.concerns
            }
          );

          // Prepare email
          const messageOptions = {
            from: `"Dubois Beauty" <${process.env.EMAIL}>`,
            to: request.email,
            subject: `🌅 Skincare Reminder - Time for Your ${subjectTime} Routine!`,
            html: emailHtml
          };

          // Send email
          const result = await sendMail(messageOptions);

          if (result.success) {
            console.log(`${timeOfDay} reminder sent successfully to ${request.email}`);
            
            // Update last reminder sent time (optional)
            await Timetable.findByIdAndUpdate(request._id, { 
              $set: { 
                lastReminderSent: new Date(),
                lastReminderType: timeOfDay
              } 
            });
          } else {
            console.error(`Failed to send ${timeOfDay} reminder to ${request.email}:`, result.error);
          }
          
        } catch (error) {
          console.error(`Error sending ${timeOfDay} reminder to ${request.email}:`, error);
        }
      }
    } else {
      console.log(`No users found for ${timeOfDay} reminders.`);
    }
    
    console.log(`${timeOfDay} skincare reminder process completed.`);
  } catch (error) {
    console.error(`Error in sendSkincareReminder for ${timeOfDay}:`, error);
  }
};

export default sendSkincareReminder;