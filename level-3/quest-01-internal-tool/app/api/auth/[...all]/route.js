import { getAuth } from "../../../../lib/auth.mjs";
// Provisioning is admin-only through /api/interns; no public registration route.
const allowed = new Set(["sign-in/email", "sign-out", "get-session", "ok"]);
async function handle(request, context) {
  const { all } = await context.params;
  if (!allowed.has(all.join("/")))
    return Response.json(
      { error: "This endpoint is not available. Contact your administrator." },
      { status: 403 },
    );
  return getAuth().handler(request);
}
export const GET = handle;
export const POST = handle;
