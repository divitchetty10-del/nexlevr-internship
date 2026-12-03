import { randomBytes } from "node:crypto";
import { getAuth } from "../../../lib/auth.mjs";
import { database } from "../../../lib/db.mjs";
import { requireUser, body, failure, json } from "../../../lib/server.mjs";
import { text, HttpError } from "../../../lib/validation.mjs";
export async function POST(request) {
  try {
    await requireUser(request, "admin");
    const input = await body(request);
    const name = text(input.name, "Name", 2, 80),
      email = text(input.email, "Email", 5, 254).toLowerCase(),
      domain = text(input.domain, "Domain", 2, 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new HttpError(400, "Enter a valid email.");
    if (
      (await database().query('SELECT id FROM "user" WHERE email=$1', [email]))
        .rowCount
    )
      throw new HttpError(409, "An account with this email already exists.");
    const password = randomBytes(18).toString("base64url");
    const result = await getAuth().api.signUpEmail({
      body: { name, email, password },
    });
    await database().query('UPDATE "user" SET domain=$2 WHERE id=$1', [
      result.user.id,
      domain,
    ]);
    return json(
      {
        email,
        password,
        message:
          "Account created. Share these credentials privately with the intern. The password is shown only now.",
      },
      201,
    );
  } catch (e) {
    return failure(e);
  }
}
