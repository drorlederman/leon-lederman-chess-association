import { execSync } from 'node:child_process';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

export const PROJECT = 'demo-leon-lederman';
export const BUCKET = `${PROJECT}.appspot.com`;

const ENV = {
  ...process.env,
  FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080',
  FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:9199',
  FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099',
  GCLOUD_PROJECT: PROJECT,
};

export function run(cmd: string) {
  return execSync(cmd, { env: ENV, encoding: 'utf8' });
}

export async function resetEmulators() {
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
  run('node scripts/seed-demo.mjs');
}

export function adminDb() {
  Object.assign(process.env, ENV);
  if (!getApps().length) initializeApp({ projectId: PROJECT });
  return getFirestore();
}

export async function fileExists(path: string): Promise<boolean> {
  adminDb();
  const [exists] = await getStorage().bucket(BUCKET).file(path).exists();
  return exists;
}

export function fileUrl(path: string) {
  return `http://127.0.0.1:9199/v0/b/${BUCKET}/o/${encodeURIComponent(path)}?alt=media`;
}
