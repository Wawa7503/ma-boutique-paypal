import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Clock, Copy, Check } from 'lucide-react';
import { Card, CardHeader, Spinner, Badge, Button, Select, ProgressBar, EmptyState } from '../components/ui';
import { formatCurrency, formatDate } from '../lib/format';
import type { Project, Task, Client } from '../lib/types';

export default function Portal() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/projects').then(r => r.json()).catch(() => []),
      apiFetch('/api/tasks').then(r => r.json()).catch(() => []),
      apiFetch('/api/clients').then(r => r.json()).catch(() => []),
    ]).then(([p, t, c]) => {
      const pa = Array.isArray(p) ? p : [];
      setProjects(pa);
      setTasks(Array.isArray(t) ? t : []);
      setClients(Array.isArray(c) ? c : []);
      if (pa.length > 0) setSelectedProjectId(String(pa[0].id));
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner />;

  const project = projects.find(p => String(p.id) === selectedProjectId);
  const client = project ? clients.find(c => c.id === project.client_id) : null;
  const projectTasks = tasks.filter(t => t.project_id === Number(selectedProjectId));
  const milestones = projectTasks.filter(t => t.priority === 'high');
  const completedTasks = projectTasks.filter(t => t.status === 'done');
  const progress = projectTasks.length > 0 ? (completedTasks.length / projectTasks.length) * 100 : (project?.progress || 0);

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/portal?project=${selectedProjectId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusColors: Record<string, string> = { planning: 'gray', in_progress: 'blue', on_hold: 'amber', completed: 'emerald', cancelled: 'red' };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#fafafa]">Client Portal Template</h2>
          <p className="text-sm text-[#71717a] mt-0.5">Read-only project view — share with clients</p>
        </div>
        <Button variant="secondary" onClick={copyLink}>
          {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
          {copied ? 'Link Copied' : 'Share Portal'}
        </Button>
      </div>

      <Card className="p-4">
        <Select value={selectedProjectId} onChange={setSelectedProjectId} className="w-full" options={
          projects.map(p => ({ value: String(p.id), label: `${p.name} — ${p.clients?.company || ''}` }))
        } />
      </Card>

      {project && (
        <>
          {/* Project Header */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-[#fafafa] tracking-tight">{project.name}</h3>
                <p className="text-sm text-[#71717a] mt-1">{client?.company || '—'}</p>
              </div>
              <Badge color={statusColors[project.status] || 'gray'}>{project.status.replace('_', ' ')}</Badge>
            </div>
            <p className="text-sm text-[#a1a1aa] mb-5">{project.description || 'No project description provided.'}</p>
            <div className="grid grid-cols-3 gap-4">
              <div><p className="text-xs text-[#71717a] mb-1">Start Date</p><p className="text-sm font-medium text-[#fafafa]">{formatDate(project.start_date)}</p></div>
              <div><p className="text-xs text-[#71717a] mb-1">Target Delivery</p><p className="text-sm font-medium text-[#fafafa]">{formatDate(project.end_date)}</p></div>
              <div><p className="text-xs text-[#71717a] mb-1">Project Lead</p><p className="text-sm font-medium text-[#fafafa]">{project.team_lead || '—'}</p></div>
            </div>
          </Card>

          {/* Progress */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-[#fafafa]">Overall Progress</h4>
              <span className="text-2xl font-bold text-emerald-400">{Math.round(progress)}%</span>
            </div>
            <ProgressBar value={progress} color="emerald" />
            <div className="grid grid-cols-3 gap-4 mt-5">
              <div className="text-center"><p className="text-2xl font-bold text-[#fafafa]">{projectTasks.length}</p><p className="text-xs text-[#71717a] mt-1">Total Tasks</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-blue-400">{projectTasks.filter(t => t.status === 'in_progress').length}</p><p className="text-xs text-[#71717a] mt-1">In Progress</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-emerald-400">{completedTasks.length}</p><p className="text-xs text-[#71717a] mt-1">Completed</p></div>
            </div>
          </Card>

          {/* Milestones / Timeline */}
          <Card>
            <CardHeader title="Project Timeline" subtitle="Key milestones and deliverables" />
            <div className="p-5">
              {projectTasks.length === 0 ? (
                <EmptyState icon={<Clock size={32} />} title="No milestones yet" subtitle="Tasks will appear here as they're created" />
              ) : (
                <div className="space-y-1">
                  {projectTasks.map((task, i) => (
                    <div key={task.id} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        {task.status === 'done' ? (
                          <CheckCircle2 size={18} className="text-emerald-400" />
                        ) : task.status === 'in_progress' ? (
                          <Clock size={18} className="text-blue-400" />
                        ) : (
                          <Circle size={18} className="text-[#3f3f46]" />
                        )}
                        {i < projectTasks.length - 1 && <div className="w-px h-8 bg-[#27272a] mt-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className={`text-sm ${task.status === 'done' ? 'text-[#71717a] line-through' : 'text-[#fafafa]'}`}>{task.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-[#52525b]">Due {formatDate(task.due_date)}</span>
                          {task.assignee && <span className="text-xs text-[#52525b]">· {task.assignee}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Budget summary (client-facing) */}
          <Card className="p-6">
            <h4 className="text-sm font-semibold text-[#fafafa] mb-3">Project Budget</h4>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#71717a]">Contracted Value</span>
              <span className="text-xl font-bold text-[#fafafa]">{formatCurrency(project.budget)}</span>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
