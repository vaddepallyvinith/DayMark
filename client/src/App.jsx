import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Circle, CircleHelp, Leaf, Search, Sparkles } from 'lucide-react';
import { tasksApi } from './api.js';
import TaskComposer from './components/TaskComposer.jsx';
import TaskRow from './components/TaskRow.jsx';

const filters = ['All tasks', 'To do', 'Completed'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All tasks');
  const [category, setCategory] = useState('Every category');
  const [search, setSearch] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [busy, setBusy] = useState(false);

  // Load tasks whenever the app is opened or after a task changes.
  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const result = await tasksApi.list();
      setTasks(result.tasks);
      setError('');
    } catch (issue) {
      setError(issue.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Calculate totals for the sidebar and progress indicator.
  const counts = useMemo(() => ({
    all: tasks.length,
    active: tasks.filter((task) => !task.completed).length,
    completed: tasks.filter((task) => task.completed).length,
  }), [tasks]);

  // Apply status, category, and text filters together.
  const visibleTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        filter === 'All tasks'
        || (filter === 'To do' && !task.completed)
        || (filter === 'Completed' && task.completed);

      const matchesCategory =
        category === 'Every category'
        || task.category === category;

      const searchableText = `${task.title} ${task.notes} ${task.category}`.toLowerCase();
      const matchesSearch = !searchText || searchableText.includes(searchText);

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [tasks, filter, category, search]);

  const today = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  // Every create, edit, complete, or delete action uses this busy/error wrapper.
  async function mutate(action) {
    setBusy(true);
    setError('');

    try {
      await action();
      await refresh();
    } catch (issue) {
      setError(issue.message);
      throw issue;
    } finally {
      setBusy(false);
    }
  }

  async function createTask(payload) {
    await mutate(async () => {
      await tasksApi.create(payload);
    });
  }

  async function updateTask(id, payload) {
    await mutate(async () => {
      await tasksApi.update(id, payload);
      setEditingTask(null);
    });
  }

  async function toggleTask(task) {
    try {
      await mutate(async () => {
        await tasksApi.update(task._id, { completed: !task.completed });
      });
    } catch {
      // mutate() already displays the API error in the page banner.
    }
  }

  async function deleteTask(task) {
    const confirmed = window.confirm(`Delete “${task.title}”? This can’t be undone.`);
    if (!confirmed) return;

    try {
      await mutate(async () => {
        await tasksApi.remove(task._id);
      });
    } catch {
      // mutate() already displays the API error in the page banner.
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="Daymark home"><span className="brand-mark"><Leaf size={19} /></span><span>daymark<span className="brand-period">.</span></span></a>
        <div className="sidebar-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Task filters">
          {filters.map((item) => <button key={item} type="button" className={`nav-item ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)}><span className="nav-symbol">{item === 'Completed' ? <Check size={16} /> : item === 'To do' ? <Circle size={15} /> : <Sparkles size={16} />}</span>{item}<span className="nav-count">{item === 'All tasks' ? counts.all : item === 'To do' ? counts.active : counts.completed}</span></button>)}
        </nav>
        <div className="sidebar-note"><span className="note-sparkle"><Sparkles size={15} /></span><p className="eyebrow">A gentle reminder</p><p>You don’t have to do it all. Just the next thing.</p></div>
        <div className="sidebar-footer"><span className="avatar">D</span><div><strong>Your workspace</strong><small>Personal planner</small></div><button aria-label="About Daymark" title="About Daymark"><CircleHelp size={17} /></button></div>
      </aside>

      <main id="top" className="main-content">
        <header className="topbar"><div className="breadcrumb">Your space <span>/</span> <strong>My day</strong></div><div className="topbar-date">{today}</div></header>
        <div className="page-content">
          <section className="welcome-row"><div><p className="eyebrow date-eyebrow">{today.toUpperCase()}</p><h1>Make room for<br /><em>what matters.</em></h1><p className="welcome-copy">A clearer mind starts with a little clarity.</p></div><div className="welcome-art" aria-hidden="true"><div className="sun"></div><div className="hill hill-back"></div><div className="hill hill-front"></div><span className="art-star star-one">✳</span><span className="art-star star-two">✳</span></div></section>
          <section className="progress-card"><div className="progress-copy"><span className="progress-icon"><Sparkles size={16} /></span><div><strong>{counts.active === 0 ? 'A fresh page.' : `${counts.active} ${counts.active === 1 ? 'thing' : 'things'} on your plate.`}</strong><p>{counts.completed > 0 ? `You’ve already wrapped up ${counts.completed} ${counts.completed === 1 ? 'task' : 'tasks'}. Nice work.` : 'One step at a time is still moving forward.'}</p></div></div><div className="progress-track" aria-label={`${counts.completed} of ${counts.all} tasks completed`}><span style={{ width: `${counts.all ? (counts.completed / counts.all) * 100 : 0}%` }} /></div><div className="progress-numbers"><span>DAILY MOMENTUM</span><strong>{counts.all ? Math.round((counts.completed / counts.all) * 100) : 0}%</strong></div></section>

          <TaskComposer onCreate={createTask} editingTask={editingTask} onUpdate={updateTask} onCancelEdit={() => setEditingTask(null)} busy={busy} />

          <section className="tasks-section">
            <div className="section-heading"><div><p className="eyebrow">YOUR LIST</p><h2>{filter === 'To do' ? 'Still to do' : filter === 'Completed' ? 'Look what you did' : 'The little things'}</h2></div><span className="task-total">{visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}</span></div>
            <div className="list-toolbar"><div className="filter-tabs" role="tablist" aria-label="Filter tasks">{filters.map((item) => <button key={item} role="tab" aria-selected={filter === item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="list-tools"><label className="search-box"><Search size={15} /><span className="sr-only">Search tasks</span><input placeholder="Find a task…" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="category-select"><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>Every category</option>{['Personal', 'Work', 'Health', 'Learning', 'Other'].map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label></div></div>
            {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={refresh}>Try again</button></div>}
            {loading ? <div className="loading-state"><span className="spinner" />Gathering your thoughts…</div> : visibleTasks.length ? <div className="task-list">{visibleTasks.map((task) => <TaskRow key={task._id} task={task} onToggle={toggleTask} onEdit={setEditingTask} onDelete={deleteTask} />)}</div> : <div className="empty-state"><span className="empty-icon"><Leaf size={23} /></span><h3>{search ? 'Nothing found just yet.' : filter === 'Completed' ? 'Your next little win is waiting.' : 'A little breathing room.'}</h3><p>{search ? 'Try another word or clear your search.' : 'Add a task above when something comes to mind.'}</p></div>}
          </section>
          <footer className="page-footer"><span>Made for a more mindful day <span className="footer-heart">✳</span></span><span>Small steps count.</span></footer>
        </div>
      </main>
    </div>
  );
}
