// HTTP checks that do not need a database
const test = require('node:test');
const assert = require('node:assert');
process.env.JWT_SECRET = 'test-secret';
const app = require('../src/app');

let server, base;
test.before(async () => {
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test('health check', async () => {
  const res = await fetch(base + '/api/health');
  assert.strictEqual(res.status, 200);
});

test('protected routes answer 401 without a token', async () => {
  for (const [method, url] of [['POST', '/api/listings'], ['GET', '/api/listings/mine'], ['POST', '/api/upload'], ['GET', '/api/reservations/mine'], ['GET', '/api/users']]) {
    const res = await fetch(base + url, { method });
    assert.strictEqual(res.status, 401, `${method} ${url}`);
  }
});

test('bad token answers 401', async () => {
  const res = await fetch(base + '/api/listings/mine', { headers: { Authorization: 'Bearer nope' } });
  assert.strictEqual(res.status, 401);
});

test('unknown route answers 404 JSON', async () => {
  const res = await fetch(base + '/api/nothing');
  assert.strictEqual(res.status, 404);
  assert.ok((await res.json()).message);
});
