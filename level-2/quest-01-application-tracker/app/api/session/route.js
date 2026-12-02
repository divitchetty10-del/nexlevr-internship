import { NextResponse } from 'next/server';
import { cookieName, passwordMatches, makeSession, isAdmin, sameOrigin, limited, readBody, json } from '../../../lib/security';
export async function GET(request) { return json({ authenticated: await isAdmin(request) }); }
export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
  let body; try { body = await readBody(request); } catch { return json({ error: 'Invalid request.' }, 400); }
  try {
    if (await limited(request, 'login', 8)) return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
    if (!passwordMatches(body.password)) return json({ error: 'Incorrect password.' }, 401);
    const response = NextResponse.json({ authenticated: true }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set(cookieName, await makeSession(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 28800 }); return response;
  } catch { return json({ error: 'Sign-in is temporarily unavailable. Please retry.' }, 503); }
}
export async function DELETE(request) {
  if (!sameOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
  const response = NextResponse.json({ authenticated: false }); response.cookies.set(cookieName, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 }); return response;
}
