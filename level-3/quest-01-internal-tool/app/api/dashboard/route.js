import { database } from "../../../lib/db.mjs";
import { requireUser, failure, json } from "../../../lib/server.mjs";
import { progress } from "../../../lib/validation.mjs";
export async function GET(request) {
  try {
    const user = await requireUser(request);
    const db = database();
    const quests = (await db.query("SELECT * FROM quests ORDER BY position"))
      .rows;
    const admin = user.role === "admin";
    const submissions = (
      await db.query(
        `SELECT s.*, u.name AS intern_name, u.email AS intern_email, u.domain, q.title AS quest_title, q.level, q.xp FROM submissions s JOIN "user" u ON u.id=s.user_id JOIN quests q ON q.id=s.quest_id ${admin ? "" : "WHERE s.user_id=$1"} ORDER BY s.updated_at DESC`,
        admin ? [] : [user.id],
      )
    ).rows;
    const events = (
      await db.query(
        `SELECT e.*, u.name AS actor_name FROM events e JOIN "user" u ON u.id=e.actor_id ${admin ? "" : "WHERE e.user_id=$1"} ORDER BY e.created_at DESC LIMIT 50`,
        admin ? [] : [user.id],
      )
    ).rows;
    const users = admin
      ? (
          await db.query(
            'SELECT id,name,email,domain FROM "user" WHERE role=$1 ORDER BY name',
            ["intern"],
          )
        ).rows
      : [user];
    return json({
      user,
      quests,
      submissions,
      events,
      interns: users.map((u) => ({
        ...u,
        progress: progress(
          quests,
          submissions.filter((s) => s.user_id === u.id),
        ),
      })),
    });
  } catch (e) {
    return failure(e);
  }
}
