import { auth } from "./firebase";

// Calls one of our API routes as the signed-in (possibly anonymous) user.
// Throws an Error with the server's message so pages can show it.
export async function callApi<T = unknown>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: object
): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Sessão ainda não iniciada, tente novamente.");

  const response = await fetch(path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Erro inesperado.");
  return data as T;
}
