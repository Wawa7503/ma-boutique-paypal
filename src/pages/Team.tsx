import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, Mail } from 'lucide-react';
import { Card, Spinner, Button, Modal, Field, Input, EmptyState, Avatar } from '../components/ui';
import type { TeamMember } from '../lib/types';

export default function Team() {
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [form, setForm] = useState({ name: '', role: '', email: '', capacity: '100' });

  const fetchData = async () => {
    try {
      const res = await apiFetch('/api/team');
      const data = await res.json();
      setTeam(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', role: '', email: '', capacity: '100' });
    setShowAdd(true);
  };

  const openEdit = (m: TeamMember) => {
    setEditing(m);
    setForm({ name: m.name, role: m.role || '', email: m.email || '', capacity: String(m.capacity ?? 100) });
    setShowAdd(true);
  };

  const save = async () => {
    const payload = { ...form, capacity: Number(form.capacity) };
    if (editing) {
      await apiFetch('/api/team', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editing.id, ...payload }) });
    } else {
      await apiFetch('/api/team', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    }
    setShowAdd(false);
    fetchData();
  };

  const deleteMember = async (id: number, name: string) => {
    if (!window.confirm(`Remove ${name} from the team?`)) return;
    await apiFetch('/api/team', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const capacityColor = (cap: number) => {
    if (cap >= 80) return 'bg-red-500';
    if (cap >= 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          <Card className="px-5 py-3">
            <p className="text-xs text-[#71717a] mb-1">Team Size</p>
            <p className="text-xl font-bold text-[#fafafa]">{team.length}</p>
          </Card>
          <Card className="px-5 py-3">
            <p className="text-xs text-[#71717a] mb-1">Avg Capacity</p>
            <p className="text-xl font-bold text-[#fafafa]">
              {team.length > 0 ? Math.round(team.reduce((s, m) => s + (m.capacity || 0), 0) / team.length) : 0}%
            </p>
          </Card>
        </div>
        <Button onClick={openAdd}><Plus size={15} /> Add Member</Button>
      </div>

      {team.length === 0 ? (
        <Card><EmptyState icon={<Users size={32} />} title="No team members yet" subtitle="Add your first team member to get started" /></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {team.map((member) => (
            <Card key={member.id} className="p-5 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar name={member.name} size="lg" />
                  <div>
                    <p className="text-sm font-semibold text-[#fafafa]">{member.name}</p>
                    <p className="text-xs text-[#71717a] mt-0.5">{member.role || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(member)} className="p-1.5 rounded-lg hover:bg-[#27272a] text-[#71717a] hover:text-[#fafafa] transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => deleteMember(member.id, member.name)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#71717a] hover:text-red-400 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {member.email && (
                <div className="flex items-center gap-2 mb-4">
                  <Mail size={12} className="text-[#52525b]" />
                  <span className="text-xs text-[#71717a] truncate">{member.email}</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-[#71717a]">Workload</span>
                  <span className="text-xs font-medium text-[#fafafa]">{member.capacity ?? 100}%</span>
                </div>
                <div className="h-1.5 bg-[#1e1e22] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${capacityColor(member.capacity ?? 0)}`}
                    style={{ width: `${member.capacity ?? 0}%` }}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title={editing ? 'Edit Member' : 'Add Team Member'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name">
              <Input value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Alex Mercer" />
            </Field>
            <Field label="Role">
              <Input value={form.role} onChange={v => setForm({ ...form, role: v })} placeholder="Lead Designer" />
            </Field>
          </div>
          <Field label="Email">
            <Input type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="alex@agency.com" />
          </Field>
          <Field label="Current Workload (%)">
            <Input type="number" value={form.capacity} onChange={v => setForm({ ...form, capacity: v })} placeholder="75" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={save}>{editing ? 'Save Changes' : 'Add Member'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
