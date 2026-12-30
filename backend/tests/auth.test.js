import test from 'node:test';
import assert from 'node:assert';
import { createApp } from '../src/app.js';
process.env.FRONTEND_URL = 'http://web';



test('validation, protection and origin checks', async t => {
  const s = createApp().listen(0); t.after(() => s.close());
  const url = `http://localhost:${s.address().port}/api/auth`;
  const post = (p, body, origin = 'http://web') => fetch(url + p, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await post('/register', {})).status, 400);
  assert.equal((await post('/login', { email: { $ne: 1 }, password: 'x' })).status, 400);
  assert.equal((await post('/login', {}, 'http://evil')).status, 403);
  assert.equal((await fetch(url + '/me')).status, 401);
});
