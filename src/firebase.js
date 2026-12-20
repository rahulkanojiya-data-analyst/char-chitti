// ============================================================================
//  FIREBASE SETUP  –  PASTE YOUR OWN KEYS BELOW
// ----------------------------------------------------------------------------
//  1. Go to https://console.firebase.google.com  ->  Add project
//  2. Build -> Realtime Database -> Create database (start in LOCKED mode)
//  3. Build -> Authentication -> Sign-in method -> enable "Anonymous"
//  4. Project settings (gear icon) -> Your apps -> Web app (</>) -> copy the
//     config object and paste the values into `firebaseConfig` below.
//     IMPORTANT: `databaseURL` must be present (shown in Realtime Database tab).
//  5. Realtime Database -> Rules -> paste the contents of database.rules.json
//
//  (These web keys are not secrets – your security comes from the database rules.)
// ============================================================================
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// Two ways to provide your keys (the env var wins when set):
//   A) Edit the placeholder strings below, or
//   B) Set VITE_FIREBASE_* variables (.env.local locally, or GitHub repo Secrets
//      when deploying with the included GitHub Pages workflow – no code edit needed).
const env = import.meta.env;

const firebaseConfig = {
  apiKey: "AIzaSyD3uN5yEzW44Z2brG_f0RgUfnP5hHnLG-s",
  authDomain: "char-chitti.firebaseapp.com",
  databaseURL: "https://char-chitti-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "char-chitti",
  storageBucket: "char-chitti.firebasestorage.app",
  messagingSenderId: "248760919808",
  appId: "1:248760919808:web:6eb52ac41b3aa8af1935e5",
  measurementId: "G-MNNM93V66D"
};
// ============================================================================

export const isConfigured =
  !firebaseConfig.apiKey.startsWith('YOUR_') && !firebaseConfig.databaseURL.includes('YOUR_');

const app = isConfigured ? initializeApp(firebaseConfig) : null;
export const db = app ? getDatabase(app) : null;
export const auth = app ? getAuth(app) : null;

/** Resolves with the (anonymous) signed-in user. Same uid is kept across refreshes. */
export function ensureAuth() {
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(
      auth,
      async (user) => {
        unsub();
        if (user) return resolve(user);
        try {
          const cred = await signInAnonymously(auth);
          resolve(cred.user);
        } catch (e) {
          reject(e);
        }
      },
      reject
    );
  });
}
