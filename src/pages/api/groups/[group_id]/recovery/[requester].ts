import { adminDb } from "../../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  ownedGroup,
  withUser,
} from "../../../../../services/apiHandler";
import { moveMemberUpdates } from "../../../../../services/membership";

// POST /api/groups/{id}/recovery/{requester} { approve }
// Organizer answers a recovery request. Approving moves the participant
// (profile, draw results) to the requester's uid; rejecting marks it so the
// requester sees the answer.
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const requester = String(req.query.requester ?? "");
  const approve = req.body?.approve === true;

  await ownedGroup(id, uid, "responder pedidos de acesso");

  const requestRef = adminDb.ref(`recoveryRequests/${id}/${requester}`);
  const request = (await requestRef.get()).val();
  if (!request) throw new ApiError(404, "Pedido não encontrado.");

  if (!approve) {
    await requestRef.child("status").set("rejected");
    res.status(200).json({ ok: true });
    return;
  }

  const moved = await moveMemberUpdates(id, request.memberUid, requester);
  if (!moved) {
    await requestRef.remove();
    throw new ApiError(
      409,
      "Não foi possível aprovar: o participante saiu do grupo ou a pessoa já entrou de novo."
    );
  }

  // Other requests for the same participant are now pointless
  const requests: Record<string, { memberUid: string }> =
    (await adminDb.ref(`recoveryRequests/${id}`).get()).val() ?? {};
  for (const [other, { memberUid }] of Object.entries(requests))
    if (memberUid === request.memberUid) moved[`recoveryRequests/${id}/${other}`] = null;

  await adminDb.ref().update(moved);
  res.status(200).json({ ok: true });
});
