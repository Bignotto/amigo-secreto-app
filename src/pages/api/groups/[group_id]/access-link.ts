import { adminDb } from "../../../../services/firebaseAdmin";
import {
  ApiError,
  groupIdFrom,
  withUser,
} from "../../../../services/apiHandler";
import { accessTokenFor } from "../../../../services/membership";

// POST /api/groups/{id}/access-link: the caller's personal access link secret
// for this group, created on first use. Opening /grupo/{id}/voltar#{token} in
// any browser brings this participant back.
export default withUser("POST", async (req, res, uid) => {
  const id = groupIdFrom(req);
  const member = await adminDb.ref(`members/${id}/${uid}`).get();
  if (!member.exists()) throw new ApiError(403, "Você não participa deste grupo.");

  res.status(200).json({ token: await accessTokenFor(id, uid) });
});
