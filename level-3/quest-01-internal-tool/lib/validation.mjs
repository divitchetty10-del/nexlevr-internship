export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function text(value, name, min, max) {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.trim().length > max
  )
    throw new HttpError(400, `${name} must contain ${min}–${max} characters.`);
  return value.trim();
}
export function link(value, required = true) {
  if (!required && !value) return "";
  const clean = text(value, "Link", 8, 1000);
  try {
    const url = new URL(clean);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      throw Error();
  } catch {
    throw new HttpError(
      400,
      "Use a full http or https link without credentials.",
    );
  }
  return clean;
}
export function submission(body) {
  return {
    questId: text(body.questId, "Quest", 1, 60),
    workUrl: link(body.workUrl),
    repoUrl: link(body.repoUrl, false),
    notes: text(body.notes, "Submission notes", 10, 3000),
  };
}
export function review(body) {
  if (!["approved", "changes_requested"].includes(body.decision))
    throw new HttpError(400, "Choose approve or request changes.");
  if (!Number.isInteger(body.version) || body.version < 1)
    throw new HttpError(400, "Invalid submission version.");
  return {
    decision: body.decision,
    feedback: text(body.feedback, "Feedback", 5, 3000),
    version: body.version,
  };
}
export function progress(quests, submissions) {
  const approved = new Set(
    submissions.filter((s) => s.status === "approved").map((s) => s.quest_id),
  );
  const done = quests.filter((q) => approved.has(q.id));
  return {
    completed: done.length,
    total: quests.length,
    xp: done.reduce((sum, q) => sum + q.xp, 0),
    percent: quests.length
      ? Math.round((done.length / quests.length) * 100)
      : 0,
  };
}
