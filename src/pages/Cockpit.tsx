import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Bell, AlertTriangle, TrendingUp, ArrowRight, CheckCircle2, Plus } from 'lucide-react';
import { Card, CardHeader, Spinner, Badge, ProgressBar, Avatar, Button, Modal, Field, Input, Select } from '../components/ui';
import { formatCurrency, formatDateShort, daysUntil } from '../lib/format';
import { Link } from 'react-router-dom';
import type { Notification, Appointment, Task, Invoice, Deal, Project, Client } from '../lib/types';

export default function Cockpit() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [showAddMeeting, setShowAddMeeting] = useState(false);
  const [meetingForm, setMeetingForm] = useState({ client_id: '', title: '', date: '', time: '', location: '', attendees: '', notes: '' });

  const loadData = () => {
    Promise.all([
      apiFetch('/api/notifications').then(r => r.json()).catch(() => []),
      apiFetch('/api/appointments').then(r => r.json()).catch(() => []),
      apiFetch('/api/tasks').then(r => r.json()).catch(() => []),
      apiFetch('/api/invoices').then(r => r.json()).catch(() => []),
      apiFetch('/api/deals').then(r => r.json()).catch(() => []),
      apiFetch('/api/projects').then(r => r.json()).catch(() => []),
      apiFetch('/api/clients').then(r => r.json()).catch(() => []),
    ]).then(([n, a, t, i, d, p, c]) => {
      setNotifications(Array.isArray(n) ? n : []);
      const appts = Array.isArray(a) ? a : [];
      setAllAppointments(appts);
      setAppointments(appts.filter((x: Appointment) => daysUntil(x.date) >= 0).slice(0, 5));
      setTasks((Array.isArray(t) ? t : []).filter((x: Task) => x.status !== 'done').slice(0, 6));
      setInvoices(Array.isArray(i) ? i : []);
      setDeals(Array.isArray(d) ? d : []);
      setProjects(Array.isArray(p) ? p : []);
      setClients(Array.isArray(c) ? c : []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const addMeeting = async () => {
    await apiFetch('/api/appointments', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...meetingForm, client_id: meetingForm.client_id ? Number(meetingForm.client_id) : null }),
    });
    setShowAddMeeting(false);
    setMeetingForm({ client_id: '', title: '', date: '', time: '', location: '', attendees: '', notes: '' });
    loadData();
  };

  if (loading) return <Spinner />;

  const now = new Date();
  const monthInvoices = invoices.filter(i => new Date(i.issue_date).getMonth() === now.getMonth() && new Date(i.issue_date).getFullYear() === now.getFullYear());
  const monthRevenue = monthInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0);
  const pendingRevenue = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + Number(i.amount), 0);
  const overdueAmount = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.amount), 0);
  const pipelineValue = deals.filter(d => !['won', 'lost'].includes(d.stage)).reduce((s, d) => s + Number(d.value), 0);
  const activeProjects = projects.filter(p => p.status === 'in_progress').length;

  const kpis = [
    { label: 'Revenue (MTD)', value: formatCurrency(monthRevenue), icon: TrendingUp, color: 'emerald' },
    { label: 'Pending Invoices', value: formatCurrency(pendingRevenue), icon: AlertTriangle, color: 'amber' },
    { label: 'Overdue', value: formatCurrency(overdueAmount), icon: AlertTriangle, color: 'red' },
    { label: 'Pipeline Value', value: formatCurrency(pipelineValue), icon: TrendingUp, color: 'blue' },
  ];

  const notifIcons: Record<string, typeof Bell> = { info: Bell, warning: AlertTriangle, success: CheckCircle2 };
  const notifBg: Record<string, string> = { info: 'bg-blue-500/10', warning: 'bg-amber-500/10', success: 'bg-emerald-500/10' };
  const notifText: Record<string, string> = { info: 'text-blue-400', warning: 'text-amber-400', success: 'text-emerald-400' };
  const kpiBg: Record<string, string> = { emerald: 'bg-emerald-500/10', amber: 'bg-amber-500/10', red: 'bg-red-500/10', blue: 'bg-blue-500/10' };
  const kpiText: Record<string, string> = { emerald: 'text-emerald-400', amber: 'text-amber-400', red: 'text-red-400', blue: 'text-blue-400' };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#71717a]">{kpi.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpiBg[kpi.color] || 'bg-zinc-500/10'}`}>
                <kpi.icon size={15} className={kpiText[kpi.color] || 'text-zinc-400'} />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#fafafa] tracking-tight">{kpi.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Notifications"
            subtitle={`${notifications.filter(n => !n.read).length} unread`}
            action={<Link to="/" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">View all <ArrowRight size={12} /></Link>}
          />
          <div className="divide-y divide-[#1e1e22]">
            {notifications.slice(0, 5).map((n) => {
              const Icon = notifIcons[n.type] || Bell;
              return (
                <div key={n.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-[#131316] transition-colors">
                  <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center ${notifBg[n.type] || 'bg-zinc-500/10'} shrink-0`}>
                    <Icon size={13} className={notifText[n.type] || 'text-zinc-400'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#fafafa]">{n.title}</p>
                    <p className="text-xs text-[#71717a] mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-xs text-[#52525b] shrink-0">{formatDateShort(n.date)}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Upcoming Meetings" subtitle="Next 5 scheduled" action={<Button size="sm" onClick={() => setShowAddMeeting(true)}><Plus size={13} /> Meeting</Button>} />
          <div className="divide-y divide-[#1e1e22]">
            {appointments.length === 0 && <p className="px-5 py-8 text-sm text-[#71717a] text-center">No upcoming meetings</p>}
            {appointments.map((a) => {
              const d = daysUntil(a.date);
              return (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#1a1a1f] border border-[#27272a] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] text-[#71717a] uppercase">{new Date(a.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                    <span className="text-sm font-bold text-[#fafafa]">{new Date(a.date).getDate()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#fafafa] truncate">{a.title}</p>
                    <p className="text-xs text-[#71717a] truncate">{a.time} - {a.clients?.company || 'N/A'}</p>
                  </div>
                  {d === 0 ? <Badge color="emerald">Today</Badge> : d === 1 ? <Badge color="amber">Tomorrow</Badge> : <Badge color="gray">{d}d</Badge>}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Urgent Tasks"
            subtitle="Requires immediate attention"
            action={<Link to="/projects" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">Board <ArrowRight size={12} /></Link>}
          />
          <div className="divide-y divide-[#1e1e22]">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center gap-3 px-5 py-3">
                <div className={`w-2 h-2 rounded-full shrink-0 ${t.priority === 'high' ? 'bg-red-500' : t.priority === 'medium' ? 'bg-amber-500' : 'bg-zinc-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#fafafa] truncate">{t.title}</p>
                  <p className="text-xs text-[#71717a] truncate">{t.projects?.name || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar name={t.assignee} size="sm" />
                  <span className="text-xs text-[#52525b] hidden sm:inline">{daysUntil(t.due_date) < 0 ? 'Overdue' : `${daysUntil(t.due_date)}d left`}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Active Projects"
            subtitle={`${activeProjects} in progress`}
            action={<Link to="/projects" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">View all <ArrowRight size={12} /></Link>}
          />
          <div className="divide-y divide-[#1e1e22]">
            {projects.filter(p => p.status === 'in_progress').slice(0, 4).map((p) => (
              <div key={p.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-[#fafafa] truncate">{p.name}</p>
                  <span className="text-xs text-[#71717a]">{p.progress}%</span>
                </div>
                <ProgressBar value={p.progress} />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-[#52525b]">{p.clients?.company || 'N/A'}</span>
                  <span className="text-xs text-[#52525b]">Due {formatDateShort(p.end_date)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      {/* Add Meeting Modal */}
      <Modal open={showAddMeeting} onClose={() => setShowAddMeeting(false)} title="New Meeting">
        <div className="space-y-4">
          <Field label="Meeting Title">
            <Input value={meetingForm.title} onChange={v => setMeetingForm({ ...meetingForm, title: v })} placeholder="Project kickoff call" />
          </Field>
          <Field label="Client">
            <Select value={meetingForm.client_id} onChange={v => setMeetingForm({ ...meetingForm, client_id: v })} options={[
              { value: '', label: 'No specific client' },
              ...clients.map(c => ({ value: String(c.id), label: c.company })),
            ]} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Date">
              <Input type="date" value={meetingForm.date} onChange={v => setMeetingForm({ ...meetingForm, date: v })} />
            </Field>
            <Field label="Time">
              <Input value={meetingForm.time} onChange={v => setMeetingForm({ ...meetingForm, time: v })} placeholder="10:00 AM" />
            </Field>
          </div>
          <Field label="Location / Platform">
            <Input value={meetingForm.location} onChange={v => setMeetingForm({ ...meetingForm, location: v })} placeholder="Google Meet / Zoom / Office" />
          </Field>
          <Field label="Attendees">
            <Input value={meetingForm.attendees} onChange={v => setMeetingForm({ ...meetingForm, attendees: v })} placeholder="Alex Mercer, Client Name" />
          </Field>
          <Field label="Notes">
            <Input value={meetingForm.notes} onChange={v => setMeetingForm({ ...meetingForm, notes: v })} placeholder="Agenda or context..." />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAddMeeting(false)}>Cancel</Button>
            <Button onClick={addMeeting}>Schedule Meeting</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
