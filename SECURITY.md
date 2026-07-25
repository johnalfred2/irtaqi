# Security model

## Threat model

The application is designed to resist:

- **Supply-chain attacks** via the SVG source on `mushafdatabase/MushafDatabase-Ligature-Based-SVG`
- **Data exfiltration** via malicious content rendered in the app
- **Build-time attacks** via compromised dev dependencies

## Defenses in place

| Layer | Mechanism | Location |
|---|---|---|
| SVG source pinned to commit SHA | `SVG_BASE` URL hardcodes `ae5786ab08597f8123575dec4e774f1eca195e0f` (not the `main` branch) | `src/lib/constants.js` |
| Content Security Policy | `<meta http-equiv="Content-Security-Policy">` blocks external image, script, style, and connect sources | `index.html` |
| Service Worker / offline cache | Cache API + Workbox; no telemetry, no analytics | `vite.config.js`, `src/lib/storage.js` |
| Dependency audit | CI runs `npm audit --audit-level=critical` on every push and pull request | `.github/workflows/deploy.yml` |
| Minimal attack surface | No accounts, no PII, no telemetry, no third-party scripts | (architectural) |

## Bumping the SVG source

When new content is available from `mushafdatabase`:

1. Review the diff on `github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG/commits/main`.
2. Get the new HEAD SHA (`curl -s https://api.github.com/repos/mushafdatabase/MushafDatabase-Ligature-Based-SVG/commits/main | grep '"sha"' | head -1`).
3. Replace the SHA in `src/lib/constants.js`.
4. Bump `version` in `package.json` and `versionCode`/`versionName` in `android/app/build.gradle` so installed users get the new Service Worker and re-fetch under the new URL.
5. Run `npm test` and `npm run build` before pushing.

## Decisions deferred

### `innerHTML` SVG injection → sandboxed `<iframe>`

**Status:** Deferred. See TODO comment at `src/components/MushafPage.svelte`.

**Why deferred:**

- Current code parses SVGs with `DOMParser`, strips `<script>` tags and event-handler attributes, then injects via `innerHTML`.
- With SVG-source pinning and CSP in place, the realistic attack surface is small: a malicious SVG would have to bypass the pinned commit, the `script-src 'self'` allowlist, and the `img-src` / `connect-src` restrictions to do meaningful harm.
- The architectural fix (sandboxed `<iframe>` + `postMessage` reveal protocol) costs substantial dev time and adds ongoing complexity (iframe lifecycle, message protocol, reveal state sync).
- Current user data has low sensitivity: only memorization progress and theme preference in `localStorage`. No accounts, no PII, no tokens, no payment data.

**Revisit when:** the app has 100+ active users, or a feature stores anything more sensitive than memorization progress (account login, cloud sync, journal entries, etc.).

## Reporting a vulnerability

This is a small open-source project. If you find a security issue, open a GitHub issue labeled `security`, or contact the maintainer directly via the repository.
