import { adminDb } from "../../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  text,
  withUser,
} from "../../../../../services/apiHandler";
import { checkGroupPassword } from "../../../../../services/membership";

// Pending requests kept per group, so nobody can flood the organizer.
const MAX_PENDING = 20;

// POST /api/groups/{id}/recovery { password }
//   Someone who lost access (new browser, cleared data) proves they know the
//   group password and gets the list of participants to say which one they are.
// POST /api/groups/{id}/recovery { password, memberUid }
//   Asks the organizer to move that participant to the caller's current uid.
//   Stored at recoveryRequests/{id}/{caller}, readable by the caller and the
//   organizer, who approves or rejects it in the group page.
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const password = text(req.body?.password, 40);
  const memberUid = text(req.body?.memberUid, 128);

  const [group, member] = await Promise.all([
    adminDb.ref(`groups/${id}`).get(),
    adminDb.ref(`members/${id}/${uid}`).get(),
  ]);
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (member.exists()) throw new ApiError(409, "Você já participa deste grupo.");

  const attemptsPath = await checkGroupPassword(req, id, password);
  const { ownerUid } = group.val();
  const members: Record<string, { name: string }> =
    (await adminDb.ref(`members/${id}`).get()).val() ?? {};

  if (!memberUid) {
    await adminDb.ref(attemptsPath).remove();
    res.status(200).json({
      ownerName: members[ownerUid]?.name ?? "",
      members: Object.entries(members)
        .filter(([memberId]) => memberId !== ownerUid)
        .map(([memberId, { name }]) => ({ uid: memberId, name }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    });
    return;
  }

  if (memberUid === ownerUid)
    throw new ApiError(400, "O acesso de quem organiza não pode ser recuperado por aqui.");
  if (!members[memberUid])
    throw new ApiError(404, "Participante não encontrado.");

  const requests: Record<string, { status: string }> =
    (await adminDb.ref(`recoveryRequests/${id}`).get()).val() ?? {};
  const pending = Object.entries(requests).filter(
    ([requester, request]) => requester !== uid && request.status === "pending"
  ).length;
  if (pending >= MAX_PENDING)
    throw new ApiError(429, "Há muitos pedidos aguardando. Peça para quem organiza responder antes.");

  await adminDb.ref().update({
    [`recoveryRequests/${id}/${uid}`]: {
      memberUid,
      memberName: members[memberUid].name,
      requestedAt: Date.now(),
      status: "pending",
    },
    [attemptsPath]: null,
  });

  res.status(200).json({ ok: true });
});
