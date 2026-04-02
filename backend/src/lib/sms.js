import { config } from '../config/index.js';

/**
 * SMS Service Abstraction
 * 
 * Uses SMS_PROVIDER env var to switch between mock (console) and Twilio.
 * Mock logs messages to the console in development.
 * Swap to Twilio by setting SMS_PROVIDER=twilio and providing credentials.
 */

// ─── Mock SMS (development) ────────────────────────────────────────

const mockSms = {
  async send(to, message) {
    console.log('\n📱 ─── MOCK SMS ───────────────────────────');
    console.log(`   To:      ${to}`);
    console.log(`   Message: ${message}`);
    console.log('───────────────────────────────────────────\n');
    return { success: true, provider: 'mock', to, message };
  },
};

// ─── Twilio SMS ─────────────────────────────────────────────────────

const createTwilioSms = () => {
  let client = null;

  const getClient = async () => {
    if (!client) {
      const twilio = await import('twilio');
      client = twilio.default(config.twilio.accountSid, config.twilio.authToken);
    }
    return client;
  };

  return {
    async send(to, message) {
      const twilioClient = await getClient();
      const result = await twilioClient.messages.create({
        body: message,
        from: config.twilio.phoneNumber,
        to,
      });
      return { success: true, provider: 'twilio', sid: result.sid, to };
    },
  };
};

// ─── Export active provider ──────────────────────────────────────────

const smsService = config.smsProvider === 'twilio' ? createTwilioSms() : mockSms;

export { smsService };
