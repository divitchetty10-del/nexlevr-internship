import { transaction } from "../../../lib/db.mjs";
import { requireUser, body, failure, json } from "../../../lib/server.mjs";
import { submission, HttpError } from "../../../lib/validation.mjs";
export async function POST(request) {
  try {
    const user = await requireUser(request, "intern");
    const input = submission(await body(request));
    const result = await transaction(async (db) => {
      // Serialize submissions for this user, including the first insert for a quest.
      await db.query('SELECT id FROM "user" WHERE id=$1 FOR UPDATE', [user.id]);
      const quest = (
        await db.query("SELECT * FROM quests WHERE id=$1", [input.questId])
      ).rows[0];
      if (!quest) throw new HttpError(404, "Quest not found.");
      const current = (
        await db.query(
          "SELECT * FROM submissions WHERE user_id=$1 AND quest_id=$2",
          [user.id, input.questId],
        )
      ).rows[0];
      if (current && current.status !== "changes_requested")
        throw new HttpError(
          409,
          "This quest is already submitted. You can resubmit after a reviewer requests changes.",
        );
      const row = (
        await db.query(
          `INSERT INTO submissions(user_id,quest_id,work_url,repo_url,notes) VALUES($1,$2,$3,$4,$5) ON CONFLICT(user_id,quest_id) DO UPDATE SET work_url=$3,repo_url=$4,notes=$5,status='pending',version=submissions.version+1,updated_at=now() RETURNING *`,
          [user.id, input.questId, input.workUrl, input.repoUrl, input.notes],
        )
      ).rows[0];
      await db.query(
        "INSERT INTO events(user_id,actor_id,submission_id,kind,detail) VALUES($1,$1,$2,$3,$4)",
        [
          user.id,
          row.id,
          current ? "resubmitted" : "submitted",
          JSON.stringify({
            quest: quest.title,
            version: row.version,
            workUrl: row.work_url,
            repoUrl: row.repo_url,
            notes: row.notes,
          }),
        ],
      );
      return row;
    });
    return json({ submission: result }, 201);
  } catch (e) {
    return failure(e);
  }
}
