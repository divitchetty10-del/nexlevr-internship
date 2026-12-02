import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankMatches, validateQuestion } from '../lib/matching.mjs';
const entries = [{ id: 'first', answer: 'Saved FAQ answer.' }, { id: 'second' }];
test('clear semantic match returns the original FAQ entry', () => assert.equal(rankMatches([1,0], [[1,0],[0,1]], entries), entries[0]));
test('weak and ambiguous similarities abstain', () => {
  assert.equal(rankMatches([1,0], [[0.2,0.98],[0.1,0.99]], entries), null);
  assert.equal(rankMatches([1,0], [[0.5,0.86],[0.49,0.87]], entries), null);
});
test('input validation limits blank and oversized questions', () => {
  for (const value of [null, '', '  ', 'a'.repeat(501)]) assert.throws(() => validateQuestion(value));
  assert.equal(validateQuestion('  What is a quest? '), 'What is a quest?');
});
