import { describe, it, expect } from 'vitest';
import { findJuzByPage, getJuzStartPage, JUZ_START_PAGES } from './juz.js';

describe('JUZ_START_PAGES', () => {
  it('has exactly 30 entries', () => {
    expect(JUZ_START_PAGES).toHaveLength(30);
  });

  it('is strictly increasing', () => {
    for (let i = 1; i < JUZ_START_PAGES.length; i++) {
      expect(JUZ_START_PAGES[i]).toBeGreaterThan(JUZ_START_PAGES[i - 1]);
    }
  });

  it('starts at 1 and ends at 582', () => {
    expect(JUZ_START_PAGES[0]).toBe(1);
    expect(JUZ_START_PAGES[29]).toBe(582);
  });
});

describe('findJuzByPage', () => {
  it('returns 1 for page 1', () => {
    expect(findJuzByPage(1)).toBe(1);
  });

  it('returns 1 for the last page of Juz 1 (the bug-fix case)', () => {
    expect(findJuzByPage(21)).toBe(1);
  });

  it('returns 2 for the first page of Juz 2', () => {
    expect(findJuzByPage(22)).toBe(2);
  });

  it('returns 2 for the last page of Juz 2 (the bug-fix case)', () => {
    expect(findJuzByPage(41)).toBe(2);
  });

  it('returns 3 for the first page of Juz 3', () => {
    expect(findJuzByPage(42)).toBe(3);
  });

  it('returns 29 for the last page of Juz 29 (the bug-fix case)', () => {
    expect(findJuzByPage(581)).toBe(29);
  });

  it('returns 30 for the first page of Juz 30', () => {
    expect(findJuzByPage(582)).toBe(30);
  });

  it('returns 30 for the last page of the mushaf', () => {
    expect(findJuzByPage(604)).toBe(30);
  });

  it('clamps page 0 to Juz 1 (defensive)', () => {
    expect(findJuzByPage(0)).toBe(1);
  });

  it('clamps page 700 to Juz 30 (defensive)', () => {
    expect(findJuzByPage(700)).toBe(30);
  });
});

describe('getJuzStartPage', () => {
  it('returns 1 for Juz 1', () => {
    expect(getJuzStartPage(1)).toBe(1);
  });

  it('returns 22 for Juz 2 (the bug-fix case)', () => {
    expect(getJuzStartPage(2)).toBe(22);
  });

  it('returns 582 for Juz 30 (the bug-fix case)', () => {
    expect(getJuzStartPage(30)).toBe(582);
  });

  it('clamps Juz 0 to the first Juz (defensive)', () => {
    expect(getJuzStartPage(0)).toBe(1);
  });

  it('clamps Juz 31 to the last Juz (defensive)', () => {
    expect(getJuzStartPage(31)).toBe(582);
  });
});
