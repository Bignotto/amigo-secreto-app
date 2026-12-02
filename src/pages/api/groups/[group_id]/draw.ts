import { randomInt } from "crypto";
import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  withUser,
} from "../../../../services/apiHandler";

// Shuffles until nobody draws themselves (a derangement).
function derangement(ids: string[]) {
  for (;;) {
    const result = [...ids];
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    if (result.every((id, i) => id !== ids[i])) return result;
  }
}

// POST /api/groups/{id}/draw: owner only. Each member's result is stored at
// draws/{id}/{uid}, which the rules let only that member read.
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const groupRef = adminDb.ref(`groups/${id}`);

  const group = await groupRef.get();
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (group.val().ownerUid !== uid)
    throw new ApiError(403, "Só quem criou o grupo pode sortear.");

  const members = Object.keys((await adminDb.ref(`members/${id}`).get()).val() ?? {});
  if (members.length < 3)
    throw new ApiError(400, "Você precisa de pelo menos três amigos para sortear o grupo.");

  // Claim the draw atomically so two clicks can't draw twice.
  const claim = await groupRef
    .child("drawnAt")
    .transaction((current) => (current ? undefined : Date.now()));
  if (!claim.committed) throw new ApiError(409, "Este grupo já foi sorteado.");

  const receivers = derangement(members);
  const draws = Object.fromEntries(members.map((giver, i) => [giver, receivers[i]]));

  try {
    await adminDb.ref(`draws/${id}`).set(draws);
  } catch (e) {
    await groupRef.child("drawnAt").remove();
    throw e;
  }

  res.status(200).json({ ok: true });
});
