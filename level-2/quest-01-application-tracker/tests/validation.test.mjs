import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateApplication } from '../lib/validation.mjs';
const valid = { name: 'Sample Applicant', email: ' SAMPLE@example.com ', domain: 'Web Development', portfolio: 'https://example.com', motivation: 'I want to learn how to build useful web applications.', consent: true };
test('normalizes email and whitespace before database uniqueness checks', () => assert.equal(validateApplication(valid).email, 'sample@example.com'));
test('rejects unsafe portfolio schemes and embedded credentials', () => { for (const portfolio of ['javascript:alert(1)', 'data:text/html,hello', 'https://user:secret@example.com']) assert.throws(() => validateApplication({ ...valid, portfolio })); });
test('enforces domain, consent, text limits and honeypot on server', () => { for (const change of [{domain:'Unknown'}, {consent:false}, {name:'A'}, {email:'invalid'}, {motivation:'Short'}, {company:'bot'}, {motivation:'a'.repeat(2001)}]) assert.throws(() => validateApplication({...valid,...change})); });
