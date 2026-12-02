import { randomBytes } from "crypto";
import { adminDb } from "../../../services/firebaseAdmin";
import { ApiError, text, withUser } from "../../../services/apiHandler";

async function freeGroupId() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = randomBytes(3).toString("hex").toUpperCase();
    const existing = await adminDb.ref(`groups/${id}`).get();
    if (!existing.exists()) return id;
  }
  throw new ApiError(500, "Não foi possível gerar o código do grupo.");
}

// POST /api/groups: creates a group with the caller as owner and first member
export default withUser("POST", async (req, res, uid) => {
  const name = text(req.body?.name, 60);
  const ownerName = text(req.body?.ownerName, 40);
  const password = text(req.body?.password, 40);
  if (!name) throw new ApiError(400, "Dê um nome para o grupo.");
  if (!ownerName) throw new ApiError(400, "Diga como você se chama.");
  if (!password) throw new ApiError(400, "Crie uma senha para o grupo.");

  const id = await freeGroupId();
  const now = Date.now();

  await adminDb.ref().update({
    [`groups/${id}`]: {
      name,
      ownerUid: uid,
      date: text(req.body?.date, 20),
      time: text(req.body?.time, 20),
      where: text(req.body?.where, 100),
      value: text(req.body?.value, 20),
      createdAt: now,
    },
    [`groupSecrets/${id}`]: { password },
    [`members/${id}/${uid}`]: { name: ownerName, joinedAt: now },
    [`userGroups/${uid}/${id}`]: { name, role: "owner", joinedAt: now },
  });

  res.status(201).json({ id });
});
