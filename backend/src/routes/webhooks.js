import { Router } from 'express';
import express from 'express';
import { stripe } from '../lib/stripe.js';
import { config } from '../config/index.js';
import { handlePaymentSuccess } from '../services/payment.js';
import { sendBookingConfirmation, scheduleReturnReminder } from '../services/notification.js';
import { prisma } from '../lib/prisma.js';

const router = Router();

/**
 * POST /api/webhooks/stripe
 * Stripe sends payment events here. Must use raw body for signature verification.
 */
router.post(
  '/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, config.stripeWebhookSecret);
    } catch (err) {
      console.error('⚠️ Stripe webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;

        if (session.payment_status === 'paid') {
          const result = await handlePaymentSuccess(session);

          // Send confirmation notifications
          const booking = await prisma.booking.findUnique({
            where: { id: result.bookingId },
            include: { bike: true, customer: true },
          });

          if (booking) {
            await sendBookingConfirmation(booking);
            await scheduleReturnReminder(booking);
          }
        }
        break;
      }

      default:
        console.log(`Unhandled Stripe event type: ${event.type}`);
    }

    res.json({ received: true });
  }
);

export default router;
