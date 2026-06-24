import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Plus, Search, Mail, Phone, Building2, FileText, KeyRound, X, Trash2 } from 'lucide-react';
import { Card, Spinner, Badge, Button, Modal, Field, Input, Select, EmptyState, Avatar } from '../components/ui';
import { formatCurrency } from '../lib/format';
import type { Client, Deal, Project, Invoice } from '../lib/types';

const statusColors: Record<string, string> = { active: 'emerald', lead: 'blue', churned: 'red', paused: 'amber' };

export default function Clients() {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Client | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', status: 'lead', industry: '', address: '', contract_type: '', contract_value: '', technical_access: '', notes: '' });

  const fetchData = async () => {
    try {
      const [cRes, dRes, pRes, iRes] = await Promise.all([
        apiFetch('/api/clients'),
        apiFetch('/api/deals'),
        apiFetch('/api/projects'),
        apiFetch('/api/invoices'),
      ]);
      const c = await cRes.json();
      const d = await dRes.json();
      const p = await pRes.json();
      const i = await iRes.json();
      setClients(Array.isArray(c) ? c : []);
      setDeals(Array.isArray(d) ? d : []);
      setProjects(Array.isArray(p) ? p : []);
      setInvoices(Array.isArray(i) ? i : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const addClient = async () => {
    await apiFetch('/api/clients', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, contract_value: Number(form.contract_value) || 0 }),
    });
    setShowAdd(false);
    setForm({ name: '', company: '', email: '', phone: '', status: 'lead', industry: '', address: '', contract_type: '', contract_value: '', technical_access: '', notes: '' });
    fetchData();
  };

  const openDetail = (c: Client) => {
    setSelected(c);
  };

  const deleteClient = async (id: number, company: string) => {
    if (!window.confirm(`Delete client "${company}"? This cannot be undone.`)) return;
    await apiFetch('/api/clients', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    setSelected(null);
    fetchData();
  };

  if (loading) return <Spinner />;

  const filtered = clients.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedDeals = selected ? deals.filter(d => d.client_id === selected.id) : [];
  const selectedProjects = selected ? projects.filter(p => p.client_id === selected.id) : [];
  const selectedInvoices = selected ? invoices.filter(i => i.client_id === selected.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-[#131316] border border-[#27272a] rounded-lg px-3 py-2 flex-1 max-w-md">
          <Search size={15} className="text-[#52525b]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..." className="bg-transparent text-sm text-[#fafafa] focus:outline-none w-full" />
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus size={15} /> New Client</Button>
      </div>

      <Card>
        <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-[#27272a] text-xs font-semibold text-[#71717a] uppercase tracking-wider">
          <div className="col-span-4">Client</div>
          <div className="col-span-3 hidden md:block">Industry</div>
          <div className="col-span-2 hidden md:block">Contract</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Value</div>
        </div>
        <div className="divide-y divide-[#1e1e22]">
          {filtered.map((c) => (
            <div key={c.id} className="grid grid-cols-12 gap-4 px-5 py-3.5 hover:bg-[#131316] transition-colors items-center group">
              <div className="col-span-4 flex items-center gap-3 cursor-pointer" onClick={() => openDetail(c)}>
                <Avatar name={c.company || c.name} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#fafafa] truncate">{c.company}</p>
                  <p className="text-xs text-[#71717a] truncate">{c.name}</p>
                </div>
              </div>
              <div className="col-span-3 hidden md:block text-sm text-[#a1a1aa] cursor-pointer" onClick={() => openDetail(c)}>{c.industry || '—'}</div>
              <div className="col-span-2 hidden md:block text-sm text-[#a1a1aa] cursor-pointer" onClick={() => openDetail(c)}>{c.contract_type || '—'}</div>
              <div className="col-span-2 cursor-pointer" onClick={() => openDetail(c)}><Badge color={statusColors[c.status] || 'gray'}>{c.status}</Badge></div>
              <div className="col-span-1 flex items-center justify-end gap-2">
                <span className="text-sm font-medium text-[#fafafa]">{formatCurrency(c.contract_value)}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteClient(c.id, c.company); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-[#52525b] hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <EmptyState icon={<Building2 size={32} />} title="No clients found" subtitle="Try adjusting your search" />}
        </div>
      </Card>

      {/* Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md bg-[#0c0c0e] border-l border-[#1e1e22] h-full overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1e1e22] sticky top-0 bg-[#0c0c0e] z-10">
              <div className="flex items-center gap-3">
                <Avatar name={selected.company} size="lg" />
                <div>
                  <h3 className="text-base font-semibold text-[#fafafa]">{selected.company}</h3>
                  <p className="text-xs text-[#71717a]">{selected.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => deleteClient(selected.id, selected.company)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#71717a] hover:text-red-400 transition-colors" title="Delete client">
                  <Trash2 size={15} />
                </button>
                <button onClick={() => setSelected(null)} className="text-[#71717a] hover:text-[#fafafa]"><X size={18} /></button>
              </div>
            </div>

            <div className="p-5 space-y-6">
              <div className="flex gap-2">
                <Badge color={statusColors[selected.status] || 'gray'}>{selected.status}</Badge>
                {selected.industry && <Badge color="gray">{selected.industry}</Badge>}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Contact</p>
                <div className="flex items-center gap-2 text-sm text-[#fafafa]"><Mail size={14} className="text-[#52525b]" /> {selected.email || '—'}</div>
                <div className="flex items-center gap-2 text-sm text-[#fafafa]"><Phone size={14} className="text-[#52525b]" /> {selected.phone || '—'}</div>
                <div className="flex items-center gap-2 text-sm text-[#fafafa]"><Building2 size={14} className="text-[#52525b]" /> {selected.address || '—'}</div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Contract</p>
                <div className="bg-[#131316] border border-[#27272a] rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-[#71717a]">Type</span><span className="text-[#fafafa]">{selected.contract_type || '—'}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-[#71717a]">Value</span><span className="text-emerald-400 font-medium">{formatCurrency(selected.contract_value)}</span></div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider flex items-center gap-1.5"><KeyRound size={12} /> Technical Access</p>
                <div className="bg-[#131316] border border-[#27272a] rounded-lg p-4 text-sm text-[#a1a1aa]">{selected.technical_access || 'No access details recorded.'}</div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider flex items-center gap-1.5"><FileText size={12} /> History</p>
                <div className="space-y-2">
                  {selectedProjects.map(p => (
                    <div key={p.id} className="bg-[#131316] border border-[#27272a] rounded-lg p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#fafafa]">{p.name}</span>
                        <Badge color="gray">{p.status.replace('_', ' ')}</Badge>
                      </div>
                      <p className="text-xs text-[#71717a] mt-1">Budget: {formatCurrency(p.budget)}</p>
                    </div>
                  ))}
                  {selectedDeals.map(d => (
                    <div key={d.id} className="bg-[#131316] border border-[#27272a] rounded-lg p-3 flex justify-between items-center">
                      <span className="text-sm text-[#fafafa]">{d.title}</span>
                      <span className="text-xs text-emerald-400">{formatCurrency(d.value)}</span>
                    </div>
                  ))}
                  {selectedInvoices.map(inv => (
                    <div key={inv.id} className="bg-[#131316] border border-[#27272a] rounded-lg p-3 flex justify-between items-center">
                      <span className="text-sm text-[#fafafa]">{inv.number}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#a1a1aa]">{formatCurrency(inv.amount)}</span>
                        <Badge color={inv.status === 'paid' ? 'emerald' : inv.status === 'overdue' ? 'red' : 'amber'}>{inv.status}</Badge>
                      </div>
                    </div>
                  ))}
                  {selectedProjects.length === 0 && selectedDeals.length === 0 && selectedInvoices.length === 0 && (
                    <p className="text-xs text-[#52525b] text-center py-4">No history yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="New Client">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Contact Name"><Input value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="John Smith" /></Field>
            <Field label="Company"><Input value={form.company} onChange={v => setForm({ ...form, company: v })} placeholder="Acme Inc" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Email"><Input type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} placeholder="john@acme.com" /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={v => setForm({ ...form, phone: v })} placeholder="+1 555 0100" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Status"><Select value={form.status} onChange={v => setForm({ ...form, status: v })} options={[{value:'lead',label:'Lead'},{value:'active',label:'Active'},{value:'paused',label:'Paused'},{value:'churned',label:'Churned'}]} /></Field>
            <Field label="Industry"><Input value={form.industry} onChange={v => setForm({ ...form, industry: v })} placeholder="SaaS" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Contract Type"><Input value={form.contract_type} onChange={v => setForm({ ...form, contract_type: v })} placeholder="Retainer" /></Field>
            <Field label="Contract Value"><Input type="number" value={form.contract_value} onChange={v => setForm({ ...form, contract_value: v })} placeholder="50000" /></Field>
          </div>
          <Field label="Address"><Input value={form.address} onChange={v => setForm({ ...form, address: v })} placeholder="123 Main St, NYC" /></Field>
          <Field label="Technical Access"><Input value={form.technical_access} onChange={v => setForm({ ...form, technical_access: v })} placeholder="AWS, GitHub, Figma" /></Field>
          <Field label="Notes"><Input value={form.notes} onChange={v => setForm({ ...form, notes: v })} placeholder="Additional context..." /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={addClient}>Create Client</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

