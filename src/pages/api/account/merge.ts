import { adminAuth, adminDb } from "../../../services/firebaseAdmin";
import { ApiError, withUser } from "../../../services/apiHandler";
import { moveMemberUpdates } from "../../../services/membership";

// POST /api/account/merge { anonymousToken }
// Called right after signing into an existing Google account from a browser
// that had an anonymous account. Moves that anonymous user's groups (membership,
// profile, ownership and draw results in both directions) to the Google uid.
export default withUser("POST", async (req, res, to) => {
  const anonymous = await adminAuth
    .verifyIdToken(String(req.body?.anonymousToken ?? ""))
    .catch(() => Promise.reject(new ApiError(400, "Sessão anônima inválida.")));
  if (anonymous.firebase.sign_in_provider !== "anonymous")
    throw new ApiError(400, "Sessão anônima inválida.");

  const from = anonymous.uid;
  if (from === to) {
    res.status(200).json({ moved: 0 });
    return;
  }

  const groupIds = Object.keys(
    (await adminDb.ref(`userGroups/${from}`).get()).val() ?? {}
  );
  const updates: Record<string, unknown> = {};
  let skipped = 0;

  for (const groupId of groupIds) {
    const moved = await moveMemberUpdates(groupId, from, to);
    // The Google account is in this group too: keeping both memberships
    // under one uid is impossible, so leave this one as it is.
    if (!moved) {
      skipped++;
      continue;
    }
    Object.assign(updates, moved);
  }

  if (Object.keys(updates).length) await adminDb.ref().update(updates);
  if (!skipped) await adminAuth.deleteUser(from).catch(() => {});

  res.status(200).json({ moved: groupIds.length - skipped, skipped });
});
