import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  text,
  withUser,
} from "../../../../services/apiHandler";
import { checkGroupPassword } from "../../../../services/membership";

// POST /api/groups/{id}/join: adds the caller to the group if the password matches
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const name = text(req.body?.name, 40);
  const password = text(req.body?.password, 40);
  if (!name) throw new ApiError(400, "Diga como você se chama.");

  const [group, member] = await Promise.all([
    adminDb.ref(`groups/${id}`).get(),
    adminDb.ref(`members/${id}/${uid}`).get(),
  ]);

  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (member.exists()) {
    res.status(200).json({ id });
    return;
  }
  if (group.val().drawnAt)
    throw new ApiError(409, "Este grupo já foi sorteado.");

  const attemptsPath = await checkGroupPassword(req, id, password);
  const now = Date.now();

  await adminDb.ref().update({
    [`members/${id}/${uid}`]: { name, joinedAt: now },
    [`userGroups/${uid}/${id}`]: {
      name: group.val().name,
      role: "member",
      joinedAt: now,
    },
    [`recoveryRequests/${id}/${uid}`]: null,
    [attemptsPath]: null,
  });

  res.status(200).json({ id });
});
