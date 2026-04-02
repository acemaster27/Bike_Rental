import cron from 'node-cron';
import { sendPendingNotifications } from '../services/notification.js';

/**
 * Job Scheduler
 * 
 * Runs periodic tasks using node-cron:
 * - Every minute: check for and send pending notifications (return reminders, late warnings)
 */
export function startScheduler() {
  // Send pending notifications every minute
  cron.schedule('* * * * *', async () => {
    try {
      const result = await sendPendingNotifications();
      if (result.sent > 0) {
        console.log(`📬 Sent ${result.sent}/${result.processed} pending notifications`);
      }
    } catch (error) {
      console.error('❌ Notification scheduler error:', error.message);
    }
  });

  console.log('⏰ Scheduler started — checking notifications every minute');
}
