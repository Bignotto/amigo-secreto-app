import { createHash } from "crypto";
import type { NextApiRequest } from "next";
import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  text,
  withUser,
} from "../../../../services/apiHandler";

// Wrong passwords allowed per group, per client IP, in each window.
// Counting per uid would not help: anyone can create anonymous users freely.
const MAX_WRONG_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function clientKey(req: NextApiRequest) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "unknown";
  // Store a hash, not the IP itself
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

interface Attempts {
  count: number;
  since: number;
}

function minutesLeft(attempts: Attempts, now: number) {
  return Math.max(1, Math.ceil((attempts.since + WINDOW_MS - now) / 60000));
}

// POST /api/groups/{id}/join: adds the caller to the group if the password matches
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const name = text(req.body?.name, 40);
  const password = text(req.body?.password, 40);
  if (!name) throw new ApiError(400, "Diga como você se chama.");

  const attemptsRef = adminDb.ref(`joinAttempts/${id}/${clientKey(req)}`);
  const [group, secret, member, attemptsSnapshot] = await Promise.all([
    adminDb.ref(`groups/${id}`).get(),
    adminDb.ref(`groupSecrets/${id}/password`).get(),
    adminDb.ref(`members/${id}/${uid}`).get(),
    attemptsRef.get(),
  ]);

  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (member.exists()) {
    res.status(200).json({ id });
    return;
  }
  if (group.val().drawnAt)
    throw new ApiError(409, "Este grupo já foi sorteado.");

  const now = Date.now();
  const attempts: Attempts | null = attemptsSnapshot.val();
  const inWindow = attempts && now - attempts.since < WINDOW_MS;
  if (inWindow && attempts.count >= MAX_WRONG_ATTEMPTS)
    throw new ApiError(
      429,
      `Muitas tentativas com a senha errada. Tente de novo em ${minutesLeft(attempts, now)} minuto(s).`
    );

  if (secret.val() !== password) {
    await attemptsRef.transaction((current: Attempts | null) =>
      current && now - current.since < WINDOW_MS
        ? { ...current, count: current.count + 1 }
        : { count: 1, since: now }
    );
    throw new ApiError(403, "Senha incorreta.");
  }

  await adminDb.ref().update({
    [`members/${id}/${uid}`]: { name, joinedAt: now },
    [`userGroups/${uid}/${id}`]: {
      name: group.val().name,
      role: "member",
      joinedAt: now,
    },
    [`joinAttempts/${id}/${clientKey(req)}`]: null,
  });

  res.status(200).json({ id });
});
