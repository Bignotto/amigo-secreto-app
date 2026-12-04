import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  text,
  withUser,
} from "../../../../services/apiHandler";
import {
  memberByAccessToken,
  moveMemberUpdates,
} from "../../../../services/membership";

const INVALID_LINK =
  "Este link de acesso não vale mais. Peça ajuda para quem organizou o grupo.";

// POST /api/groups/{id}/restore { token }: someone opened their personal
// access link. Moves that participant (organizer included) to the caller's uid.
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const token = text(req.body?.token, 100);
  if (!token) throw new ApiError(400, INVALID_LINK);

  const group = await adminDb.ref(`groups/${id}`).get();
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");

  const from = await memberByAccessToken(id, token);
  if (!from) throw new ApiError(404, INVALID_LINK);
  if (from === uid) {
    res.status(200).json({ ok: true });
    return;
  }

  // Joined again with this browser before using the link: drop that
  // duplicate first, which only makes sense while there is no draw yet.
  const duplicate = await adminDb.ref(`members/${id}/${uid}`).get();
  if (duplicate.exists()) {
    const { ownerUid, drawnAt } = group.val();
    if (drawnAt || ownerUid === uid)
      throw new ApiError(
        409,
        "Este navegador já participa do grupo com outro nome. Peça ajuda para quem organizou o grupo."
      );
    await adminDb.ref().update({
      [`members/${id}/${uid}`]: null,
      [`userGroups/${uid}/${id}`]: null,
      [`memberSecrets/${id}/${uid}`]: null,
    });
  }

  const moved = await moveMemberUpdates(id, from, uid);
  if (!moved) throw new ApiError(404, INVALID_LINK);
  moved[`recoveryRequests/${id}/${uid}`] = null;

  await adminDb.ref().update(moved);
  res.status(200).json({ ok: true });
});
