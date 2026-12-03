import { transaction } from "../../../../lib/db.mjs";
import { requireUser, body, failure, json } from "../../../../lib/server.mjs";
import { review, HttpError } from "../../../../lib/validation.mjs";
export async function POST(request, context) {
  try {
    const user = await requireUser(request, "admin");
    const input = review(await body(request));
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id))
      throw new HttpError(400, "Invalid submission.");
    const result = await transaction(async (db) => {
      const row = (
        await db.query(
          "SELECT s.*,q.title FROM submissions s JOIN quests q ON q.id=s.quest_id WHERE s.id=$1 FOR UPDATE OF s",
          [id],
        )
      ).rows[0];
      if (!row) throw new HttpError(404, "Submission not found.");
      if (row.status !== "pending" || row.version !== input.version)
        throw new HttpError(
          409,
          "This submission changed or was reviewed already. Refresh and try again.",
        );
      await db.query(
        "INSERT INTO reviews(submission_id,reviewer_id,version,decision,feedback) VALUES($1,$2,$3,$4,$5)",
        [id, user.id, row.version, input.decision, input.feedback],
      );
      await db.query(
        "UPDATE submissions SET status=$2,feedback=$3,updated_at=now() WHERE id=$1",
        [id, input.decision, input.feedback],
      );
      await db.query(
        "INSERT INTO events(user_id,actor_id,submission_id,kind,detail) VALUES($1,$2,$3,$4,$5)",
        [
          row.user_id,
          user.id,
          id,
          input.decision,
          JSON.stringify({
            quest: row.title,
            version: row.version,
            feedback: input.feedback,
          }),
        ],
      );
      return { status: input.decision };
    });
    return json(result);
  } catch (e) {
    return failure(e);
  }
}
