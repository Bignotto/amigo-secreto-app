import { adminAuth, adminDb } from "../../../services/firebaseAdmin";
import { ApiError, withUser } from "../../../services/apiHandler";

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

  const groups: Record<string, object> =
    (await adminDb.ref(`userGroups/${from}`).get()).val() ?? {};
  const updates: Record<string, unknown> = {};
  let skipped = 0;

  for (const [groupId, info] of Object.entries(groups)) {
    const [member, alreadyMember, group, draws] = await Promise.all([
      adminDb.ref(`members/${groupId}/${from}`).get(),
      adminDb.ref(`members/${groupId}/${to}`).get(),
      adminDb.ref(`groups/${groupId}`).get(),
      adminDb.ref(`draws/${groupId}`).get(),
    ]);

    // The Google account is in this group too: keeping both memberships
    // under one uid is impossible, so leave this one as it is.
    if (alreadyMember.exists() || !member.exists()) {
      skipped++;
      continue;
    }

    updates[`members/${groupId}/${to}`] = member.val();
    updates[`members/${groupId}/${from}`] = null;
    updates[`userGroups/${to}/${groupId}`] = info;
    updates[`userGroups/${from}/${groupId}`] = null;
    if (group.val()?.ownerUid === from)
      updates[`groups/${groupId}/ownerUid`] = to;

    if (draws.exists()) {
      const swap = (uid: string) => (uid === from ? to : uid);
      const moved = Object.fromEntries(
        Object.entries(draws.val() as Record<string, string>).map(
          ([giver, receiver]) => [swap(giver), swap(receiver)]
        )
      );
      updates[`draws/${groupId}`] = moved;
    }
  }

  if (Object.keys(updates).length) await adminDb.ref().update(updates);
  if (!skipped) await adminAuth.deleteUser(from).catch(() => {});

  res.status(200).json({ moved: Object.keys(groups).length - skipped, skipped });
});
