const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openPage, tick } = require('./helpers');

async function sender(t) {
  const page = openPage('index.html');
  t.after(() => page.close());
  await tick(0);
  if (!page.window.App.elements.messageInput) page.window.App.init();
  page.window.Transmitter.sleep = async () => {};
  return page;
}

test('puts the message, the mode and the sender on the channel', async (t) => {
  const page = await sender(t);
  await page.window.Transmitter.transmit('RUN', 'glyphs');
  const sent = JSON.parse(page.window.localStorage.getItem('upsidedown_transmission'));
  assert.equal(sent.message, 'RUN');
  assert.equal(sent.mode, 'glyphs');
  assert.equal(sent.sender, 'sender');
});

test('sends every character in binary, also after an unusual one', async (t) => {
  const page = await sender(t);
  const shown = [];
  page.window.AudioController.playTone = (hz) => shown.push(hz);
  await page.window.Transmitter.transmit('₹OK', 'binary');
  assert.equal(shown.length, 3);
});

test('shows a reply as text, in the display, the history and the log', async (t) => {
  const page = await sender(t);
  const evil = '<img src=x onerror=alert(1)>';
  page.window.App.handleIncomingMessage({ message: evil, sender: 'receiver' });
  assert.equal(page.document.querySelector('.received-section img, #log-entries img'), null);
  assert.equal(page.document.querySelector('.received-message').textContent, evil);
});

test('a quote mark in a reply does not stop the lights', async (t) => {
  const page = await sender(t);
  await assert.doesNotReject(page.window.App.displayIncomingMessage('"'));
});

test('does not claim to encrypt anything', () => {
  const fs = require('node:fs');
  for (const f of ['index.html', 'receiver.html', 'README.md']) {
    assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /AES|encrypted terminal|secure (channel|communications)/i, f);
  }
});
