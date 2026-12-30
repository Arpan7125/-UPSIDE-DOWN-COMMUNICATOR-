const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');

/** Loads a real page with the scripts it links to, and without waiting between signals. */
function openPage(file) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => {
    if (!/Not implemented/.test(e.message)) errors.push(e.message);
  });

  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const dom = new JSDOM(html.replace(/<script src=[^>]+><\/script>/g, '').replace(/<link[^>]+>/g, ''), {
    url: `https://example.test/${file}`,
    runScripts: 'outside-only',
    virtualConsole,
  });
  const { window } = dom;
  window.HTMLCanvasElement.prototype.getContext = () => null;
  for (const src of scripts) window.eval(fs.readFileSync(path.join(root, src), 'utf8'));
  return { window, document: window.document, errors, close: () => window.close() };
}

const tick = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = { openPage, tick };
