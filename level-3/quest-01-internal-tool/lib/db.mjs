import pg from "pg";
let pool;
export function database() {
  if (!pool)
    pool = new pg.Pool({
      connectionString:
        process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
      options: "-c search_path=nexlevr_hub",
      max: 3,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 15000,
    });
  return pool;
}
export async function transaction(fn) {
  const client = await database().connect();
  try {
    await client.query("BEGIN");
    const value = await fn(client);
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
