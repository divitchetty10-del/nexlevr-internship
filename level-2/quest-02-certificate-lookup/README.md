# Certificate lookup — Level 2, Quest 2

A Next.js and Tailwind certificate lookup page. The browser calls `GET /api/verify?id=...`; the API checks the server-side `data/certificates.json` list and returns only the matching record.

All records are fictional demonstration data, clearly marked in the UI. This project does not issue or verify official Nexlevr credentials. Reference: https://www.nexlevr.app/verify

## Try it

- Valid: `DEMO-2026-001` (Alex Morgan)
- Also valid: `DEMO-2026-002`, `DEMO-2026-003`
- Unknown: `DEMO-2026-999` (404)
- Malformed or empty input: 400
- Case and surrounding whitespace are normalized; partial IDs are not accepted.

Use the sample buttons to fill an ID, then press Verify. Loading, missing-record, malformed-input, connection-error and match states are distinct. Editing the ID clears the previous result.

## Run locally

Open this folder in IntelliJ, run `npm install`, then `npm run dev` and open http://localhost:3000. No environment variables, login or database account are required.

`npm test` tests the lookup against the real JSON list. `npm run build` checks the production build. Vercel root directory: `level-2/quest-02-certificate-lookup`.

## Add sample records

Edit `data/certificates.json`, keeping IDs unique and in the `DEMO-YYYY-NNN` format. Do not place private information in this public demo registry. Commit and push to redeploy.

Built by Divit Chetty with AI assistance from Codex.
