import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth, signInAnonymously, signInWithEmailAndPassword, signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import * as fs from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig} from '../config/firebase-config.js';

// Sin credenciales la app funciona en modo local (sin panel admin real).
export const FB = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'TU_API_KEY';
export let auth = null, db = null;
if (FB) { const app = initializeApp(firebaseConfig); auth = getAuth(app); db = fs.getFirestore(app); }
export {fs, signInWithEmailAndPassword, signOut};
export async function ensureAuth() { if (FB && !auth.currentUser) await signInAnonymously(auth); }
