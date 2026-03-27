import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

const hasSmtpConfig = Boolean(env.MAIL_HOST && env.MAIL_USER && env.MAIL_PASS);

if (hasSmtpConfig) {
  transporter = nodemailer.createTransport({
    host: env.MAIL_HOST,
    port: env.MAIL_PORT,
    secure: env.MAIL_PORT === 465,
    auth: {
      user: env.MAIL_USER,
      pass: env.MAIL_PASS,
    },
  });
}

export const sendNotificationEmail = async ({ to, subject, text }) => {
  if (!to) return;

  if (!transporter) {
    console.log(`[Email Fallback] To: ${to} | Subject: ${subject} | Body: ${text}`);
    return;
  }

  await transporter.sendMail({
    from: env.MAIL_FROM,
    to,
    subject,
    text,
  });
};
