// שליחת התראה בדוא"ל כשמגיעה הודעה חדשה מהציבור (הספד, זיכרון או תגובה).
//
// פרטי הגישה לשרת הדואר נשמרים ב-Secret Manager, לא במאגר:
//   firebase functions:secrets:set SMTP_USER   ← כתובת ה-Gmail (גם השולח וגם הנמען)
//   firebase functions:secrets:set SMTP_PASS   ← סיסמת אפליקציה של Gmail

import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
import nodemailer from 'nodemailer';
import { buildNotification } from './format.js';

const SMTP_USER = defineSecret('SMTP_USER');
const SMTP_PASS = defineSecret('SMTP_PASS');

const SITE_URL = 'https://leon-lederman-chess.web.app';

export const notifyNewSubmission = onDocumentCreated(
  {
    document: 'submissions/{id}',
    region: 'europe-west1',
    secrets: [SMTP_USER, SMTP_PASS],
    maxInstances: 2,
    retry: false,
  },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const user = SMTP_USER.value();
    const msg = buildNotification(data, SITE_URL);

    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass: SMTP_PASS.value() },
    });

    try {
      await transport.sendMail({
        from: { name: 'אתר לאון לדרמן', address: user },
        to: user,
        replyTo: msg.replyTo,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      });
      logger.info('notification sent', { id: event.params.id, type: data.type });
    } catch (err) {
      // לא מפילים את הפונקציה: ההודעה כבר שמורה ותופיע בממשק הניהול גם בלי מייל.
      logger.error('notification failed', { id: event.params.id, error: String(err) });
    }
  },
);
