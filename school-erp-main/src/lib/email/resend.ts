// CREATE THIS FILE: src/lib/email/resend.ts

import { Resend } from 'resend';

// This check ensures that your app will fail to build if the API key is missing,
// which is a good safety measure.
if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY environment variable is not set.');
}

export const resend = new Resend(process.env.RESEND_API_KEY);