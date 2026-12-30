const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage } = require('./helpers');

const page = openPage('index.html');
const { Encoder } = page.window;
const list = (a) => Array.from(a);
test.after(() => page.close());

test('Morse: letters, digits and a word gap', () => {
  assert.equal(Encoder.toMorse('sos'), '... --- ...');
  assert.equal(Encoder.toMorse('Hi 5'), '.... .. / .....');
});

test('Christmas lights: only letters light a bulb, in order', () => {
  assert.deepEqual(list(Encoder.toAlphabetSequence('Az 9!')).map((x) => [x.char, x.index]), [['A', 0], ['Z', 25]]);
});

test('Binary: one 8-bit pattern per character', () => {
  assert.deepEqual(list(Encoder.toBinaryArray('RUN')), ['01010010', '01010101', '01001110']);
});

test('Binary: a character that needs more than 8 bits is sent as "?"', () => {
  assert.equal(Encoder.toBinary('₹'), Encoder.toBinary('?'));
  for (const bits of list(Encoder.toBinaryArray('₹5 🎄'))) assert.match(bits, /^[01]{8}$/);
});

test('Audio: every tone is between 200 and 800 Hz', () => {
  for (const hz of list(Encoder.toFrequencyData('ABCXYZ 0189!'))) assert.ok(hz >= 200 && hz < 800, String(hz));
});

test('Glyphs: each letter and digit has its own symbol', () => {
  const all = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  assert.equal(new Set(Encoder.toGlyphs(all)).size, all.length);
});

test('Pulse: one colour per character, the same every time', () => {
  const pulse = list(Encoder.toColorPulse('HELP'));
  assert.equal(pulse.length, 4);
  assert.deepEqual(pulse, list(Encoder.toColorPulse('help')));
});
