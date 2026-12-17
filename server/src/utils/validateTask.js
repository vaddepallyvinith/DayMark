// These are the only field values and task fields accepted by the API.
const categories = new Set([
  'Personal',
  'Work',
  'Health',
  'Learning',
  'Other',
]);

const priorities = new Set(['Low', 'Medium', 'High']);

const editableFields = new Set([
  'title',
  'notes',
  'category',
  'priority',
  'dueDate',
  'completed',
]);

// Validate a create request or a partial update request.
// Create requests require a title. Updates may change only the fields supplied.
export function validateTaskInput(input, { partial = false } = {}) {
  const errors = {};
  const value = {};

  // A request body must be a JSON object, not text, null, or an array.
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      errors: { body: 'A JSON object is required.' },
      value,
    };
  }

  // Unknown fields are rejected so callers cannot change fields outside this list.
  for (const key of Object.keys(input)) {
    if (!editableFields.has(key)) {
      errors[key] = 'This field cannot be changed.';
    }
  }

  // A title is required for creation, but optional for partial updates.
  if (!partial || Object.hasOwn(input, 'title')) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      errors.title = 'Add a task title.';
    } else if (input.title.trim().length > 120) {
      errors.title = 'Keep the title under 120 characters.';
    } else {
      value.title = input.title.trim();
    }
  }

  if (Object.hasOwn(input, 'notes')) {
    if (typeof input.notes !== 'string' || input.notes.length > 500) {
      errors.notes = 'Notes must be 500 characters or fewer.';
    } else {
      value.notes = input.notes.trim();
    }
  }

  if (Object.hasOwn(input, 'category')) {
    if (!categories.has(input.category)) {
      errors.category = 'Choose a valid category.';
    } else {
      value.category = input.category;
    }
  }

  if (Object.hasOwn(input, 'priority')) {
    if (!priorities.has(input.priority)) {
      errors.priority = 'Choose a valid priority.';
    } else {
      value.priority = input.priority;
    }
  }

  if (Object.hasOwn(input, 'dueDate')) {
    if (input.dueDate === '' || input.dueDate === null) {
      value.dueDate = null;
    } else if (
      typeof input.dueDate !== 'string'
      || Number.isNaN(Date.parse(input.dueDate))
    ) {
      errors.dueDate = 'Enter a valid due date.';
    } else {
      value.dueDate = new Date(input.dueDate);
    }
  }

  if (Object.hasOwn(input, 'completed')) {
    if (typeof input.completed !== 'boolean') {
      errors.completed = 'Completion must be true or false.';
    } else {
      value.completed = input.completed;
    }
  }

  // An update must contain at least one field.
  if (partial && Object.keys(input).length === 0) {
    errors.body = 'Provide at least one field to update.';
  }

  return { errors, value };
}
