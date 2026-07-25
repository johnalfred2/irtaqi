export const TOTAL_PAGES = 604;

// Pinned to a commit SHA, not a branch, so a compromised mushafdatabase push
// cannot silently land malicious SVGs in installed apps. To bump:
//   1. Review the diff on github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG/commits/main
//   2. Replace the SHA below with the new HEAD.
//   3. Bump version in package.json + android/app/build.gradle so the SW update
//      propagates to installed users (old cache entries are keyed by full URL,
//      including this hash, so existing users keep serving the pinned version
//      until they update the app).
export const SVG_BASE = 'https://raw.githubusercontent.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG/ae5786ab08597f8123575dec4e774f1eca195e0f/SVG%20V1.01';
