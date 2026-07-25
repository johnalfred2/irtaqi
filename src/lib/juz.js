const JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 122, 142, 162, 182,
  202, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];

export function findJuzByPage(page) {
  let best = 1;
  for (let i = 0; i < JUZ_START_PAGES.length; i++) {
    if (JUZ_START_PAGES[i] <= page) best = i + 1;
    else break;
  }
  return Math.min(30, best);
}

export function getJuzStartPage(juz) {
  if (juz < 1) return JUZ_START_PAGES[0];
  if (juz > 30) return JUZ_START_PAGES[29];
  return JUZ_START_PAGES[juz - 1];
}

export { JUZ_START_PAGES };
