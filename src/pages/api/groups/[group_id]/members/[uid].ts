import { adminDb } from "../../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  withUser,
} from "../../../../../services/apiHandler";

// DELETE /api/groups/{id}/members/{uid}: owner removes a member before the draw
export default withUser("DELETE", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const target = String(req.query.uid ?? "");

  const group = await adminDb.ref(`groups/${id}`).get();
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  const { ownerUid, drawnAt } = group.val();
  if (ownerUid !== uid)
    throw new ApiError(403, "Só quem criou o grupo pode remover participantes.");
  if (drawnAt) throw new ApiError(409, "O grupo já foi sorteado.");
  if (target === ownerUid)
    throw new ApiError(400, "O dono do grupo não pode ser removido.");

  await adminDb.ref().update({
    [`members/${id}/${target}`]: null,
    [`userGroups/${target}/${id}`]: null,
  });

  res.status(200).json({ ok: true });
});
