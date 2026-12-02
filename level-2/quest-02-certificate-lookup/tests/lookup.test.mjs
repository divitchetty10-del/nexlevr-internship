import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { lookupCertificate } from '../lib/lookup.mjs';
const records = JSON.parse(await readFile(new URL('../data/certificates.json', import.meta.url)));
test('known ID returns only its matching record', () => {
  const result = lookupCertificate(records, 'DEMO-2026-001');
  assert.equal(result.status, 200);
  assert.equal(result.body.certificate.recipient, 'Alex Morgan');
  assert.equal(result.body.certificate.demo, true);
  assert.deepEqual(Object.keys(result.body), ['certificate']);
});
test('normalizes case and surrounding whitespace', () => assert.equal(lookupCertificate(records, ' demo-2026-002 ').body.certificate.id, 'DEMO-2026-002'));
test('unknown well-formed ID is rejected with 404', () => assert.equal(lookupCertificate(records, 'DEMO-2026-999').status, 404));
test('malformed, empty and oversized inputs are rejected', () => {
  for (const value of [null, '', '   ', '001', '<script>alert(1)</script>', 'DEMO-2026-001x', 'a'.repeat(65)]) assert.equal(lookupCertificate(records, value).status, 400);
});
test('registry IDs are unique and all records are explicitly fictional', () => {
  assert.equal(new Set(records.map(record => record.id)).size, records.length);
  for (const record of records) assert.equal(record.demo, true);
});
