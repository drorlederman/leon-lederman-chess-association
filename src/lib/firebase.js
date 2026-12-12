import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore/lite';
const env = import.meta.env;
export const useEmulators = env.VITE_USE_EMULATORS === 'true' || !env.VITE_FIREBASE_API_KEY;
const projectId = env.VITE_FIREBASE_PROJECT_ID || 'demo-leon-lederman';
const config = {
    apiKey: env.VITE_FIREBASE_API_KEY || 'demo-api-key',
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || undefined,
    appId: env.VITE_FIREBASE_APP_ID || undefined,
};
export const app = initializeApp(config);
export const db = getFirestore(app);
export const bucket = config.storageBucket;
export const emulatorHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '127.0.0.1';
if (useEmulators) {
    connectFirestoreEmulator(db, emulatorHost, 8080);
}
/**
 * כתובת ציבורית לקובץ, ללא download token.
 * הבקשה נבדקת מול storage.rules כמשתמש אנונימי, ולכן קובץ של טיוטה
 * או של תוכן שפרסומו בוטל לא ייטען.
 */
export function publicFileUrl(path) {
    const base = useEmulators
        ? `http://${emulatorHost}:9199/v0/b/${bucket}/o/`
        : `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/`;
    return `${base}${encodeURIComponent(path)}?alt=media`;
}
