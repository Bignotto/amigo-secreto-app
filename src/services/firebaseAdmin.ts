// Server-only: used by API routes. Never import from pages or components.
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";

function serviceAccount() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (!encoded) throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 is not set");
  return JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
}

const app =
  getApps()[0] ??
  initializeApp({
    credential: cert(serviceAccount()),
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  });

export const adminAuth = getAuth(app);
export const adminDb = getDatabase(app);
