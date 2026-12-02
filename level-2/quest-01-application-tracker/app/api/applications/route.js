import { database } from '../../../lib/db';
import { validateApplication, DOMAINS } from '../../../lib/validation.mjs';
import { isAdmin, sameOrigin, limited, readBody, json } from '../../../lib/security';
export const runtime = 'nodejs';
export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
  let data; try { data = validateApplication(await readBody(request)); } catch (error) { return json({ error: error.message }, 400); }
  try {
    if (await limited(request, 'apply', 10)) return json({ error: 'Too many attempts. Please try again in 15 minutes.' }, 429);
    const sql = await database();
    const rows = await sql`INSERT INTO applications (name, email, domain, portfolio, motivation) VALUES (${data.name}, ${data.email}, ${data.domain}, ${data.portfolio}, ${data.motivation}) ON CONFLICT (email, domain) DO NOTHING RETURNING id`;
    // The same response for existing addresses avoids disclosing who has applied.
    return json({ success: true, message: 'Your application has been received. If you already applied for this domain, your original application is on file.' }, 201);
  } catch { return json({ error: 'We could not save your application. Your details are still here—please retry shortly.' }, 503); }
}
export async function GET(request) {
  if (!await isAdmin(request)) return json({ error: 'Please sign in.' }, 401);
  const domain = new URL(request.url).searchParams.get('domain') || '';
  if (domain && !DOMAINS.includes(domain)) return json({ error: 'Invalid domain.' }, 400);
  try { const sql = await database(); const applications = domain ? await sql`SELECT * FROM applications WHERE domain = ${domain} ORDER BY created_at DESC LIMIT 500` : await sql`SELECT * FROM applications ORDER BY created_at DESC LIMIT 500`;
    const counts = await sql`SELECT domain, count(*)::int AS count FROM applications GROUP BY domain`;
    return json({ applications, counts });
  } catch { return json({ error: 'Applications could not be loaded. Please retry.' }, 503); }
}
