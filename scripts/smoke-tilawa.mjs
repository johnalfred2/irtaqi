// Headless smoke test: run the real tilawa engine in Node against a real
// recitation fixture, using the same event handling as src/App.svelte.
//
// Run: npm i -D onnxruntime-node   (peer dep of @tilawa/core/node)
//      node scripts/smoke-tilawa.mjs
// Downloads the model to ~/.cache/tilawa on first run (~68 MB).
import { createTilawa, readWav } from '@tilawa/core/node';
import { buildSession, wordRefToPageIndex } from './src/lib/tilawaApi.js';

const events = [];
let revealed = -1;
const marks = {};

// Mock ayat for a page containing Yaseen 1-5 (page word indices are
// sequential within the "page").
const ayat = [
  { key: '36:1', startWord: 0, endWord: 0 },
  { key: '36:2', startWord: 1, endWord: 3 },
  { key: '36:3', startWord: 4, endWord: 5 },
  { key: '36:4', startWord: 6, endWord: 9 },
  { key: '36:5', startWord: 10, endWord: 13 },
];

function onReciteEvent(e) {
  // Mirror App.svelte's onReciteEvent exactly
  if (e.type === 'position') {
    const ref = e.observed?.[0]?.word;
    if (!ref) return;
    const idx = wordRefToPageIndex(ref, ayat);
    if (idx == null || idx <= revealed) return;
    revealed = idx;
    console.log(`  position [${e.state}] recited word ${ref.surah}:${ref.ayah}:${ref.word} -> page idx ${idx}, revealed=${revealed}`);
  } else if (e.type === 'checker') {
    const idx = wordRefToPageIndex(e.location, ayat);
    console.log(`  checker ${e.state} ${e.errorClass} at ${JSON.stringify(e.location)} (page idx ${idx})`);
    if (idx == null) return;
    if (e.state === 'confirmed') {
      marks[idx] = true;
      if (idx > revealed) revealed = idx;
    } else if (e.state === 'resolved' && marks[idx]) {
      delete marks[idx];
    }
  }
}

const tilawa = await createTilawa(); // Node default tier: full (68 MB), cached in ~/.cache/tilawa
console.log('Engine ready:', tilawa.model.id, '| backend:', tilawa.model.backend);

const { session, scoped } = buildSession(tilawa, 'test', ayat);
console.log('Session:', session.mode, '| scoped:', scoped, '| passage:', JSON.stringify(session.passage ? { s: session.passage.surah, from: session.passage.fromAyah, to: session.passage.toAyah } : null));

session.subscribe((e) => {
  if (e.type === 'capabilities') {
    console.log('capabilities: model', e.modelVersion, '| ref', e.referenceVersion, '| supported:', e.supported.join(', '));
    return;
  }
  events.push(e);
  onReciteEvent(e);
});

const { samples, sampleRate } = await readWav('/tmp/opencode/recite-test.wav');
console.log('Audio:', samples.length, 'samples @', sampleRate, 'Hz =', (samples.length / sampleRate).toFixed(1), 's');

const CHUNK = 4800; // 300 ms at 16 kHz
for (let i = 0; i < samples.length; i += CHUNK) {
  await session.pushAudio(samples.subarray(i, i + CHUNK), sampleRate);
}
const finalEvents = await session.end();

// Apply end-of-session events too (they don't go through subscribe)
for (const e of finalEvents) { events.push(e); onReciteEvent(e); }

console.log('\n=== RESULT ===');
console.log('Revealed page word index:', revealed, '/', ayat[ayat.length - 1].endWord);
console.log('Mistake marks on page indices:', Object.keys(marks));
console.log('session.mistakes():', session.mistakes().map((m) => `${m.state}:${m.errorClass}@${m.location.surah}:${m.location.ayah}:${m.location.word}`));

const positions = events.filter((e) => e.type === 'position');
console.log('Position states seen:', [...new Set(positions.map((p) => p.state))].join(', '));
console.log('Last observed word:', JSON.stringify(positions.at(-1)?.observed?.[0]?.word));
console.log('Last expected word:', JSON.stringify(positions.at(-1)?.expected));
console.log('Total events:', events.length, `(position: ${positions.length}, checker: ${events.filter((e) => e.type === 'checker').length})`);

await tilawa.dispose();
console.log('\nSMOKE TEST COMPLETE');
