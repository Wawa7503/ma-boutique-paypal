import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Plus, ChevronRight, Trash2 } from 'lucide-react';
import { Card, Spinner, Badge, Button, Modal, Field, Input, Select } from '../components/ui';
import { formatCurrency, formatDateShort } from '../lib/format';
import type { Deal, Client } from '../lib/types';

const stages = [
  { key: 'lead', label: 'Lead', color: 'gray' },
  { key: 'qualified', label: 'Qualified', color: 'blue' },
  { key: 'proposal', label: 'Proposal', color: 'purple' },
  { key: 'negotiation', label: 'Negotiation', color: 'amber' },
  { key: 'won', label: 'Won', color: 'emerald' },
  { key: 'lost', label: 'Lost', color: 'red' },
];

const stageDotColors: Record<string, string> = {
  gray: 'bg-zinc-500', blue: 'bg-blue-500', purple: 'bg-purple-500',
  amber: 'bg-amber-500', emerald: 'bg-emerald-500', red: 'bg-red-500',
};

export default function CRM() {
  const [loading, setLoading] = useState(true);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ client_id: '', title: '', value: '', stage: 'lead', owner: '', expected_close: '', notes: '' });

  const fetchData = async () => {
    try {
      const [dRes, cRes] = await Promise.all([apiFetch('/api/deals'), apiFetch('/api/clients')]);
      const d = await dRes.json();
      const c = await cRes.json();
      setDeals(Array.isArray(d) ? d : []);
      setClients(Array.isArray(c) ? c : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const addDeal = async () => {
    await apiFetch('/api/deals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, client_id: Number(form.client_id), value: Number(form.value) }),
    });
    setShowAdd(false);
    setForm({ client_id: '', title: '', value: '', stage: 'lead', owner: '', expected_close: '', notes: '' });
    fetchData();
  };

  const moveStage = async (id: number, stage: string) => {
    await apiFetch('/api/deals', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, stage }) });
    fetchData();
  };

  const deleteDeal = async (id: number, title: string) => {
    if (!window.confirm(`Delete deal "${title}"?`)) return;
    await apiFetch('/api/deals', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  if (loading) return <Spinner />;

  const totalValue = deals.filter(d => !['won', 'lost'].includes(d.stage)).reduce((s, d) => s + Number(d.value), 0);
  const wonValue = deals.filter(d => d.stage === 'won').reduce((s, d) => s + Number(d.value), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          <Card className="px-5 py-3"><p className="text-xs text-[#71717a] mb-1">Pipeline Value</p><p className="text-xl font-bold text-[#fafafa]">{formatCurrency(totalValue)}</p></Card>
          <Card className="px-5 py-3"><p className="text-xs text-[#71717a] mb-1">Won (Total)</p><p className="text-xl font-bold text-emerald-400">{formatCurrency(wonValue)}</p></Card>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={15} /> New Deal</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter(d => d.stage === stage.key);
          const stageValue = stageDeals.reduce((s, d) => s + Number(d.value), 0);
          return (
            <div key={stage.key} className="flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${stageDotColors[stage.color] || 'bg-zinc-500'}`} />
                  <span className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider">{stage.label}</span>
                </div>
                <span className="text-xs text-[#52525b]">{stageDeals.length}</span>
              </div>
              <p className="text-xs text-[#52525b] mb-3 px-1">{formatCurrency(stageValue)}</p>
              <div className="space-y-2 flex-1">
                {stageDeals.map((deal) => (
                  <Card key={deal.id} className="p-3 hover:border-[#3f3f46] transition-colors cursor-default group">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-[#fafafa] leading-tight flex-1">{deal.title}</p>
                      <button
                        onClick={() => deleteDeal(deal.id, deal.title)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-[#52525b] hover:text-red-400 transition-all shrink-0"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-xs text-[#71717a] mb-2">{deal.clients?.company || '—'}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-emerald-400">{formatCurrency(deal.value)}</span>
                      <span className="text-xs text-[#52525b]">{formatDateShort(deal.expected_close)}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[#1e1e22]">
                      <select
                        value={deal.stage}
                        onChange={(e) => moveStage(deal.id, e.target.value)}
                        className="bg-transparent text-xs text-[#71717a] focus:outline-none cursor-pointer flex-1"
                      >
                        {stages.map(s => <option key={s.key} value={s.key} className="bg-[#131316]">{s.label}</option>)}
                      </select>
                      <ChevronRight size={12} className="text-[#52525b]" />
                    </div>
                  </Card>
                ))}
                {stageDeals.length === 0 && (
                  <div className="text-center py-6 text-xs text-[#3f3f46]">No deals</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Deal">
        <div className="space-y-4">
          <Field label="Client">
            <Select value={form.client_id} onChange={v => setForm({ ...form, client_id: v })} options={[
              { value: '', label: 'Select client...' },
              ...clients.map(c => ({ value: String(c.id), label: c.company })),
            ]} />
          </Field>
          <Field label="Deal Title">
            <Input value={form.title} onChange={v => setForm({ ...form, title: v })} placeholder="Website redesign proposal" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Value (USD)">
              <Input type="number" value={form.value} onChange={v => setForm({ ...form, value: v })} placeholder="25000" />
            </Field>
            <Field label="Stage">
              <Select value={form.stage} onChange={v => setForm({ ...form, stage: v })} options={stages.map(s => ({ value: s.key, label: s.label }))} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Owner">
              <Input value={form.owner} onChange={v => setForm({ ...form, owner: v })} placeholder="Alex Mercer" />
            </Field>
            <Field label="Expected Close">
              <Input type="date" value={form.expected_close} onChange={v => setForm({ ...form, expected_close: v })} />
            </Field>
          </div>
          <Field label="Notes">
            <Input value={form.notes} onChange={v => setForm({ ...form, notes: v })} placeholder="Additional context..." />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={addDeal}>Create Deal</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
