// Tests d'API : serveur Express réel sur une vraie base MongoDB.
// Base : MONGO_URI si défini, sinon une base de test locale. JWT_SECRET : variable d'environnement ou backend/.env.
process.env.MONGO_URI ??= 'mongodb://localhost:27017/taskmanager-test';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const app = require('../server');

const PASSWORD = 'password123';
const suffix = Date.now().toString(36); // noms uniques : les tests peuvent être relancés sur la même base
let server;
let baseUrl;

const request = (method, path, { body, token } = {}) =>
  fetch(baseUrl + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { 'x-auth-token': token }) },
    body: body && JSON.stringify(body),
  });

/** Inscrit un utilisateur et renvoie son jeton. */
const register = async (name) => {
  const res = await request('POST', '/auth/register', {
    body: { username: `${name}_${suffix}`, password: PASSWORD },
  });
  assert.strictEqual(res.status, 200);
  return (await res.json()).token;
};

before(async () => {
  await mongoose.connection.asPromise();
  server = app.listen(0);
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
});

test('GET /api/health répond 200 quand MongoDB est connecté', async () => {
  const res = await request('GET', '/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok', db: 'up' });
});

test('inscription puis connexion', async () => {
  await register('alice');
  const res = await request('POST', '/auth/login', {
    body: { username: `alice_${suffix}`, password: PASSWORD },
  });
  assert.strictEqual(res.status, 200);
  assert.ok((await res.json()).token);
});

test('un titre vide est refusé (400)', async () => {
  const token = await register('carol');
  const res = await request('POST', '/tasks', { body: { title: '   ' }, token });
  assert.strictEqual(res.status, 400);
});

test("IDOR : bob ne peut pas supprimer la tâche d'alice (404)", async () => {
  const alice = await register('alice2');
  const bob = await register('bob');
  const task = await (
    await request('POST', '/tasks', { body: { title: 'privée' }, token: alice })
  ).json();

  const res = await request('DELETE', `/tasks/${task._id}`, { token: bob });
  assert.strictEqual(res.status, 404);

  const aliceTasks = await (await request('GET', '/tasks', { token: alice })).json();
  assert.ok(aliceTasks.some((t) => t._id === task._id));
});
