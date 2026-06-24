import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Plus, Calendar, CheckCircle2, Clock, ListTodo, Trash2 } from 'lucide-react';
import { Card, CardHeader, Spinner, Badge, Button, Modal, Field, Input, Select, ProgressBar, EmptyState, Avatar } from '../components/ui';
import { formatCurrency, formatDateShort, daysUntil } from '../lib/format';
import type { Project, Task, Client, TeamMember } from '../lib/types';

const taskStatuses = [
  { key: 'todo', label: 'To Do', color: 'gray', icon: ListTodo },
  { key: 'in_progress', label: 'In Progress', color: 'blue', icon: Clock },
  { key: 'done', label: 'Done', color: 'emerald', icon: CheckCircle2 },
];

const projectStatusColors: Record<string, string> = { planning: 'gray', in_progress: 'blue', on_hold: 'amber', completed: 'emerald', cancelled: 'red' };
const taskStatusText: Record<string, string> = { gray: 'text-zinc-400', blue: 'text-blue-400', emerald: 'text-emerald-400' };

export default function Projects() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [taskForm, setTaskForm] = useState({ project_id: '', title: '', assignee: '', priority: 'medium', due_date: '', status: 'todo' });
  const [projectForm, setProjectForm] = useState({ client_id: '', name: '', status: 'planning', progress: '0', start_date: '', end_date: '', budget: '', team_lead: '', description: '' });

  useEffect(() => {
    Promise.all([
      apiFetch('/api/projects').then(r => r.json()).catch(() => []),
      apiFetch('/api/tasks').then(r => r.json()).catch(() => []),
      apiFetch('/api/clients').then(r => r.json()).catch(() => []),
      apiFetch('/api/team').then(r => r.json()).catch(() => []),
    ]).then(([p, t, c, tm]) => {
      setProjects(Array.isArray(p) ? p : []);
      setTasks(Array.isArray(t) ? t : []);
      setClients(Array.isArray(c) ? c : []);
      setTeam(Array.isArray(tm) ? tm : []);
    }).finally(() => setLoading(false));
  }, []);

  const reload = () => {
    Promise.all([
      apiFetch('/api/projects').then(r => r.json()).catch(() => []),
      apiFetch('/api/tasks').then(r => r.json()).catch(() => []),
      apiFetch('/api/clients').then(r => r.json()).catch(() => []),
      apiFetch('/api/team').then(r => r.json()).catch(() => []),
    ]).then(([p, t, c, tm]) => {
      setProjects(Array.isArray(p) ? p : []);
      setTasks(Array.isArray(t) ? t : []);
      setClients(Array.isArray(c) ? c : []);
      setTeam(Array.isArray(tm) ? tm : []);
    });
  };

  const addTask = async () => {
    await apiFetch('/api/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...taskForm, project_id: Number(taskForm.project_id) }),
    });
    setShowAddTask(false);
    setTaskForm({ project_id: '', title: '', assignee: '', priority: 'medium', due_date: '', status: 'todo' });
    reload();
  };

  const addProject = async () => {
    await apiFetch('/api/projects', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...projectForm, client_id: Number(projectForm.client_id), progress: Number(projectForm.progress), budget: Number(projectForm.budget) }),
    });
    setShowAddProject(false);
    setProjectForm({ client_id: '', name: '', status: 'planning', progress: '0', start_date: '', end_date: '', budget: '', team_lead: '', description: '' });
    reload();
  };

  const moveTask = async (id: number, status: string) => {
    await apiFetch('/api/tasks', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    reload();
  };

  const deleteTask = async (id: number, title: string) => {
    if (!window.confirm(`Delete task "${title}"?`)) return;
    await apiFetch('/api/tasks', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    reload();
  };

  const deleteProject = async (id: number, name: string) => {
    if (!window.confirm(`Delete project "${name}"? This will also remove its tasks.`)) return;
    await apiFetch('/api/projects', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    reload();
  };

  if (loading) return <Spinner />;

  const filteredTasks = filterAssignee === 'all' ? tasks : tasks.filter(t => t.assignee === filterAssignee);
  const allAssignees = [...new Set(tasks.map(t => t.assignee))].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Projects Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#a1a1aa] uppercase tracking-wider">Projects</h2>
          <Button size="sm" onClick={() => setShowAddProject(true)}><Plus size={14} /> New Project</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Card key={p.id} className="p-5 group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#fafafa]">{p.name}</p>
                  <p className="text-xs text-[#71717a] mt-0.5">{p.clients?.company || '—'}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Badge color={projectStatusColors[p.status] || 'gray'}>{p.status.replace('_', ' ')}</Badge>
                  <button
                    onClick={() => deleteProject(p.id, p.name)}
                    className="ml-1 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-[#52525b] hover:text-red-400 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-[#71717a]">Progress</span>
                  <span className="text-xs font-medium text-[#fafafa]">{p.progress}%</span>
                </div>
                <ProgressBar value={p.progress} color={p.progress >= 75 ? 'emerald' : p.progress >= 40 ? 'blue' : 'amber'} />
              </div>
              <div className="flex items-center justify-between text-xs text-[#52525b]">
                <span className="flex items-center gap-1"><Calendar size={12} /> {formatDateShort(p.end_date)}</span>
                <span>{formatCurrency(p.budget)}</span>
              </div>
            </Card>
          ))}
          {projects.length === 0 && <div className="col-span-3 text-center py-8 text-sm text-[#52525b]">No projects yet</div>}
        </div>
      </div>

      {/* Task Board */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#a1a1aa] uppercase tracking-wider">Task Board</h2>
          <div className="flex items-center gap-3">
            <Select value={filterAssignee} onChange={setFilterAssignee} options={[
              { value: 'all', label: 'All members' },
              ...allAssignees.map(a => ({ value: a, label: a })),
            ]} />
            <Button size="sm" onClick={() => setShowAddTask(true)}><Plus size={14} /> Task</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {taskStatuses.map((status) => {
            const statusTasks = filteredTasks.filter(t => t.status === status.key);
            return (
              <div key={status.key} className="bg-[#0c0c0e] border border-[#1e1e22] rounded-xl p-3">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <status.icon size={14} className={taskStatusText[status.color] || 'text-zinc-400'} />
                    <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">{status.label}</span>
                  </div>
                  <span className="text-xs text-[#52525b]">{statusTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {statusTasks.map((t) => (
                    <Card key={t.id} className="p-3 hover:border-[#3f3f46] transition-colors group">
                      <div className="flex items-start justify-between gap-1 mb-2">
                        <p className="text-sm text-[#fafafa] flex-1">{t.title}</p>
                        <button
                          onClick={() => deleteTask(t.id, t.title)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-red-500/10 text-[#52525b] hover:text-red-400 transition-all shrink-0"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                      <p className="text-xs text-[#52525b] mb-2">{t.projects?.name || '—'}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar name={t.assignee || 'Unassigned'} size="sm" />
                          <span className="text-xs text-[#71717a]">{t.assignee || 'Unassigned'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {t.priority === 'high' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                          {t.priority === 'medium' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                          <span className="text-xs text-[#52525b]">{daysUntil(t.due_date) < 0 ? 'Overdue' : `${daysUntil(t.due_date)}d`}</span>
                        </div>
                      </div>
                      {status.key !== 'done' && (
                        <div className="mt-2 pt-2 border-t border-[#1e1e22]">
                          <select
                            value={t.status}
                            onChange={(e) => moveTask(t.id, e.target.value)}
                            className="bg-transparent text-xs text-[#71717a] focus:outline-none cursor-pointer w-full"
                          >
                            {taskStatuses.map(s => <option key={s.key} value={s.key} className="bg-[#131316]">Move to: {s.label}</option>)}
                          </select>
                        </div>
                      )}
                    </Card>
                  ))}
                  {statusTasks.length === 0 && <div className="text-center py-6 text-xs text-[#3f3f46]">No tasks</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="New Task">
        <div className="space-y-4">
          <Field label="Project">
            <Select value={taskForm.project_id} onChange={v => setTaskForm({ ...taskForm, project_id: v })} options={[
              { value: '', label: 'Select project...' },
              ...projects.map(p => ({ value: String(p.id), label: p.name })),
            ]} />
          </Field>
          <Field label="Task Title">
            <Input value={taskForm.title} onChange={v => setTaskForm({ ...taskForm, title: v })} placeholder="Design landing page mockup" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Assignee">
              <Select value={taskForm.assignee} onChange={v => setTaskForm({ ...taskForm, assignee: v })} options={[
                { value: '', label: 'Select...' },
                ...team.map(t => ({ value: t.name, label: t.name })),
              ]} />
            </Field>
            <Field label="Priority">
              <Select value={taskForm.priority} onChange={v => setTaskForm({ ...taskForm, priority: v })} options={[
                { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' },
              ]} />
            </Field>
          </div>
          <Field label="Due Date">
            <Input type="date" value={taskForm.due_date} onChange={v => setTaskForm({ ...taskForm, due_date: v })} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAddTask(false)}>Cancel</Button>
            <Button onClick={addTask}>Create Task</Button>
          </div>
        </div>
      </Modal>

      {/* Add Project Modal */}
      <Modal open={showAddProject} onClose={() => setShowAddProject(false)} title="New Project">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Project Name">
              <Input value={projectForm.name} onChange={v => setProjectForm({ ...projectForm, name: v })} placeholder="Website Redesign" />
            </Field>
            <Field label="Client">
              <Select value={projectForm.client_id} onChange={v => setProjectForm({ ...projectForm, client_id: v })} options={[
                { value: '', label: 'Select client...' },
                ...clients.map(c => ({ value: String(c.id), label: c.company })),
              ]} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <Select value={projectForm.status} onChange={v => setProjectForm({ ...projectForm, status: v })} options={[
                { value: 'planning', label: 'Planning' }, { value: 'in_progress', label: 'In Progress' },
                { value: 'on_hold', label: 'On Hold' }, { value: 'completed', label: 'Completed' },
              ]} />
            </Field>
            <Field label="Budget">
              <Input type="number" value={projectForm.budget} onChange={v => setProjectForm({ ...projectForm, budget: v })} placeholder="50000" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Date">
              <Input type="date" value={projectForm.start_date} onChange={v => setProjectForm({ ...projectForm, start_date: v })} />
            </Field>
            <Field label="End Date">
              <Input type="date" value={projectForm.end_date} onChange={v => setProjectForm({ ...projectForm, end_date: v })} />
            </Field>
          </div>
          <Field label="Team Lead">
            <Select value={projectForm.team_lead} onChange={v => setProjectForm({ ...projectForm, team_lead: v })} options={[
              { value: '', label: 'Select...' },
              ...team.map(t => ({ value: t.name, label: t.name })),
            ]} />
          </Field>
          <Field label="Description">
            <Input value={projectForm.description} onChange={v => setProjectForm({ ...projectForm, description: v })} placeholder="Project overview..." />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAddProject(false)}>Cancel</Button>
            <Button onClick={addProject}>Create Project</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
