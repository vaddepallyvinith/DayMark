import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTaskInput } from '../src/utils/validateTask.js';

test('accepts a normalized valid task', () => {
  const result = validateTaskInput({ title: '  Plan the week  ', category: 'Work', priority: 'High', notes: '  Review goals  ', dueDate: '2027-01-03' });
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.title, 'Plan the week');
  assert.equal(result.value.notes, 'Review goals');
  assert.equal(result.value.dueDate.toISOString(), '2027-01-03T00:00:00.000Z');
});

test('rejects empty and overlong titles', () => {
  assert.equal(validateTaskInput({ title: '   ' }).errors.title, 'Add a task title.');
  assert.equal(validateTaskInput({ title: 'x'.repeat(121) }).errors.title, 'Keep the title under 120 characters.');
});

test('rejects unsupported field values and unknown properties', () => {
  const { errors } = validateTaskInput({ title: 'Task', category: 'Urgent', priority: 'Critical', completed: 'yes', owner: 'admin' });
  assert.ok(errors.category);
  assert.ok(errors.priority);
  assert.ok(errors.completed);
  assert.ok(errors.owner);
});

test('partial updates allow toggles but require a supplied field', () => {
  assert.deepEqual(validateTaskInput({ completed: true }, { partial: true }).value, { completed: true });
  assert.ok(validateTaskInput({}, { partial: true }).errors.body);
  assert.ok(validateTaskInput({ dueDate: 'not-a-date' }, { partial: true }).errors.dueDate);
});
