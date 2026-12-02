# Nexlevr internship application tracker

Level 2, Quest 1: submit an application, save it in Postgres, and review it by internship domain in a protected admin workspace.

Built with Next.js App Router, React, Tailwind CSS and Neon Postgres. This is an internship learning project, not Nexlevr's official recruitment portal. Use fictional details for demonstrations.

## Features

- Responsive application form with server-side validation and consent.
- Persistent Postgres records; duplicate email/domain applications are prevented.
- Private admin login with a salted scrypt password hash and an eight-hour signed, HttpOnly session cookie.
- Domain counts and filters, name/email search, status filters, application details and saved review statuses.
- API authorization, same-origin write checks, parameterized SQL and database-backed request limits (10 submissions or 8 login attempts per IP per 15 minutes).
- Clear success, error, empty and loading states. No confirmation emails are sent.

## Run locally

Install Node.js 20.9 or later. Run `npm install`, copy `.env.example` to `.env.local`, and configure the three server-only variables:

- `DATABASE_URL`: your Neon Postgres connection string.
- `ADMIN_PASSWORD_HASH`: `salt:hash` using a random salt and Node's `scryptSync(password, salt, 64)` encoded as hex.
- `SESSION_SECRET`: a cryptographically random secret of at least 32 characters.

Never commit these values. Run `npm run dev`; the form is at `/` and admin workspace at `/admin`. Run `npm test` and `npm run build` for validation.

The database tables are created idempotently on the first database request. `applications` contains the submitted details, domain, status and timestamps; `request_limits` stores hashed IP keys and expiring attempt counts. No real applicant records are seeded.

## Deploy and demonstrate

Vercel project root: `level-2/quest-01-application-tracker`. Connect Neon and set the two admin environment variables before deploying. The public page is designed for mobile; application data is only returned by authenticated API requests.

1. Open the public form and submit fictional details.
2. Sign in at `/admin` using the privately supplied password.
3. Refresh the workspace and filter by the submitted domain.
4. Open the application, change its status, and refresh to confirm persistence.
5. Sign out and confirm application data is inaccessible.

This small project supports a single administrator and shows the latest 500 records per domain view. It does not provide password recovery, email delivery, application deletion or a production recruitment privacy/retention workflow. Review those needs before collecting real applicants. Rotate admin access by changing the password hash and session secret in Vercel and redeploying.

## AI assistance

Implemented with Codex assistance. The owner provided the quest brief and approved the free Neon integration. The log of this quest can be expanded with future feedback and fixes.
