import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: "company-device-ctvkm",
  appId: "1:803681997814:web:8ff9724ba1c2d7fdecedd7",
  apiKey: "AIzaSyB611kAcG5q1rlPOSgw334Kr__abS_nnAQ",
  authDomain: "company-device-ctvkm.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-remix-655f75b8-1a87-448b-abef-0164aa5b140e",
  storageBucket: "company-device-ctvkm.firebasestorage.app",
  messagingSenderId: "803681997814",
  measurementId: "",
  oAuthClientId: "803681997814-a82k9am8646ld0pvjasb3ctssde0673r.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
