# Security

## Surface

The site is static: HTML, CSS, JavaScript and images served read-only by Caddy. There is no server
code, no form, no cookie, no authentication, no third-party script, font or analytics, and no
outbound request from the browser except to this origin. External links are the three permanent
game sites and `mailto:` addresses (checked by `check-dist` and E2E).

## Headers (production, from Traefik)

`csp-static` (`default-src 'self'; script-src 'self'; …; frame-ancestors 'none'`), HSTS, `nosniff`,
`frame-deny`, `strict-origin-when-cross-origin`, restrictive `Permissions-Policy`. The build is
written to run under this CSP without `'unsafe-inline'` scripts; E2E applies the same CSP and fails on
any violation.

## Repository hygiene

- gitleaks scans the full history in CI (pinned release, checksum verified). Local run on
  2026-10-17: 14 commits scanned, **no leaks found**.
- No `.env`, keys or credentials are needed to build. GitHub Actions has a read-only token
  (`contents: write` only in the manual release workflow) and no deployment secrets.
- Brand assets are limited to the approved, public-safe set in `assets/asset-manifest.json`;
  development screenshots with prices or phone numbers were deliberately excluded.

## Dependency audit (re-verified 2026-12-19)

`npm audit` reports no critical or high advisories. Eight moderate entries remain, all from two `minimatch`
advisories (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) reached through `nuxt → nitropack → archiver → readdir-glob`.
This is build tooling only.

Two `overrides` in `package.json` pin patched transitive versions:

- `vite` 8.3.8 fixes the critical dev-server advisory GHSA-p4f5-76q4-ffq7. Vite 8.4.4 is also patched, but Nuxt 4.6.4
  fails to build with it (`INVALID_EXTERNAL_ID` for `unctx`). Remove the override once Nuxt builds with Vite 8.4.
- `tar` 8.0.2 fixes the `node-tar` advisories; `@mapbox/node-pre-gyp` still asks for 7.x. Remove the override once it
  accepts 8.x.

CI blocks on **critical** advisories, prints the full report, and blocks newly introduced high-severity dependencies
in pull requests via dependency review.

## Runtime behaviour

- Executable inline scripts: none (checked by `scripts/check-dist.mjs`); E2E runs under the production CSP.
- Third-party requests: none; CSP `default-src 'self'` would block them and E2E fails on CSP errors.
- One same-origin JSON request: the Chista page reads `/feeds/chista/promotions.json` after rendering (public CHISTA
  campaigns, see [INFRA-HANDOFF.md](INFRA-HANDOFF.md#6-chista-promotions-feed-owner-go-required-not-part-of-the-cut-over)).
  Credentials are omitted, there are no query parameters, the response is treated as untrusted text (unknown fields
  dropped, lengths capped, codes pattern-checked, links never taken from the feed) and rendered without `v-html`.
- Cookies / localStorage: none. The only storage access in shipped code is Nuxt's internal
  `sessionStorage['nuxt:reload']` guard, used only when a deployed chunk is missing after an update.
- External links: only the three permanent game sites (`target=_blank rel=noopener`) and two `mailto:` links.
- Source maps: not published.
- GitHub: secret scanning, push protection and Dependabot alerts are enabled; fixes are applied by hand
  (no open secret-scanning alerts on 2026-10-17).
