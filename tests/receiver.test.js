const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage, tick } = require('./helpers');

const KEY = 'upsidedown_transmission';
let id = 0;
const signal = (message, mode = 'christmas', sender = 'sender') =>
  JSON.stringify({ id: `m${++id}`, message, mode, speed: 3, sender });

/** A connected receiver that does not wait between characters. */
async function receiver(t) {
  const page = openPage('receiver.html');
  t.after(() => page.close());
  await tick(0);
  const { Receiver } = page.window;
  if (!Receiver.elements.connectBtn) Receiver.init();
  Receiver.sleep = async () => {};
  page.window.Math.random = () => 0; // no random Demogorgon alert
  Receiver.connect();
  page.send = (raw) => {
    page.window.localStorage.setItem(KEY, raw);
    page.window.dispatchEvent(new page.window.StorageEvent('storage', { key: KEY, newValue: raw }));
  };
  page.decoded = () => page.document.getElementById('decoded-message').textContent.trim();
  page.history = () => [...page.document.querySelectorAll('#message-history .history-message')].map((e) => e.textContent);
  return page;
}

for (const mode of ['morse', 'christmas', 'binary', 'audio', 'glyphs', 'pulse']) {
  test(`shows the whole message in ${mode} mode`, async (t) => {
    const page = await receiver(t);
    page.send(signal('RUN 11', mode));
    await tick();
    assert.equal(page.decoded(), 'RUN 11');
    assert.deepEqual(page.history(), ['RUN 11']);
  });
}

test('a message is received once, although both the event and the timer see it', async (t) => {
  const page = await receiver(t);
  page.send(signal('ONCE'));
  await tick(1200);
  assert.deepEqual(page.history(), ['ONCE']);
});

test('does not receive its own messages', async (t) => {
  const page = await receiver(t);
  page.document.getElementById('message-input').value = 'HELLO';
  page.window.Receiver.sendMessage();
  await tick(1200);
  assert.deepEqual(page.history(), ['→ HELLO']);
});

test('shows HTML as text and never runs it', async (t) => {
  const page = await receiver(t);
  const evil = '<img src=x onerror=alert(1)>';
  page.send(signal(evil));
  await tick();
  assert.equal(page.document.querySelector('#decoded-message img, #message-history img'), null);
  assert.equal(page.decoded(), evil);
});

test('a quote mark does not stop the lights', async (t) => {
  const page = await receiver(t);
  page.send(signal('SAY "HI"'));
  await tick();
  assert.equal(page.decoded(), 'SAY "HI"');
});

test('ignores broken or cleared data', async (t) => {
  const page = await receiver(t);
  for (const raw of ['not json', 'null', '{"id":"x"}']) page.send(raw);
  page.window.dispatchEvent(new page.window.StorageEvent('storage', { key: KEY, newValue: null }));
  await tick();
  assert.deepEqual(page.history(), []);
  assert.deepEqual(page.errors, []);
});

test('flashes digits in Morse', async (t) => {
  const page = await receiver(t);
  assert.equal(page.window.Receiver.getMorseCode('5'), '.....');
});
