# FRESHFIT.SK - Cloudflare Pages migration

## Current configuration (authoritative)

Repository: webaktual-demo/frshft-wb. Pages project: freshfit-sk.
Cloudflare account: webaktual.demo@gmail.com. Hosting: Pages Free.
Production branch: main. Preview branch: staging.
The accidentally created Worker frshft-wb is unused and must not be changed.

| Setting | Production | Preview |
| --- | --- | --- |
| Node.js | 24 (.node-version) | 24 (.node-version) |
| CMS_ORIGIN (computed by build) | https://freshfit.sk | https://staging.freshfit-sk.pages.dev |
| CMS_BRANCH (computed by build) | main | staging |
| OAUTH_ORIGIN (Wrangler runtime vars) | https://freshfit.sk | https://staging.freshfit-sk.pages.dev |
| GitHub OAuth application | FreshFit CMS Production | FreshFit CMS Staging |
| Callback | https://freshfit.sk/callback | https://staging.freshfit-sk.pages.dev/callback |

Build command: `npm test && npm run build`. Output: `dist`. Root directory:
empty (repository root). Framework preset: None. Node is pinned before dependency
installation by `.node-version`, not by a runtime Wrangler variable.

The build reads `CF_PAGES_BRANCH`, supplied by Cloudflare Pages. Only main and
staging enable CMS. No branch variable in a Cloudflare build disables CMS.
An ordinary local build without CF_PAGES defaults to main.
CMS_ORIGIN/CMS_BRANCH are computed in scripts/build.mjs; external overrides are
ignored to prevent accidental production publishing from staging. They no longer
need to be entered in Dashboard. Wrangler vars configure runtime OAuth only.
Unknown branches retain the public website but have no admin directory, config
or session script. Non-main builds receive robots Disallow and noindex headers.
Their own hostnames cannot pass OAuth's exact-origin check.

## Manual steps after Git push

1. Cloudflare account webaktual.demo@gmail.com -> Workers & Pages -> Pages
   freshfit-sk. Keep production branch main. Enable automatic builds. Preview
   branch control: include staging only. Do not select the Worker frshft-wb.
2. Keep the existing Production secrets GITHUB_CLIENT_ID and
   GITHUB_CLIENT_SECRET. Do not copy their values to code, chat or build commands.
   No new production secret names are required. The repository's Wrangler file
   defines production and preview OAUTH_ORIGIN. Dashboard plaintext vars may be
   unavailable because Wrangler is the source of truth.
3. GitHub -> existing account Settings -> Developer settings -> OAuth Apps ->
   create FreshFit CMS Staging (an application, not a new user account).
   Homepage URL: https://staging.freshfit-sk.pages.dev
   Authorization callback URL: https://staging.freshfit-sk.pages.dev/callback
   Device flow: disabled. Generate a client secret.
4. Pages Settings -> Preview -> Variables and Secrets: add GITHUB_CLIENT_ID and
   GITHUB_CLIENT_SECRET from the STAGING app as encrypted Secrets. Do not use the
   production app for Preview. OAuth scope repo is set by the code, including
   compatibility with a future private repository. Do not change repo visibility.
5. Deploy the updated main and staging commits. A push should start the builds
   automatically when branch controls permit it. If Preview secrets were added
   after the build, Retry deployment on staging. Confirm successful builds and
   expected Git SHA in both deployment details. Existing production secrets
   remain in Dashboard; no secret values exist in wrangler.toml.
6. Check https://freshfit-sk.pages.dev/admin/config.yml: branch main,
   base_url https://freshfit.sk, site_domain freshfit.sk, auth_scope repo.
   Check https://staging.freshfit-sk.pages.dev/admin/config.yml: branch staging,
   base_url https://staging.freshfit-sk.pages.dev, matching site_domain, repo scope.
   Use the stable staging branch alias for login, never a hash preview URL.
7. Client freshfitprievidza has verified GitHub Write access. No Cloudflare
   membership is needed. Preview Access protection must not require membership
   in the owner's Cloudflare account or prevent the OAuth callback.
8. Production authentication requires freshfit.sk to reach the new Pages
   Functions. DNS has NOT been changed and production login is not yet verified.
   A successful public pages.dev website does not verify production OAuth.

## OAuth security and token expiration

The server requires an explicitly configured exact origin, restricted to the two
approved HTTPS origins. Auth and callback verify the request hostname. GitHub
callback URL always uses that exact origin. The state contains random entropy,
a timestamp and an HMAC bound to the origin and server secret. Validation rejects
missing, malformed, forged, expired, future and cross-environment state before
exchanging a code. Host-only Secure/HttpOnly/SameSite=Lax cookie expires after
10 minutes and is deleted on callback. The popup validates target origin and
window.opener. Callback HTML uses a nonce CSP, safe JSON serialization and
no-store headers. Tokens and secrets are never logged.

Decap CMS is pinned to 3.3.3. Its GitHub backend does not implement automatic
refresh-token rotation. Both non-expiring and expiring access tokens work with
this deployment, but expiration requires a fresh interactive login:
- Callback recognizes expires_in and passes an absolute expires_at to the CMS
  session guard. Invalid/nonpositive token lifetimes are rejected.
- GitHub refresh_token is deliberately discarded server-side, never persisted
  or sent to the browser. No silent refresh is claimed.
- The guard blocks authenticated GitHub requests once known expiry is reached.
  A GitHub 401 (including revocation) also displays a reauthentication message.
- The client is told to copy any unsaved changes before clicking Sign in again.
  Only Decap credentials and the expiry timestamp are cleared on that explicit
  click; content backups and other local storage are preserved.
- Expiry timestamp is stored per origin. Main and staging do not share browser
  credentials or OAuth cookies. A new successful login updates/removes expiry.

This policy requires no additional secret, database, KV or Worker. It is not a
seamless refresh-token implementation. If uninterrupted long editing sessions
are required, that is a separate change with secure server-side refresh storage.
GitHub's documentation describes expires_in/refresh_token and mandatory expiring
tokens for newly registered apps starting January 5, 2027; do not assume permanent
tokens or disable expiration merely to hide missing refresh support.

## Acceptance test (real staging login still required)

1. Client opens stable staging /admin/ in a clean browser profile and signs in
   as freshfitprievidza using FreshFit CMS Staging. Also test Cancel then retry.
2. Record current staging/main SHA and original first-plan price. Publish 5,50
   through staging CMS. Verify commit on staging only; main must not change.
3. Confirm Preview build succeeds for this SHA and website shows 5,50 EUR.
   Also check 5.50 and whole 5; reject -1, 5,555, abc and an empty required price.
4. Restore the original price through CMS; verify commit, deployment and output.
5. Check every CMS collection: settings and hours, announcement, prices, trainers,
   vouchers, both marquee lists and albums. On staging only, make a small edit,
   publish, verify and restore each. Test image upload and a new test album:
   /api/albums and gallery must update after build without a manual index edit.
   Remove the test album and unused test image, then verify the clean deployment.
6. Test token expiration/revocation on staging: with unsaved changes visible,
   expired credentials must not publish; the notice should request re-login.
   Copy unsaved content, click Sign in again, authenticate and retry. Never log
   or share actual token values. Automated tests simulate expiry without waiting.
7. Later, after separately authorized DNS migration, repeat production login
   and a scheduled price/restore test on freshfit.sk/admin/ using main.

## Validation and release checks

- `npm test`: OAuth callback, state, origin, provider and token-expiry tests;
  CMS collection/data validation; price formatter validation.
- `node scripts/qa-build.mjs`: full main, staging and feature/check builds.
  Confirms generated branch/origin/scope, guards against external CMS overrides,
  checks unknown-branch admin removal and album output. Local reports/config
  snapshots live under ignored .migration/, never in the deployment or commit.
- Verify wrangler.toml with TOML parser: both environments have correct origins;
  secrets absent. Verify .node-version = 24.
- Before push, fetch both branches, preserve concurrent client updates, verify
  unchanged data JSON/design/media, secret-scan the index and check whitespace.
  Push without force. Verify remote refs for main and staging after publication.
- Local simulated OAuth tests do not prove actual GitHub OAuth app settings,
  Dashboard secrets, production DNS/TLS or successful cloud deployments.

## Migration history and backup

Original 153-file project including both nested copies is backed up locally in
.migration/original.zip (outside this cloned source tree). SHA-256:
98298c124ffe4855b66b124cdbbf7e01248ca5846c0bd4d7a1a2e9d908f669f1.
The copies differed in five files; current root content was retained and older
comma-price handling improved with validation. Current photos, CSS, fonts, text,
SEO and client JSON were preserved. Duplicate directory, Netlify Functions and
Netlify/Vercel configs were removed. Sharp generates 124 WebP variants; a static
album manifest and Pages rewrite replace the former /api/albums function.
Decap 3.3.3 is hosted locally with its bundled license notices.

Initial verified remote main: e08974e. Migration: bbbfca6. Documentation: 125d24b
and 309dda7. Both main and staging were published at 309dda7. The owner confirmed
successful production Pages deployment from that commit and stored production
OAuth secrets. No DNS, visibility, permissions or external accounts were changed.
The current configuration patch is based on both refs still pointing at 309dda7.

Rollback: revert the relevant code commit normally, without reset/force push,
and/or select a prior Pages deployment. Do not rely on the inaccessible Netlify
account for a verified hosting rollback. DNS migration remains a separate action:
export Websupport records including MX/TXT/SPF/DKIM/DMARC, prepare Cloudflare zone,
then obtain explicit approval before changing nameservers or website records.

## References

https://developers.cloudflare.com/pages/functions/wrangler-configuration/
https://developers.cloudflare.com/pages/configuration/build-image/
https://developers.cloudflare.com/pages/configuration/build-configuration/
https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
https://decapcms.org/docs/github-backend/

Validation result for this configuration release:
- npm test: 15/15 passed.
- Full builds: main, staging and feature/check all passed; each generated the
  current 1-album manifest and 124 image variants. main/staging configs verified.
- Unknown branch admin removal and robots exclusion verified. Host/origin and
  CSRF tests passed, including shared-secret cross-environment replay rejection.
- Expiring-token callback and 401 handling tested with simulated GitHub responses;
  refresh tokens were not exposed. No live OAuth sign-in was performed.
- TOML parser verified production and preview origins; .node-version verified 24.
- A fresh fetch immediately before commit still found both refs at 309dda7.
  Client JSON, public HTML/CSS, media, fonts and SEO files are unchanged.
