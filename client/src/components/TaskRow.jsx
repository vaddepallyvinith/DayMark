import { CalendarDays, Check, Circle, Pencil, Trash2 } from 'lucide-react';

// Turn a stored date into a short label for the task card.
function dueLabel(dateValue) {
  if (!dateValue) return null;

  const date = new Date(`${dateValue.slice(0, 10)}T00:00:00`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.getTime() === today.getTime()) {
    return 'Today';
  }

  if (date.getTime() === tomorrow.getTime()) {
    return 'Tomorrow';
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export default function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const due = dueLabel(task.dueDate);

  // A task is overdue only when it has a due date and is not completed.
  const overdue = Boolean(
    due
    && !task.completed
    && new Date(`${task.dueDate.slice(0, 10)}T00:00:00`) < new Date(
      new Date().setHours(0, 0, 0, 0),
    ),
  );

  return (
    <article className={`task-row ${task.completed ? 'is-complete' : ''}`}>
      <button className="complete-button" type="button" onClick={() => onToggle(task)} aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}>
        {task.completed ? <span className="checked"><Check size={14} /></span> : <Circle size={21} strokeWidth={1.6} />}
      </button>
      <div className="task-copy">
        <h3>{task.title}</h3>
        {task.notes && <p className="task-notes">{task.notes}</p>}
        <div className="task-meta">
          <span className={`category-tag category-${task.category.toLowerCase()}`}>{task.category}</span>
          <span className={`priority-dot priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
          {due && <span className={`due-label ${overdue ? 'overdue' : ''}`}><CalendarDays size={13} />{overdue ? 'Overdue' : due}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button type="button" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><Pencil size={16} /></button>
        <button type="button" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}><Trash2 size={16} /></button>
      </div>
    </article>
  );
}
