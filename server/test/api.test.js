import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import Task from '../src/models/Task.js';
import app from '../src/app.js';

let server;
let baseUrl;
let documents;
let sequence;

before(async () => {
  Task.find = (query = {}) => ({
    sort() {
      return { lean: async () => documents.filter((task) => Object.entries(query).every(([key, value]) => task[key] === value)) };
    },
  });
  Task.create = async (value) => {
    const task = { ...value, _id: String(++sequence), completed: value.completed ?? false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    documents.push(task);
    return task;
  };
  Task.findByIdAndUpdate = async (id, value) => {
    const task = documents.find((item) => item._id === id);
    if (!task) return null;
    Object.assign(task, value, { updatedAt: new Date().toISOString() });
    return task;
  };
  Task.findByIdAndDelete = async (id) => {
    const index = documents.findIndex((item) => item._id === id);
    return index === -1 ? null : documents.splice(index, 1)[0];
  };
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
beforeEach(() => { documents = []; sequence = 0; });

async function json(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  return { response, body: response.status === 204 ? null : await response.json() };
}

test('health endpoint reports ready', async () => {
  const { response, body } = await json('/health');
  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
});

test('task workflow supports create, list, update, filtering, and delete', async () => {
  const created = await json('/tasks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Write project brief', category: 'Work', priority: 'High' }) });
  assert.equal(created.response.status, 201);
  const id = created.body.task._id;

  const listed = await json('/tasks');
  assert.equal(listed.body.tasks.length, 1);
  const completed = await json(`/tasks/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ completed: true }) });
  assert.equal(completed.body.task.completed, true);

  const filtered = await json('/tasks?status=completed');
  assert.equal(filtered.body.tasks.length, 1);
  const removed = await json(`/tasks/${id}`, { method: 'DELETE' });
  assert.equal(removed.response.status, 204);
  assert.equal((await json('/tasks')).body.tasks.length, 0);
});

test('API returns useful validation and missing-record errors', async () => {
  const invalid = await json('/tasks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: '  ' }) });
  assert.equal(invalid.response.status, 400);
  assert.ok(invalid.body.details.title);

  const missing = await json('/tasks/missing-id', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ completed: true }) });
  assert.equal(missing.response.status, 404);
});
