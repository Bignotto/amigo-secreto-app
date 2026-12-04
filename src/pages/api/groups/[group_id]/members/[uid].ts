import { adminDb } from "../../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  ownedGroup,
  withUser,
} from "../../../../../services/apiHandler";

// DELETE /api/groups/{id}/members/{uid}: owner removes a member before the draw
export default withUser("DELETE", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const target = String(req.query.uid ?? "");

  const { ownerUid, drawnAt } = await ownedGroup(id, uid, "remover participantes");
  if (drawnAt) throw new ApiError(409, "O grupo já foi sorteado.");
  if (target === ownerUid)
    throw new ApiError(400, "O dono do grupo não pode ser removido.");

  await adminDb.ref().update({
    [`members/${id}/${target}`]: null,
    [`userGroups/${target}/${id}`]: null,
    [`memberSecrets/${id}/${target}`]: null,
  });

  res.status(200).json({ ok: true });
});
