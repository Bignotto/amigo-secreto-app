import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  ownedGroup,
  text,
  withUser,
} from "../../../../services/apiHandler";

// PATCH  /api/groups/{id}: owner edits the group details or password
// DELETE /api/groups/{id}: owner deletes the group and everything in it
export default withUser(["PATCH", "DELETE"], async (req, res, uid) => {
  const id = groupIdFrom(req);
  const action = req.method === "PATCH" ? "editar o grupo" : "excluir o grupo";
  const group = await ownedGroup(id, uid, action);
  const memberUids = Object.keys(
    (await adminDb.ref(`members/${id}`).get()).val() ?? {}
  );

  if (req.method === "DELETE") {
    const updates: Record<string, null> = {
      [`groups/${id}`]: null,
      [`groupSecrets/${id}`]: null,
      [`members/${id}`]: null,
      [`draws/${id}`]: null,
      [`joinAttempts/${id}`]: null,
      [`recoveryRequests/${id}`]: null,
      [`memberSecrets/${id}`]: null,
    };
    for (const member of memberUids) updates[`userGroups/${member}/${id}`] = null;
    await adminDb.ref().update(updates);
    res.status(200).json({ ok: true });
    return;
  }

  const name = text(req.body?.name, 60);
  const password = text(req.body?.password, 40);
  if (!name) throw new ApiError(400, "Dê um nome para o grupo.");

  const updates: Record<string, unknown> = {
    [`groups/${id}/name`]: name,
    [`groups/${id}/date`]: text(req.body?.date, 20),
    [`groups/${id}/time`]: text(req.body?.time, 20),
    [`groups/${id}/where`]: text(req.body?.where, 100),
    [`groups/${id}/value`]: text(req.body?.value, 20),
  };
  // Empty password means "keep the current one"
  if (password) updates[`groupSecrets/${id}/password`] = password;
  // "Meus grupos" keeps a copy of the name for each member
  if (name !== group.name)
    for (const member of memberUids) updates[`userGroups/${member}/${id}/name`] = name;

  await adminDb.ref().update(updates);
  res.status(200).json({ ok: true });
});
