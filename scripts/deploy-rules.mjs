// Publishes database.rules.json to the Realtime Database using the service
// account from .env.local. Saves the rules that were live before to
// database.rules.previous.json (git-ignored) so they can be restored.
//
//   npm run rules:deploy
import { readFileSync, writeFileSync } from "fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";

const serviceAccount = JSON.parse(
  Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, "base64").toString("utf8")
);
const app = initializeApp({
  credential: cert(serviceAccount),
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
});
const db = getDatabase(app);

writeFileSync("database.rules.previous.json", await db.getRules());
await db.setRules(readFileSync("database.rules.json", "utf8"));
console.log("Rules deployed. Previous rules saved to database.rules.previous.json");
process.exit(0);
