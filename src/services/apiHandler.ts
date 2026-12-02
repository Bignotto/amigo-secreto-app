// Server-only helpers shared by the API routes.
import type { NextApiRequest, NextApiResponse } from "next";
import { adminAuth, adminDb } from "./firebaseAdmin";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Handler = (
  req: NextApiRequest,
  res: NextApiResponse,
  uid: string
) => Promise<void>;

// Wraps a route: checks the method(s), verifies the Firebase ID token and turns
// ApiError into a JSON { error } response.
export function withUser(methods: string | string[], handler: Handler) {
  const allowed = Array.isArray(methods) ? methods : [methods];
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      if (!allowed.includes(req.method ?? ""))
        throw new ApiError(405, "Método inválido.");

      const token = req.headers.authorization?.replace(/^Bearer /, "");
      if (!token) throw new ApiError(401, "Sessão inválida.");
      const { uid } = await adminAuth
        .verifyIdToken(token)
        .catch(() => Promise.reject(new ApiError(401, "Sessão inválida.")));

      await handler(req, res, uid);
    } catch (e) {
      if (e instanceof ApiError) {
        res.status(e.status).json({ error: e.message });
        return;
      }
      console.error(e);
      res.status(500).json({ error: "Erro inesperado." });
    }
  };
}

// Trims a string field from the request body and enforces a max length.
export function text(value: unknown, max = 100) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new ApiError(400, "Dados inválidos.");
  const trimmed = value.trim();
  if (trimmed.length > max) throw new ApiError(400, "Texto muito longo.");
  return trimmed;
}

export function groupIdFrom(req: NextApiRequest) {
  return String(req.query.group_id ?? "").toUpperCase();
}

// Loads a group and checks that the caller owns it.
export async function ownedGroup(groupId: string, uid: string, action: string) {
  const group = await adminDb.ref(`groups/${groupId}`).get();
  if (!group.exists()) throw new ApiError(404, "Grupo não encontrado.");
  if (group.val().ownerUid !== uid)
    throw new ApiError(403, `Só quem criou o grupo pode ${action}.`);
  return group.val();
}
