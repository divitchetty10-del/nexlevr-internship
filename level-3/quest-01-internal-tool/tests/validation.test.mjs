import test from "node:test";
import assert from "node:assert/strict";
import { link, submission, review, progress } from "../lib/validation.mjs";
test("submission rejects executable links and credential-bearing URLs", () => {
  for (const url of [
    "javascript:alert(1)",
    "https://name:pass@example.com",
    "not a link",
  ])
    assert.throws(() => link(url));
  assert.equal(link("https://example.com"), "https://example.com");
  assert.throws(() =>
    submission({
      questId: "x",
      workUrl: "https://example.com",
      notes: "short",
    }),
  );
});
test("review requires a supported decision, feedback, and version", () => {
  assert.throws(() =>
    review({ decision: "approved", version: 1, feedback: "" }),
  );
  assert.throws(() =>
    review({ decision: "pending", version: 1, feedback: "Good work" }),
  );
  assert.throws(() =>
    review({ decision: "approved", version: "1", feedback: "Good work" }),
  );
});
test("only distinct approved quests earn XP; pending and changed work earn none", () => {
  const quests = [
    { id: "a", xp: 100 },
    { id: "b", xp: 200 },
  ];
  assert.deepEqual(
    progress(quests, [
      { quest_id: "a", status: "approved" },
      { quest_id: "a", status: "approved" },
      { quest_id: "b", status: "pending" },
    ]),
    { completed: 1, total: 2, xp: 100, percent: 50 },
  );
  assert.equal(
    progress(quests, [{ quest_id: "b", status: "changes_requested" }]).xp,
    0,
  );
});
