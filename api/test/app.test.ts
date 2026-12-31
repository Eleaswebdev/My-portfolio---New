import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { test, type TestContext } from 'node:test';
import { createApp, type Dependencies } from '../src/app.ts';

const valid = { name: 'Test Person', email: 'person@example.com', message: 'Hello, I have a project.' };

async function start(t: TestContext, overrides: Partial<Dependencies> = {}) {
  const saved: unknown[] = [];
  const app = createApp({ save: async (m) => void saved.push(m), ...overrides });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const send = (body: unknown, headers = {}) =>
    fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  return { base, send, saved };
}

test('health reports ok', async (t) => {
  const { base } = await start(t);
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('a valid message is saved and announced', async (t) => {
  const mails: unknown[] = [];
  const { send, saved } = await start(t, { notify: async (m) => void mails.push(m) });
  const res = await send(valid);
  assert.equal(res.status, 202);
  assert.equal((await res.json()).emailed, true);
  assert.equal(saved.length, 1);
  assert.deepEqual(mails, [valid]);
});

test('invalid input gets field errors and is not saved', async (t) => {
  const { send, saved } = await start(t);
  const res = await send({ name: 'A\r\nBcc: x@example.com', email: 'nope', message: 'short' });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys((await res.json()).fields).sort(), ['email', 'message', 'name']);
  assert.equal((await send('{broken')).status, 400);
  assert.equal(saved.length, 0);
});

test('without SMTP the reply says no email was sent', async (t) => {
  const { send, saved } = await start(t);
  assert.equal((await (await send(valid)).json()).emailed, false);
  assert.equal(saved.length, 1);
});

test('honeypot submissions are dropped', async (t) => {
  const { send, saved } = await start(t);
  assert.equal((await send({ ...valid, company: 'Bot Inc' })).status, 202);
  assert.equal(saved.length, 0);
});

test('a failing mail server does not lose the message', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { send, saved } = await start(t, { notify: async () => { throw new Error('smtp down'); } });
  const res = await send(valid);
  assert.equal(res.status, 202);
  assert.equal((await res.json()).emailed, false);
  assert.equal(saved.length, 1);
});

test('a failing save is reported to the visitor', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { send } = await start(t, { save: async () => { throw new Error('disk full'); } });
  assert.equal((await send(valid)).status, 500);
});

test('the sixth message in a window is refused, per client address', async (t) => {
  const { send } = await start(t);
  for (let i = 0; i < 5; i++) assert.equal((await send(valid)).status, 202);
  assert.equal((await send(valid)).status, 429);
  assert.equal((await send(valid, { 'X-Forwarded-For': '203.0.113.9' })).status, 202);
});
