import { neon } from '@neondatabase/serverless';
let ready;
export async function database() {
  if (!process.env.DATABASE_URL) throw new Error('Database is not configured');
  const sql = neon(process.env.DATABASE_URL);
  if (!ready) ready = (async () => {
    await sql`CREATE TABLE IF NOT EXISTS applications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name varchar(100) NOT NULL,
      email varchar(254) NOT NULL, domain varchar(80) NOT NULL, portfolio varchar(500) NOT NULL DEFAULT '',
      motivation text NOT NULL, status varchar(30) NOT NULL DEFAULT 'New',
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE(email, domain))`;
    await sql`CREATE TABLE IF NOT EXISTS request_limits (key text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL)`;
  })().catch(error => { ready = undefined; throw error; });
  await ready;
  return sql;
}
