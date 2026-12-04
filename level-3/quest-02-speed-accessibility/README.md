# Level 3 Quest 2 — Intern Hub speed and accessibility audit

Audited on 4 December 2026 with assistance from Codex.

**Scope:** the project owner selected their Level 3 Quest 1 [Intern Hub](https://nexlevr-intern-hub.vercel.app/) as the audit target. These results describe that app, not the official `nexlevr.app` website. Acceptance of this substituted target is up to the internship reviewer.

## Deliverables

- [Word write-up](quest-08-speed-accessibility-audit.docx)
- [Machine-readable summary](reports/summary.json)
- [Before Lighthouse HTML](reports/baseline-mobile-2.html) and [after Lighthouse HTML](reports/after-mobile-2.html); all three runs per version are retained.
- [Before accessibility](reports/before-accessibility.json), [after accessibility](reports/after-accessibility.json), and [keyboard/browser checks](reports/keyboard-checks.json).
- Fixes are in the sibling `quest-01-internal-tool` app on branch `level-3/quest-02-speed-accessibility`.

## Results

Median of three sequential mobile Lighthouse runs per version. Each metric uses its own median, so the representative HTML reports do not necessarily match every median.

| Metric | Before | After |
| --- | ---: | ---: |
| Performance | 97 | 95 |
| Accessibility | 100 | 100 |
| Best practices | 96 | 100 |
| SEO | 60 | 60 |
| Largest contentful paint | 2.04 s | 1.22 s |
| First contentful paint | 1.19 s | 1.22 s |
| Total blocking time | 138 ms | 165 ms |
| Speed Index | 2.21 s | 3.13 s |
| Cumulative layout shift | 0 | 0 |
| Network transfer | 162.2 KiB | 149.2 KiB |

LCP improved about 40%; transfer fell 8%; best practices rose 4 points. The overall performance score fell 2 points and blocking time/Speed Index worsened in this sample. This is a mixed result, not an across-the-board improvement. Before performance runs: **83, 97, 99**; after: **93, 95, 97**. Wide variation means these are lab observations, not statistically established field gains.

Accessibility started at 100 and remains 100. axe-core found no violations in seven tested states on either version; `incomplete` checks still require human review. This does not establish full WCAG compliance. SEO intentionally remains 60 because the private tool retains `noindex`.

## Changes and evidence

1. **Remove the anonymous loading waterfall.** The original page initially rendered a loading message, hydrated, and called `/api/dashboard` just to receive 401 before displaying login. `app/page.jsx` now reads only cookie presence and server-renders the login UI when absent. The hint grants no authorization: every private API still validates the signed session and role. A forged cookie was tested and falls back to sign-in without exposing data.
2. **Defer authentication JavaScript.** Better Auth's client is dynamically imported on sign-in/sign-out instead of on initial page render.
3. **Remove missing-icon console errors.** Add `app/icon.svg`; the final Lighthouse reports contain no failing console-error audit. The former anonymous dashboard 401 is also eliminated.
4. **Improve keyboard access.** Add skip links, `aria-current`, focus movement after section changes, an announced result count, descriptive repeated buttons, a named focusable table scroll region, and column-header scope. Keep existing dialog focus containment and restoration. The skip link is inside the sidebar so it becomes inert with the background during dialogs.
5. **Improve input comfort.** Increase icon/table action targets to 44px and disable transitions for reduced-motion preferences.

Keyboard/browser assertions passed for skip-link navigation, session reload, current section and focus, Tab/Shift+Tab dialog containment, Escape and restoration, 320px fit, reduced motion, and forged-cookie rejection. Existing API smoke tests passed for sign-in, rejected credentials, private dashboards, role checks, invite-only registration, CSRF rejection, and persisted approved work. Unit tests and production builds passed. No intern submissions or review records were changed for this audit.

## Method and provenance

- Same live URL before/after: `https://nexlevr-intern-hub.vercel.app/`.
- Before: commit `1d25b5c9e43578ac21b10289410e949eb4678c8a`, deployment `dpl_GHMRYA3hbaaFGTyZz6G4jPHAwKvm`.
- After: commit `071a1ebffe33db9333a4baf24c3aad045b503b63`, deployment `dpl_B1Eo7BKtXFFSP2eNFefoXFMLyaMq` (READY, production).
- Lighthouse **13.7.0**, Puppeteer **26.0.0**, axe-core **4.14.1**. Exact browser/user agent, UTC timestamps, simulated mobile throttling settings and warnings are embedded in each raw JSON.
- Sequential fresh-navigation runs, same machine/settings, no concurrent audit/build jobs during the final series. Preliminary exploratory runs were excluded before collecting the final series. No final-series runs were discarded.
- Lighthouse measures the anonymous login route. Signed-in admin/intern screens and the add-intern dialog were checked separately with axe and browser assertions; no signed-in Lighthouse score is claimed. Automated keyboard checks are not a screen-reader evaluation.
- Cold starts, network and device load can affect results. The code removes a verified request dependency, but three measurements cannot isolate every source of variation. Recheck on representative real devices before broader performance claims.
- Keyboard/API regression checks ran on the same UI/auth changes before the icon-only final commit; final Lighthouse and axe ran on the final commit.

## Reproduce

Use Node.js and an installed Chrome. From this folder:

```powershell
npm ci
$env:CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node audit.mjs https://nexlevr-intern-hub.vercel.app/ repeat reports-local

# Private file outside Git containing an accounts array with role, email and password.
# Include admin and intern accounts. Never commit the file or its credentials.
$env:HUB_ACCESS_FILE = 'C:/path/outside/repo/intern-hub-access.json'
node accessibility.mjs https://nexlevr-intern-hub.vercel.app/ repeat reports-local
node keyboard.mjs https://nexlevr-intern-hub.vercel.app/ reports-local
```

Run performance audits separately from CPU-heavy tasks. Reconstructing the historical baseline requires building the recorded before commit under comparable production conditions; rerunning today's URL only measures the current deployment. Browser checks sign in but do not create accounts or modify intern work. The keyboard runner saves a private dashboard screenshot; keep `reports-local` out of public Git because it can contain personal data.
