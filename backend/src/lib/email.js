import { config } from '../config/index.js';

/**
 * Email Service Abstraction
 * 
 * Uses EMAIL_PROVIDER env var to switch between mock (console) and Nodemailer.
 * Mock logs emails to the console in development.
 * Swap to Nodemailer by setting EMAIL_PROVIDER=nodemailer and providing SMTP credentials.
 */

// ─── Mock Email (development) ───────────────────────────────────────

const mockEmail = {
  async send({ to, subject, html }) {
    console.log('\n📧 ─── MOCK EMAIL ─────────────────────────');
    console.log(`   To:      ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Body:    ${html}`);
    console.log('───────────────────────────────────────────\n');
    return { success: true, provider: 'mock', to };
  },
};

// ─── Nodemailer ─────────────────────────────────────────────────────

const createNodemailerEmail = () => {
  let transporter = null;

  const getTransporter = async () => {
    if (!transporter) {
      const nodemailer = await import('nodemailer');
      transporter = nodemailer.default.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.port === 465,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.pass,
        },
      });
    }
    return transporter;
  };

  return {
    async send({ to, subject, html }) {
      const transport = await getTransporter();
      const result = await transport.sendMail({
        from: config.emailFrom,
        to,
        subject,
        html,
      });
      return { success: true, provider: 'nodemailer', messageId: result.messageId };
    },
  };
};

// ─── Export active provider ──────────────────────────────────────────

const emailService = config.emailProvider === 'nodemailer'
  ? createNodemailerEmail()
  : mockEmail;

export { emailService };
