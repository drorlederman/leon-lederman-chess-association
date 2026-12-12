#!/usr/bin/env node
/**
 * ייבוא משחקיו של לאון לדרמן (FIDE 2800403) שנאספו משידורי Lichess (רישיון CC0)
 * מ-content/games-lichess.json ל-Firestore. מזהים קבועים (תאריך-יריב) — הרצה חוזרת מעדכנת ואינה משכפלת.
 *
 *   GOOGLE_CLOUD_QUOTA_PROJECT=leon-lederman-chess node scripts/import-games-lichess.mjs content/games-lichess.json [--dry]
 */
import { readFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { Chess } from 'chess.js';
const dry = process.argv.includes('--dry');
const projectId = 'leon-lederman-chess';
const EVENT_HE = [
  [/World Senior Chess Championships 2026/, 'אליפות העולם לסניורים 2026 (65 ומעלה)'],
  [/European Senior Team Championships 2026/, 'אליפות אירופה לקבוצות סניורים 2026 (65 ומעלה)'],
  [/European Senior Chess Championship 2026/, 'אליפות אירופה לסניורים 2026 (65 ומעלה)'],
  [/^World Senior Team Chess Championship \|/, 'אליפות העולם לקבוצות סניורים 2025 (65 ומעלה)'],
  [/World Senior Championship 2024/, 'אליפות העולם לסניורים 2024 (65 ומעלה)'],
  [/World Senior Team Chess Championships 2024/, 'אליפות העולם לקבוצות סניורים 2024 (65 ומעלה)'],
  [/European Senior Team Chess Championship 2024/, 'אליפות אירופה לקבוצות סניורים 2024 (65 ומעלה)'],
];
const FEATURED = ['Mazi', 'Westerinen', 'Kowalczuk', 'Malmdin|2024', 'Baimurzin', 'Schulz'];
const isLeon = (n) => /lederman/i.test(n);
const surname = (n) => (isLeon(n) ? 'לדרמן' : n.split(',')[0].trim());
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const list = JSON.parse(readFileSync(process.argv[2])).filter((g) => g.plies > 2);
const docs = list.map(({ h, pgn, broadcast }) => {
  new Chess().loadPgn(pgn);
  const ev = EVENT_HE.find(([re]) => re.test(h.Event));
  if (!ev) throw new Error('no event map: ' + h.Event);
  const date = h.Date.replace(/\./g, '-');
  const leonBlack = isLeon(h.Black);
  const opp = leonBlack ? h.White : h.Black;
  const oppTitle = leonBlack ? h.WhiteTitle : h.BlackTitle;
  const leonElo = leonBlack ? h.BlackElo : h.WhiteElo;
  const oppElo = leonBlack ? h.WhiteElo : h.BlackElo;
  const round = h.Round.split('.')[0];
  const key = `${surname(opp)}|${date.slice(0, 4)}`;
  const oppName = opp.includes(',') ? `${opp.split(',').slice(1).join(',').trim()} ${opp.split(',')[0].trim()}` : opp;
  const oppClean = oppName.split(" ").filter((t) => !t.includes(".")).join(" ");
  const intro = `דירוג לאון בזמן המשחק: ${leonElo}.\nהיריב: ${oppTitle ? oppTitle + ' ' : ''}${oppClean}, דירוג ${oppElo}.`;
  return {
    id: `${date}-${slug(surname(opp))}`,
    data: {
      title: `${surname(h.White)} – ${surname(h.Black)}, ${ev[1]}`,
      pgn,
      white: h.White,
      black: h.Black,
      result: h.Result,
      event: ev[1],
      date,
      round,
      ...(h.ECO ? { eco: h.ECO } : {}),
      ...(h.Opening ? { opening: h.Opening } : {}),
      intro,
      orientation: leonBlack ? 'black' : 'white',
      featured: FEATURED.some((f) => (f.includes('|') ? key === f : surname(opp) === f)),
      ...(h.Site && !/^https?:/.test(h.Site) ? { site: h.Site } : {}),
      source: `שידור התחרות ב-Lichess (רישיון CC0): ${broadcast || h.Site}`,
      status: 'published',
      files: [],
    },
  };
});
const ids = new Set(docs.map((d) => d.id));
if (ids.size !== docs.length) throw new Error('duplicate ids');
console.log(docs.length, 'games;', docs.filter((d) => d.data.featured).map((d) => d.data.title).join(' / '));
console.log(docs[0].id, JSON.stringify({ ...docs[0].data, pgn: '…' }, null, 1));
if (dry) process.exit(0);

initializeApp({ credential: applicationDefault(), projectId });
const db = getFirestore();
const batch = db.batch();
for (const { id, data } of docs) {
  const ref = db.collection('games').doc(id);
  const exists = (await ref.get()).exists;
  batch.set(ref, { ...data, updatedAt: FieldValue.serverTimestamp(), ...(exists ? {} : { createdAt: FieldValue.serverTimestamp(), publishDate: FieldValue.serverTimestamp() }) }, { merge: true });
}
await batch.commit();
console.log('imported', docs.length);
