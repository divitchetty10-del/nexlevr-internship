import { createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { database } from './db';
export const cookieName = 'nexlevr_admin';
const secret = () => { if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error('Session secret is not configured'); return new TextEncoder().encode(process.env.SESSION_SECRET); };
export function passwordMatches(password) {
  if (typeof password !== 'string' || password.length > 256) return false;
  const [salt, expected] = (process.env.ADMIN_PASSWORD_HASH || '').split(':');
  if (!salt || !expected) throw new Error('Admin login is not configured');
  const actual = scryptSync(password, salt, 64); const hash = Buffer.from(expected, 'hex');
  return hash.length === actual.length && timingSafeEqual(hash, actual);
}
export async function makeSession() { return new SignJWT({ role: 'admin' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setIssuer('nexlevr-tracker').setAudience('admin').setExpirationTime('8h').sign(secret()); }
export async function isAdmin(request) {
  try { const token = request.cookies.get(cookieName)?.value; if (!token) return false;
    const { payload } = await jwtVerify(token, secret(), { algorithms: ['HS256'], issuer: 'nexlevr-tracker', audience: 'admin' }); return payload.role === 'admin';
  } catch { return false; }
}
export function sameOrigin(request) { return request.headers.get('origin') === new URL(request.url).origin; }
export async function limited(request, action, maximum) {
  const ip = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || 'local';
  const key = action + ':' + createHash('sha256').update(ip.split(',')[0].trim()).digest('hex');
  const sql = await database();
  const rows = await sql`INSERT INTO request_limits (key, count, expires_at) VALUES (${key}, 1, now() + interval '15 minutes')
    ON CONFLICT (key) DO UPDATE SET count = CASE WHEN request_limits.expires_at < now() THEN 1 ELSE request_limits.count + 1 END,
    expires_at = CASE WHEN request_limits.expires_at < now() THEN now() + interval '15 minutes' ELSE request_limits.expires_at END RETURNING count`;
  return rows[0].count > maximum;
}
export async function readBody(request) {
  const raw = await request.text(); if (raw.length > 10000) throw new Error('Request is too large.');
  try { return JSON.parse(raw); } catch { throw new Error('Send a valid application.'); }
}
export function json(data, status = 200) { return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } }); }
