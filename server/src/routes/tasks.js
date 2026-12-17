import { Router } from 'express';
import Task from '../models/Task.js';
import { validateTaskInput } from '../utils/validateTask.js';

const router = Router();

const allowedFilters = new Set(['all', 'active', 'completed']);
const allowedCategories = new Set([
  'Personal',
  'Work',
  'Health',
  'Learning',
  'Other',
]);

// Return tasks. The optional status and category values narrow the results.
router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.status ?? 'all';

    if (!allowedFilters.has(filter)) {
      return res.status(400).json({
        error: 'Status must be all, active, or completed.',
      });
    }

    const query = {};

    if (filter === 'active') {
      query.completed = false;
    } else if (filter === 'completed') {
      query.completed = true;
    }

    if (typeof req.query.category === 'string') {
      if (!allowedCategories.has(req.query.category)) {
        return res.status(400).json({
          error: 'Choose a valid category.',
        });
      }

      query.category = req.query.category;
    }

    const tasks = await Task.find(query)
      .sort({ completed: 1, dueDate: 1, createdAt: -1 })
      .lean();

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

// Validate and create a new task.
router.post('/', async (req, res, next) => {
  const { errors, value } = validateTaskInput(req.body);

  if (Object.keys(errors).length) {
    return res.status(400).json({
      error: 'Please check the task details.',
      details: errors,
    });
  }

  try {
    const task = await Task.create(value);
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

// Update only the fields supplied in the request body.
router.patch('/:id', async (req, res, next) => {
  const { errors, value } = validateTaskInput(req.body, { partial: true });

  if (Object.keys(errors).length) {
    return res.status(400).json({
      error: 'Please check the task details.',
      details: errors,
    });
  }

  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      value,
      { new: true, runValidators: true },
    );

    if (!task) {
      return res.status(404).json({
        error: 'That task no longer exists.',
      });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
});

// Delete a task if it still exists.
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        error: 'That task no longer exists.',
      });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
