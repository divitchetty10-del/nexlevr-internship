import { randomBytes } from "node:crypto";
import { writeFile, existsSync } from "node:fs";
import { promisify } from "node:util";
import { database } from "../lib/db.mjs";
import { getAuth } from "../lib/auth.mjs";
import { getMigrations } from "better-auth/db/migration";
import { quests } from "../data/quests.mjs";
if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET)
  throw Error("Configure DATABASE_URL and BETTER_AUTH_SECRET first.");
const db = database();
if (!process.env.HUB_ACCESS_FILE || existsSync(process.env.HUB_ACCESS_FILE))
  throw Error(
    "Set HUB_ACCESS_FILE to a new private file outside the repository before setup.",
  );
await db.query("CREATE SCHEMA IF NOT EXISTS nexlevr_hub");
const auth = getAuth();
await (await getMigrations(auth.options)).runMigrations();
await db.query(`
CREATE TABLE IF NOT EXISTS quests(id text PRIMARY KEY, level integer NOT NULL, title text NOT NULL, description text NOT NULL, xp integer NOT NULL CHECK(xp>0), position integer NOT NULL);
CREATE TABLE IF NOT EXISTS submissions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL REFERENCES "user"(id), quest_id text NOT NULL REFERENCES quests(id), work_url text NOT NULL, repo_url text NOT NULL DEFAULT '', notes text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','changes_requested')), feedback text NOT NULL DEFAULT '', version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,quest_id));
CREATE TABLE IF NOT EXISTS reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_id uuid NOT NULL REFERENCES submissions(id), reviewer_id text NOT NULL REFERENCES "user"(id), version integer NOT NULL, decision text NOT NULL CHECK(decision IN ('approved','changes_requested')), feedback text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(submission_id,version));
CREATE TABLE IF NOT EXISTS events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL REFERENCES "user"(id), actor_id text NOT NULL REFERENCES "user"(id), submission_id uuid NOT NULL REFERENCES submissions(id), kind text NOT NULL, detail jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS events_user_date ON events(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS submissions_status ON submissions(status);
`);
for (const q of quests)
  await db.query(
    "INSERT INTO quests(id,level,title,description,xp,position) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET title=$3,description=$4,xp=$5,position=$6",
    [q.id, q.level, q.title, q.description, q.xp, q.position],
  );
const accounts = [];
for (const user of [
  {
    name: "Divit · Administrator",
    email: "admin@nexlevr-demo.example",
    role: "admin",
  },
  {
    name: "Alex · Demo Intern",
    email: "alex@nexlevr-demo.example",
    role: "intern",
  },
  {
    name: "Sam · Demo Intern",
    email: "sam@nexlevr-demo.example",
    role: "intern",
  },
]) {
  if (
    (await db.query('SELECT id FROM "user" WHERE email=$1', [user.email]))
      .rowCount
  )
    continue;
  const password = randomBytes(18).toString("base64url");
  const result = await auth.api.signUpEmail({
    body: { name: user.name, email: user.email, password },
  });
  await db.query('UPDATE "user" SET role=$2 WHERE id=$1', [
    result.user.id,
    user.role,
  ]);
  accounts.push({ ...user, password });
}
if (accounts.length) {
  const path = process.env.HUB_ACCESS_FILE;
  if (!path || existsSync(path))
    throw Error(
      "Set HUB_ACCESS_FILE to a new private file outside the repository before setup.",
    );
  await promisify(writeFile)(
    path,
    JSON.stringify({ url: process.env.BETTER_AUTH_URL, accounts }, null, 2),
  );
}
console.log(
  "Schema, seven quests, and private demo accounts are ready. Credentials were not printed.",
);
await db.end();
