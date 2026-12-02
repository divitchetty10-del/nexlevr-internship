import { database } from '../../../../lib/db';
import { STATUSES } from '../../../../lib/validation.mjs';
import { isAdmin, sameOrigin, readBody, json } from '../../../../lib/security';
export async function PATCH(request, context) {
  if (!await isAdmin(request)) return json({ error: 'Please sign in.' }, 401);
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: 'Invalid application.' }, 400);
  let body; try { body = await readBody(request); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (!STATUSES.includes(body.status)) return json({ error: 'Invalid status.' }, 400);
  try { const sql = await database(); const rows = await sql`UPDATE applications SET status = ${body.status}, updated_at = now() WHERE id = ${id}::uuid RETURNING id, status`;
    return rows.length ? json(rows[0]) : json({ error: 'Application not found.' }, 404);
  } catch { return json({ error: 'Status could not be saved.' }, 503); }
}
