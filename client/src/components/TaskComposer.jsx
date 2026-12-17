import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, Plus } from 'lucide-react';

// The initial values used when the composer is ready to add a new task.
const emptyTask = {
  title: '',
  notes: '',
  category: 'Personal',
  priority: 'Medium',
  dueDate: '',
};

const categories = ['Personal', 'Work', 'Health', 'Learning', 'Other'];
const priorities = ['Low', 'Medium', 'High'];

export default function TaskComposer({ onCreate, editingTask, onUpdate, onCancelEdit, busy }) {
  const [form, setForm] = useState(emptyTask);
  const [error, setError] = useState('');
  const isEditing = Boolean(editingTask);

  // When a task is selected for editing, copy its values into this form.
  // When editing ends, reset the form so it is ready to create a task.
  useEffect(() => {
    setError('');

    if (editingTask) {
      setForm({
        title: editingTask.title,
        notes: editingTask.notes || '',
        category: editingTask.category,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : '',
      });
    } else {
      setForm(emptyTask);
    }
  }, [editingTask]);

  // Update one field without replacing values from the other fields.
  function changeField(field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  async function submitTask(event) {
    event.preventDefault();

    const cleanTitle = form.title.trim();
    if (!cleanTitle) {
      setError('Give this task a name first.');
      return;
    }

    setError('');

    const payload = {
      ...form,
      title: cleanTitle,
      dueDate: form.dueDate || null,
    };

    try {
      if (isEditing) {
        await onUpdate(editingTask._id, payload);
      } else {
        await onCreate(payload);
      }

      setForm(emptyTask);
    } catch (issue) {
      setError(issue.message);
    }
  }

  return (
    <form className="composer" onSubmit={submitTask}>
      <div className="composer-heading">
        <div className="composer-icon"><Plus size={18} /></div>
        <div><p className="eyebrow">A little progress adds up</p><h2>{isEditing ? 'Shape this task' : 'What’s on your mind?'}</h2></div>
      </div>
      <label className="sr-only" htmlFor="task-title">Task title</label>
      <input id="task-title" className="title-input" autoComplete="off" placeholder="Add a task to your day…" value={form.title} onChange={(event) => changeField('title', event.target.value)} maxLength={120} />
      <label className="sr-only" htmlFor="task-notes">Notes</label>
      <textarea id="task-notes" className="notes-input" placeholder="A note to future you (optional)" rows="2" maxLength={500} value={form.notes} onChange={(event) => changeField('notes', event.target.value)} />
      <div className="composer-controls">
        <label className="select-wrap"><span className="sr-only">Category</span><select value={form.category} onChange={(event) => changeField('category', event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="select-wrap"><span className="sr-only">Priority</span><select value={form.priority} onChange={(event) => changeField('priority', event.target.value)}>{priorities.map((item) => <option key={item}>{item} priority</option>)}</select></label>
        <label className="date-wrap"><CalendarDays size={15} /><span className="sr-only">Due date</span><input type="date" value={form.dueDate} onChange={(event) => changeField('dueDate', event.target.value)} /></label>
        <div className="composer-actions">
          {isEditing && <button className="text-button" type="button" onClick={onCancelEdit}>Cancel</button>}
          <button className="add-button" type="submit" disabled={busy}>{busy ? 'Saving…' : isEditing ? 'Save changes' : 'Add task'} <ArrowUpRight size={16} /></button>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
