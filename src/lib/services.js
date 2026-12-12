// Auth ו-Storage נטענים רק בממשק הניהול, כדי שהאתר הציבורי יישאר קל.
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
import { app, emulatorHost, useEmulators } from './firebase';
export const auth = getAuth(app);
export const storage = getStorage(app);
if (useEmulators) {
    connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
    connectStorageEmulator(storage, emulatorHost, 9199);
}
