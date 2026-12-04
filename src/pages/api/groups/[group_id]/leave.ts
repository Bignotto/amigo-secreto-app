import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  withUser,
} from "../../../../services/apiHandler";

// POST /api/groups/{id}/leave: a member leaves the group before the draw
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);

  const group = await adminDb.ref(`groups/${id}`).get();
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  const { ownerUid, drawnAt } = group.val();
  if (ownerUid === uid)
    throw new ApiError(400, "Quem organiza não pode sair. Você pode excluir o grupo.");
  if (drawnAt)
    throw new ApiError(409, "O sorteio já foi feito. Sair agora deixaria alguém sem amigo secreto.");

  await adminDb.ref().update({
    [`members/${id}/${uid}`]: null,
    [`userGroups/${uid}/${id}`]: null,
    [`memberSecrets/${id}/${uid}`]: null,
  });

  res.status(200).json({ ok: true });
});
