import { describe, it, expect } from 'vitest';
import { ayahToPage, AYAH_COUNT } from './pageMap.js';
import { getSurahList } from './surahs.js';
import { TOTAL_PAGES } from './constants.js';

// Known per-surah ayah counts (standard Hafs)
const COUNTS = { 1: 7, 2: 286, 18: 110, 36: 83, 114: 6 };

describe('ayahToPage', () => {
  it('maps well-known anchors to their mushaf pages', () => {
    expect(ayahToPage(1, 1)).toBe(1);
    expect(ayahToPage(2, 255)).toBe(42); // Ayat al-Kursi
    expect(ayahToPage(114, 6)).toBe(TOTAL_PAGES); // final page
  });

  it('matches the app\u2019s surah start pages for all 114 surahs', async () => {
    const list = await getSurahList();
    for (const s of list) {
      expect(ayahToPage(s.number, 1), `surah ${s.number}`).toBe(s.startPage);
    }
  });

  it('returns null beyond a surah\u2019s ayah count', () => {
    for (const [s, n] of Object.entries(COUNTS)) {
      expect(ayahToPage(Number(s), n)).not.toBeNull();
      expect(ayahToPage(Number(s), n + 1), `surah ${s} ayah ${n + 1}`).toBeNull();
    }
  });

  it('returns null for invalid input', () => {
    expect(ayahToPage(0, 1)).toBeNull();
    expect(ayahToPage(115, 1)).toBeNull();
    expect(ayahToPage(1, 0)).toBeNull();
  });

  it('derives the standard ayah totals', () => {
    expect(AYAH_COUNT[1]).toBe(7);
    expect(AYAH_COUNT[2]).toBe(286);
    expect(Object.values(AYAH_COUNT).reduce((a, b) => a + b, 0)).toBe(6236);
  });
});
