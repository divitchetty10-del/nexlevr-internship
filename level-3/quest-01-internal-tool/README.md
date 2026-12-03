# Nexlevr Intern Hub — Level 3, Quest 1

An internship management app with invitation-only sign-in, intern submissions, human reviews, and progress per intern. Built by Divit Chetty with Codex assistance. This is a demonstration project, not Nexlevr's official internal system.

Live app: https://nexlevr-intern-hub.vercel.app

## Roles and workflow

- Interns see only their own submissions, feedback, progress, and activity. They submit a live page/document link, optional repository, and notes.
- Administrators see all interns and submissions, search/filter the review queue, create intern accounts, approve work, or request changes with feedback.
- Requested changes can be resubmitted as a new version. Prior submissions and decisions remain in the activity trail.
- Approved quests earn their XP once. Pending work and requested changes earn no XP. Seven known quest cards are included; the unrevealed final quest is not invented.

## Stack and data

Next.js App Router, React, Tailwind, Better Auth 1.7, node-postgres, Neon Postgres, and Vercel. All app tables and authentication tables use the dedicated `nexlevr_hub` schema. The existing application tracker's tables are unchanged. Direct Neon connections are used because pooled startup options do not support this schema search path.

Better Auth manages hashed passwords, HTTP-only session cookies, session expiry, and database-backed sign-in rate limits. Every app API checks the session and role on the server. Public registration and unused auth endpoints are blocked. New accounts always receive the intern role; client input cannot choose administrator access. Mutations check the request origin and validate input. SQL is parameterized. Review transactions lock the submission and check its version/status to reject duplicate and stale decisions.

## Local setup

1. Run `npm install` in this directory.
2. Copy `.env.example` to `.env.local`; supply a Neon direct connection in `DATABASE_URL_UNPOOLED`, a random `BETTER_AUTH_SECRET` of at least 32 characters, and `BETTER_AUTH_URL=http://localhost:3004`.
3. Set `HUB_ACCESS_FILE` to a new private file **outside the repository**. Run `npm run setup` once. It migrates auth tables, creates app tables, seeds seven quests, and saves generated admin/demo passwords privately. It does not overwrite existing accounts.
4. Run `npm run dev -- --port 3004` and open http://localhost:3004.
5. Run `npm test` and `npm run build`.

The admin can create additional intern accounts from Add intern. The initial password is shown once; share it privately. This demo does not send invitation/reset emails or implement self-service password recovery. Contact the workspace owner for account support. Do not use it for sensitive real employee records without further operational hardening and account-recovery controls.

## Deployment

Vercel project `nexlevr-intern-hub`; root `level-3/quest-01-internal-tool`. Set `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, and production `BETTER_AUTH_URL=https://nexlevr-intern-hub.vercel.app` as server environment variables. Secrets must never use a `NEXT_PUBLIC_` prefix or enter Git. Migrate the database with the setup script before deploying.

## Demonstration

Use the private account file delivered separately. Sign in as the demo intern, submit a quest, sign out, sign in as admin, request changes, then resubmit as the intern. Approve the revised submission as admin and confirm the intern's XP, completion count, and activity history update. This workspace contains clearly labeled fictional demonstration accounts and review data.

## Validation

Unit tests cover dangerous URLs, review validation, and counting only distinct approved quests. Integration verification checks sign-in/out, private dashboards, blocked public signup, CSRF, role authorization, cross-intern isolation, request-changes/resubmission/approval, stale review rejection, and duplicate XP protection.

Progress here is independent of the official Nexlevr quest page: this app does not claim official XP or issue certificates.
