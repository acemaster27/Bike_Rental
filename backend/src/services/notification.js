import { prisma } from '../lib/prisma.js';
import { smsService } from '../lib/sms.js';

/**
 * Notification Service
 * 
 * Schedules and sends SMS notifications for booking events.
 */

/**
 * Schedule a notification (stores in DB, sent later by cron or immediately).
 */
export async function scheduleNotification({ customerId, bookingId, type, message, phone, scheduledFor }) {
  return await prisma.notification.create({
    data: {
      customerId,
      bookingId,
      type,
      message,
      phone,
      scheduledFor: scheduledFor || new Date(),
      isSent: false,
    },
  });
}

/**
 * Send a notification immediately via SMS.
 */
export async function sendNotificationNow({ customerId, bookingId, type, message, phone }) {
  const notification = await scheduleNotification({
    customerId,
    bookingId,
    type,
    message,
    phone,
    scheduledFor: new Date(),
  });

  try {
    await smsService.send(phone, message);
    await prisma.notification.update({
      where: { id: notification.id },
      data: { isSent: true, sentAt: new Date() },
    });
  } catch (error) {
    console.error(`Failed to send SMS to ${phone}:`, error.message);
    // Don't throw — notification failure shouldn't break business logic
  }

  return notification;
}

/**
 * Send booking confirmation SMS.
 */
export async function sendBookingConfirmation(booking) {
  const message = `🏍️ Snap Rides: Your booking ${booking.bookingCode} is confirmed!\n` +
    `Bike: ${booking.bike?.name || 'N/A'}\n` +
    `Pickup: ${new Date(booking.startTime).toLocaleString('en-IN')}\n` +
    `Return by: ${new Date(booking.expectedEndTime).toLocaleString('en-IN')}`;

  await sendNotificationNow({
    customerId: booking.customerId,
    bookingId: booking.id,
    type: 'BOOKING_CONFIRMED',
    message,
    phone: booking.customer?.phone,
  });
}

/**
 * Send all pending notifications that are due.
 * Called by the cron scheduler.
 */
export async function sendPendingNotifications() {
  const pendingNotifications = await prisma.notification.findMany({
    where: {
      isSent: false,
      scheduledFor: { lte: new Date() },
    },
    take: 50, // Process in batches
  });

  let sent = 0;
  for (const notification of pendingNotifications) {
    try {
      await smsService.send(notification.phone, notification.message);
      await prisma.notification.update({
        where: { id: notification.id },
        data: { isSent: true, sentAt: new Date() },
      });
      sent++;
    } catch (error) {
      console.error(`Failed to send notification ${notification.id}:`, error.message);
    }
  }

  return { processed: pendingNotifications.length, sent };
}

/**
 * Schedule a return reminder notification (30 minutes before due).
 */
export async function scheduleReturnReminder(booking) {
  const reminderTime = new Date(booking.expectedEndTime);
  reminderTime.setMinutes(reminderTime.getMinutes() - 30);

  // Only schedule if the reminder time is in the future
  if (reminderTime > new Date()) {
    const message = `⏰ Snap Rides Reminder: Your rental for ${booking.bike?.name || 'bike'} ` +
      `(Booking: ${booking.bookingCode}) is due in 30 minutes. ` +
      `Please return it by ${new Date(booking.expectedEndTime).toLocaleString('en-IN')} to avoid late fees.`;

    await scheduleNotification({
      customerId: booking.customerId,
      bookingId: booking.id,
      type: 'RETURN_REMINDER',
      message,
      phone: booking.customer?.phone,
      scheduledFor: reminderTime,
    });
  }
}
