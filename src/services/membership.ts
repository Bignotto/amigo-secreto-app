// Server-only helpers for group membership, shared by the API routes.
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import type { NextApiRequest } from "next";
import { adminDb } from "./firebaseAdmin";
import { ApiError } from "./apiHandler";

// Wrong passwords allowed per group, per client IP, in each window.
// Counting per uid would not help: anyone can create anonymous users freely.
const MAX_WRONG_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface Attempts {
  count: number;
  since: number;
}

function clientKey(req: NextApiRequest) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0].trim() ||
    req.socket.remoteAddress ||
    "unknown";
  // Store a hash, not the IP itself
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

function minutesLeft(attempts: Attempts, now: number) {
  return Math.max(1, Math.ceil((attempts.since + WINDOW_MS - now) / 60000));
}

// Throws unless `password` is the group's password, counting wrong attempts
// per client. Returns the database path of the attempts counter, which the
// caller clears (with its own update) once the action succeeds.
export async function checkGroupPassword(
  req: NextApiRequest,
  groupId: string,
  password: string
) {
  const attemptsPath = `joinAttempts/${groupId}/${clientKey(req)}`;
  const attemptsRef = adminDb.ref(attemptsPath);
  const [secret, attemptsSnapshot] = await Promise.all([
    adminDb.ref(`groupSecrets/${groupId}/password`).get(),
    attemptsRef.get(),
  ]);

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

  return attemptsPath;
}

// memberSecrets/{groupId}/{uid}/accessToken: secret of each participant's
// personal access link (/grupo/{id}/voltar#token). Server-only: the database
// rules deny it to every client.
export async function accessTokenFor(groupId: string, uid: string) {
  const ref = adminDb.ref(`memberSecrets/${groupId}/${uid}/accessToken`);
  const result = await ref.transaction((current: string | null) =>
    current ?? randomBytes(18).toString("base64url")
  );
  return result.snapshot.val() as string;
}

// The participant whose access link uses `token`, if any.
export async function memberByAccessToken(groupId: string, token: string) {
  const secrets: Record<string, { accessToken?: string }> =
    (await adminDb.ref(`memberSecrets/${groupId}`).get()).val() ?? {};
  const given = Buffer.from(token);
  for (const [uid, { accessToken }] of Object.entries(secrets)) {
    const expected = Buffer.from(accessToken ?? "");
    if (expected.length === given.length && timingSafeEqual(expected, given))
      return uid;
  }
  return null;
}

// Database updates that move one member of a group from uid `from` to uid
// `to`: membership and profile, "Meus grupos" entry, ownership and draw
// results in both directions. Returns null when `from` is not a member or
// `to` already is (one uid can't hold two memberships of the same group).
export async function moveMemberUpdates(groupId: string, from: string, to: string) {
  const [member, alreadyMember, userGroup, group, draws, secret] = await Promise.all([
    adminDb.ref(`members/${groupId}/${from}`).get(),
    adminDb.ref(`members/${groupId}/${to}`).get(),
    adminDb.ref(`userGroups/${from}/${groupId}`).get(),
    adminDb.ref(`groups/${groupId}`).get(),
    adminDb.ref(`draws/${groupId}`).get(),
    adminDb.ref(`memberSecrets/${groupId}/${from}`).get(),
  ]);
  if (!member.exists() || alreadyMember.exists()) return null;

  const updates: Record<string, unknown> = {
    [`members/${groupId}/${to}`]: member.val(),
    [`members/${groupId}/${from}`]: null,
    [`userGroups/${from}/${groupId}`]: null,
    // The personal access link keeps working after the move
    [`memberSecrets/${groupId}/${to}`]: secret.val(),
    [`memberSecrets/${groupId}/${from}`]: null,
  };
  updates[`userGroups/${to}/${groupId}`] = userGroup.exists()
    ? userGroup.val()
    : {
        name: group.val()?.name ?? "",
        role: group.val()?.ownerUid === from ? "owner" : "member",
        joinedAt: member.val().joinedAt ?? Date.now(),
      };
  if (group.val()?.ownerUid === from) updates[`groups/${groupId}/ownerUid`] = to;

  if (draws.exists()) {
    const swap = (uid: string) => (uid === from ? to : uid);
    updates[`draws/${groupId}`] = Object.fromEntries(
      Object.entries(draws.val() as Record<string, string>).map(
        ([giver, receiver]) => [swap(giver), swap(receiver)]
      )
    );
  }

  return updates;
}
