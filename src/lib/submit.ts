import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore/lite';
import { db } from './firebase';
import type { SubmissionType, TributeComment } from './types';

export interface SubmissionInput {
  type: SubmissionType;
  name: string;
  relation?: string;
  email?: string;
  title?: string;
  body: string;
  /** לתגובה: 'eulogies/{id}' או 'letters/{id}' */
  target?: string;
  targetTitle?: string;
}

export const LIMITS = { name: 80, relation: 80, email: 200, title: 200, body: 10000 } as const;

/** שליחת הודעה מהציבור. נשמרת לאישור המנהלים ואינה מתפרסמת אוטומטית. */
export async function submitContribution(input: SubmissionInput): Promise<void> {
  const data: Record<string, unknown> = {
    type: input.type,
    name: input.name.trim(),
    body: input.body.trim(),
    consent: true,
    status: 'pending',
    createdAt: serverTimestamp(),
  };
  for (const k of ['relation', 'email', 'title'] as const) {
    const v = input[k]?.trim();
    if (v) data[k] = v;
  }
  if (input.type === 'comment') {
    data.target = input.target;
    if (input.targetTitle) data.targetTitle = input.targetTitle.slice(0, 300);
  }
  await addDoc(collection(db, 'submissions'), data);
}

/** תגובות שאושרו להספד/מכתב, מהישנה לחדשה */
export async function listComments(target: string): Promise<TributeComment[]> {
  const snap = await getDocs(
    query(collection(db, 'comments'), where('target', '==', target), where('status', '==', 'published')),
  );
  const ms = (v: unknown) => (v && typeof (v as { toMillis?: () => number }).toMillis === 'function' ? (v as { toMillis: () => number }).toMillis() : 0);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as TributeComment)
    .sort((a, b) => ms((a as unknown as { createdAt?: unknown }).createdAt) - ms((b as unknown as { createdAt?: unknown }).createdAt));
}
