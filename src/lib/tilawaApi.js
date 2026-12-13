// Bridge to the @tilawa/core recitation engine (https://github.com/yazinsai/tilawa).
// Licences: engine code MIT; the v3 models we load are CC BY 4.0 (attribution
// required — keep Tilawa credited, e.g. in the about/settings screen).
// Verified against tilawa's docs/model-card.md (v3 section) and NOTICE.md.
//
// Everything here is lazily imported so the ~15 MB SDK chunk and the ONNX
// runtime never enter the initial bundle: only users who tap "Recite" pay.

let instance = null;
let loadingPromise = null;

/**
 * Create (once) the Tilawa engine. The model (~68 MB full / ~25 MB lite) and
 * reference are downloaded on first use and served from the Cache API after.
 *
 * @param {(p: { stage: string, loaded: number, total: number, fraction: number, fromCache: boolean }) => void} [onProgress]
 * @param {AbortSignal} [signal]
 * @returns {Promise<import('@tilawa/core').Tilawa>}
 */
export function ensureTilawa(onProgress, signal) {
  if (instance) return Promise.resolve(instance);
  if (!loadingPromise) {
    loadingPromise = (async () => {
      const { createTilawa } = await import('@tilawa/core/web');
      const created = await createTilawa({
        telemetry: false, // privacy-first app: no usage counts leave the device
        ...(onProgress ? { onProgress } : {}),
        ...(signal ? { signal } : {}),
      });
      instance = created;
      return created;
    })();
    loadingPromise.catch(() => { loadingPromise = null; });
  }
  return loadingPromise;
}

/** The live engine, or null if not created yet. */
export function getTilawa() {
  return instance;
}

/** Release the ONNX session (idempotent). */
export async function disposeTilawa() {
  if (!instance) return;
  const current = instance;
  instance = null;
  loadingPromise = null;
  try { await current.dispose(); } catch (e) { /* already disposed */ }
}

/**
 * Build a session for the requested recite mode.
 *
 * - 'follow': free recitation — the tracker locates the reciter anywhere in
 *   the Quran (page turns and reveal follow along; no mistake flagging,
 *   since tilawa judges mistakes against a declared passage only).
 * - 'test': a declared passage for the ayat currently on screen, enabling
 *   memorization-mistake flagging. Tilawa passages are single-surah, so
 *   pages spanning a surah boundary fall back to free recitation.
 *
 * @param {import('@tilawa/core').Tilawa} tilawa
 * @param {'follow'|'test'} mode
 * @param {{ key: string, startWord: number, endWord: number }[]} [ayat]
 */
export function buildSession(tilawa, mode, ayat, minConfidence) {
  const policy = {
    confirm: { after: 'next-word' },
    ...(minConfidence != null ? { minConfidence } : {}),
  };
  if (mode === 'test' && ayat && ayat.length > 0) {
    const first = ayat[0].key.split(':').map(Number);
    const last = ayat[ayat.length - 1].key.split(':').map(Number);
    if (first[0] === last[0]) {
      return {
        session: tilawa.startMemorization(
          { surah: first[0], fromAyah: first[1], toAyah: last[1] },
          policy,
        ),
        scoped: true,
      };
    }
  }
  return { session: tilawa.startFreeRecitation(policy), scoped: false };
}

/**
 * Map a tilawa WordRef {surah, ayah, word} (1-based within the ayah, per the
 * reference's Uthmani word segmentation) onto this page's global word index.
 *
 * @param {{ surah: number, ayah: number, word: number }} ref
 * @param {{ key: string, startWord: number, endWord: number }[]} ayat
 * @returns {number|null} page word index, or null if the ayah isn't on this page
 */
export function wordRefToPageIndex(ref, ayat) {
  if (!ref || !ayat) return null;
  const key = `${ref.surah}:${ref.ayah}`;
  for (const a of ayat) {
    if (a.key === key) {
      return Math.min(a.endWord, a.startWord + Math.max(0, ref.word - 1));
    }
  }
  return null;
}
