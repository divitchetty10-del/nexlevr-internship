export const MODEL = 'onnx-community/all-MiniLM-L6-v2-ONNX';
export const UNKNOWN = "I don’t have a reliable answer to that in this FAQ. Try a question about the listed quests or submissions, or check with Nexlevr directly.";
export function validateQuestion(value) {
  if (typeof value !== 'string' || value.trim().length < 3 || value.trim().length > 500) throw new Error('Please ask a question between 3 and 500 characters.');
  return value.trim();
}
export function rankMatches(vector, vectors, entries) {
  const ranked = vectors.map((candidate, index) => ({ entry: entries[index], score: candidate.reduce((sum, value, i) => sum + value * vector[i], 0) })).sort((a, b) => b.score - a.score);
  // These are similarity scores, not calibrated probabilities.
  const best = ranked[0];
  if (!best || best.score < 0.42 || (ranked[1] && best.score < 0.58 && best.score - ranked[1].score < 0.045)) return null;
  return best.entry;
}
