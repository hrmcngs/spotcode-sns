import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync('src/sw.js', 'utf8');
function worker({ offline = false, cached, index, host = 'hrmcngs.github.io' } = {}) {
  const events = {}, calls = [], writes = [];
  const context = vm.createContext({ URL, Response, AbortController, Promise, setTimeout, clearTimeout,
    self: { location: { origin: 'https://' + host, hostname: host }, addEventListener: (name, fn) => { events[name] = fn; } },
    caches: { match: async req => req === './index.html' ? index : cached,
      open: async () => ({ put: async (...args) => { writes.push(args); } }) },
    fetch: async (req, options) => {
      calls.push({ req, options });
      if (offline) throw new Error('offline');
      return { status: 200, type: 'basic', text: async () => 'fresh', clone() { return this; } };
    },
  });
  vm.runInContext(source, context);
  return { calls, writes, async request(pathname, options = {}) {
    let response;
    events.fetch({ request: { method: 'GET', url: 'https://' + host + pathname, mode: 'cors', destination: '', ...options }, respondWith: value => { response = value; } });
    return response;
  } };
}
const old = new Response('old'), offlineIndex = new Response('offline index');
for (const asset of ['/spotcode-sns/css/style.css', '/spotcode-sns/js/main.js', '/spotcode-sns/manifest.json']) {
  const w = worker({ cached: old });
  const result = await w.request(asset);
  assert.equal(await result.text(), 'fresh');
  assert.equal(w.calls[0].options.cache, 'no-cache');
  assert.equal(w.writes.length, 1);
}
let w = worker({ offline: true, cached: old });
assert.equal(await w.request('/spotcode-sns/js/main.js'), old, 'offline modules retain their own cached response');
w = worker({ offline: true, index: offlineIndex });
assert.equal((await w.request('/spotcode-sns/js/missing.js')).status, 504, 'never substitute HTML for JavaScript');
assert.equal(await w.request('/spotcode-sns/', { mode: 'navigate', destination: 'document' }), offlineIndex);
w = worker({ cached: old });
assert.equal(await w.request('/spotcode-sns/favicon.svg'), old);
assert.equal(w.calls.length, 0, 'unchanged images use their cache');
assert.equal(await w.request('/spotcode-sns/', { method: 'POST' }), undefined);
assert.equal(await w.request('/unused', { url: 'https://example.com/tile.png' }), undefined);
assert.equal(await worker({ host: 'localhost' }).request('/js/main.js'), undefined);
console.log('PASS fresh HTML/JS/CSS/JSON, offline fallback, no HTML-as-JS, image cache, POST/cross-origin/dev bypass');
