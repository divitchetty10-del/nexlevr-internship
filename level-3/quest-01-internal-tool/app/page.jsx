import { cookies } from "next/headers";
import Hub from "./hub";

export default async function Page() {
  const jar = await cookies();
  // This is only a rendering hint, never authentication. Every API still
  // validates the signed session and role before returning private data.
  const hasSessionCookie = jar.has("better-auth.session_token") ||
    jar.has("__Secure-better-auth.session_token");
  return <Hub hasSessionCookie={hasSessionCookie} />;
}
