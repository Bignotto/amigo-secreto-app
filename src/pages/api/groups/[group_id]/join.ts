import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  text,
  withUser,
} from "../../../../services/apiHandler";

// POST /api/groups/{id}/join: adds the caller to the group if the password matches
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const name = text(req.body?.name, 40);
  const password = text(req.body?.password, 40);
  if (!name) throw new ApiError(400, "Diga como você se chama.");

  const [group, secret, member] = await Promise.all([
    adminDb.ref(`groups/${id}`).get(),
    adminDb.ref(`groupSecrets/${id}/password`).get(),
    adminDb.ref(`members/${id}/${uid}`).get(),
  ]);

  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (member.exists()) {
    res.status(200).json({ id });
    return;
  }
  if (group.val().drawnAt)
    throw new ApiError(409, "Este grupo já foi sorteado.");
  if (secret.val() !== password)
    throw new ApiError(403, "Senha incorreta.");

  const now = Date.now();
  await adminDb.ref().update({
    [`members/${id}/${uid}`]: { name, joinedAt: now },
    [`userGroups/${uid}/${id}`]: {
      name: group.val().name,
      role: "member",
      joinedAt: now,
    },
  });

  res.status(200).json({ id });
});
