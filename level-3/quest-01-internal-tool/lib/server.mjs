import { getAuth } from "./auth.mjs";
import { HttpError } from "./validation.mjs";
export async function requireUser(request, role) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) throw new HttpError(401, "Please sign in to continue.");
  if (role && session.user.role !== role)
    throw new HttpError(403, "You do not have access to this action.");
  return session.user;
}
export async function body(request) {
  if (
    request.headers.get("origin") !==
    new URL(process.env.BETTER_AUTH_URL || request.url).origin
  )
    throw new HttpError(403, "Request origin is not allowed.");
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new HttpError(415, "Send JSON.");
  const raw = await request.text();
  if (raw.length > 14000) throw new HttpError(413, "Request is too large.");
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "Invalid JSON.");
  }
}
export function failure(error) {
  if (error instanceof HttpError)
    return Response.json({ error: error.message }, { status: error.status });
  console.error("Hub request failed", error.code || error.name);
  return Response.json(
    { error: "Something went wrong. Please retry." },
    { status: 500 },
  );
}
export function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
