import { describe, it, expect } from 'vitest';
import { wordRefToPageIndex } from './tilawaApi.js';

// Mock ayat as parsePageSVG produces them: page-local word indices,
// surah:ayah keys, inclusive startWord/endWord ranges.
const ayat = [
  { key: '2:255', startWord: 0, endWord: 9 },
  { key: '2:256', startWord: 10, endWord: 18 },
  { key: '2:257', startWord: 19, endWord: 29 },
];

describe('wordRefToPageIndex', () => {
  it('maps the first word of an ayah to its start index', () => {
    expect(wordRefToPageIndex({ surah: 2, ayah: 256, word: 1 }, ayat)).toBe(10);
  });

  it('offsets 1-based word numbers within the ayah', () => {
    expect(wordRefToPageIndex({ surah: 2, ayah: 256, word: 5 }, ayat)).toBe(14);
  });

  it('clamps to the ayah end when the word number overflows', () => {
    expect(wordRefToPageIndex({ surah: 2, ayah: 255, word: 99 }, ayat)).toBe(9);
  });

  it('handles the last ayah on the page', () => {
    expect(wordRefToPageIndex({ surah: 2, ayah: 257, word: 11 }, ayat)).toBe(29);
  });

  it('returns null for an ayah not on the page', () => {
    expect(wordRefToPageIndex({ surah: 2, ayah: 258, word: 1 }, ayat)).toBeNull();
    expect(wordRefToPageIndex({ surah: 3, ayah: 1, word: 1 }, ayat)).toBeNull();
  });

  it('returns null for missing input', () => {
    expect(wordRefToPageIndex(null, ayat)).toBeNull();
    expect(wordRefToPageIndex({ surah: 2, ayah: 255, word: 1 }, null)).toBeNull();
    expect(wordRefToPageIndex({ surah: 2, ayah: 255, word: 1 }, [])).toBeNull();
  });
});
