#!/usr/bin/env node
/**
 * ייבוא הפתיחות מ-content/openings.json ל-Firestore (עדכון לפי מזהה).
 * כל רצף מסעים נבדק לחוקיות, ומספר ההסברים חייב להתאים למספר המסעים.
 *
 *   מול האמולטור:  FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node scripts/import-openings.mjs
 *   מול הפרויקט:   GOOGLE_CLOUD_QUOTA_PROJECT=<id> node scripts/import-openings.mjs --project <id> [--draft]
 */
import { readFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { Chess } from 'chess.js';

const args = process.argv.slice(2);
const pIdx = args.indexOf('--project');
const emulator = !!process.env.FIRESTORE_EMULATOR_HOST;
const projectId = pIdx >= 0 ? args[pIdx + 1] : process.env.GCLOUD_PROJECT || 'demo-leon-lederman';
const status = args.includes('--draft') ? 'draft' : 'published';

if (!emulator && pIdx < 0) {
  console.error('מול פרויקט אמיתי יש לציין --project <projectId>.');
  process.exit(1);
}

const list = JSON.parse(readFileSync(new URL('../content/openings.json', import.meta.url), 'utf8'));
for (const o of list) {
  const c = new Chess();
  c.loadPgn(o.moves); // זורק שגיאה על מסע לא חוקי
  const n = c.history().length;
  if (n !== o.moveNotes.length) throw new Error(`${o.id}: ${n} מסעים אך ${o.moveNotes.length} הסברים`);
}

initializeApp(emulator ? { projectId } : { credential: applicationDefault(), projectId });
const db = getFirestore();
const batch = db.batch();
for (const { id, ...o } of list) {
  const ref = db.collection('openings').doc(id);
  const exists = (await ref.get()).exists;
  batch.set(
    ref,
    {
      ...o,
      status,
      files: [],
      updatedAt: FieldValue.serverTimestamp(),
      ...(exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );
}
await batch.commit();
console.log(`יובאו ${list.length} פתיחות (${status}) לפרויקט ${projectId}${emulator ? ' [אמולטור]' : ''}.`);
