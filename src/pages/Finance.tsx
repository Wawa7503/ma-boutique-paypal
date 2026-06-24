import { apiFetch } from '../lib/api';
import { useEffect, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Clock, Receipt, Trash2, Printer } from 'lucide-react';
import { Card, CardHeader, Spinner, Badge, Button, Modal, Field, Input, Select, ProgressBar, EmptyState } from '../components/ui';
import { formatCurrency, formatDate } from '../lib/format';
import type { Invoice, Expense, Client, Project } from '../lib/types';
import { getSettings } from './Settings';

const invoiceStatusColors: Record<string, string> = { paid: 'emerald', pending: 'amber', overdue: 'red', draft: 'gray' };
const finKpiBg: Record<string, string> = { emerald: 'bg-emerald-500/10', amber: 'bg-amber-500/10', red: 'bg-red-500/10', blue: 'bg-blue-500/10' };
const finKpiText: Record<string, string> = { emerald: 'text-emerald-400', amber: 'text-amber-400', red: 'text-red-400', blue: 'text-blue-400' };

function printInvoice(inv: Invoice, settings: ReturnType<typeof getSettings>) {
  const win = window.open('', '_blank', 'width=800,height=900');
  if (!win) return;
  win.document.write(`<!DOCTYPE html><html><head><title>Invoice ${inv.number}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#111;padding:60px;max-width:800px;margin:0 auto}
    .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:60px}
    .brand h1{font-size:28px;font-weight:800;color:#10b981;letter-spacing:-0.5px}
    .brand p{font-size:13px;color:#666;margin-top:4px}
    .inv-meta{text-align:right}
    .inv-meta h2{font-size:32px;font-weight:800;color:#111;text-transform:uppercase;letter-spacing:2px}
    .inv-meta .number{font-size:15px;color:#555;margin-top:6px}
    .inv-meta .status{display:inline-block;margin-top:8px;padding:4px 14px;border-radius:999px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;background:${inv.status==='paid'?'#d1fae5':inv.status==='overdue'?'#fee2e2':'#fef3c7'};color:${inv.status==='paid'?'#059669':inv.status==='overdue'?'#dc2626':'#d97706'}}
    .divider{border:none;border-top:1.5px solid #eee;margin:30px 0}
    .details{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:40px}
    .details-block h3{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:12px}
    .details-block p{font-size:14px;color:#333;line-height:1.7}
    table{width:100%;border-collapse:collapse;margin-bottom:40px}
    thead tr{background:#f9fafb}
    th{padding:12px 16px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#666}
    td{padding:16px;font-size:14px;color:#333;border-bottom:1px solid #f0f0f0}
    .total-row{background:#f9fafb}
    .total-row td{font-weight:700;font-size:16px;color:#111;border-bottom:none}
    .footer{text-align:center;margin-top:60px;font-size:12px;color:#aaa}
    @media print{body{padding:40px}}
  </style></head><body>
  <div class="header">
    <div class="brand"><h1>${settings.agencyName}</h1><p>${settings.agencyTagline}</p></div>
    <div class="inv-meta">
      <h2>Invoice</h2>
      <p class="number">${inv.number}</p>
      <span class="status">${inv.status}</span>
    </div>
  </div>
  <hr class="divider"/>
  <div class="details">
    <div class="details-block">
      <h3>Billed To</h3>
      <p><strong>${inv.clients?.company || 'Client'}</strong><br/>${inv.clients?.name || ''}</p>
    </div>
    <div class="details-block">
      <h3>Invoice Details</h3>
      <p>Issue Date: <strong>${formatDate(inv.issue_date)}</strong><br/>Due Date: <strong>${formatDate(inv.due_date)}</strong></p>
    </div>
  </div>
  <table>
    <thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>
      <tr><td>Services — ${inv.projects ? 'Project Work' : 'Consulting'}</td><td style="text-align:right">${formatCurrency(inv.amount)}</td></tr>
    </tbody>
    <tfoot>
      <tr class="total-row"><td>Total Due</td><td style="text-align:right">${formatCurrency(inv.amount)}</td></tr>
    </tfoot>
  </table>
  <hr class="divider"/>
  <div class="footer"><p>Thank you for your business · ${settings.agencyName}</p></div>
  <script>window.onload=()=>{window.print();}</script>
  </body></html>`);
  win.document.close();
}

export default function Finance() {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAddInv, setShowAddInv] = useState(false);
  const [showAddExp, setShowAddExp] = useState(false);
  const [invForm, setInvForm] = useState({ client_id: '', project_id: '', number: '', amount: '', status: 'pending', issue_date: '', due_date: '' });
  const [expForm, setExpForm] = useState({ project_id: '', category: 'Software', amount: '', date: '', description: '', vendor: '' });
  const settings = getSettings();

  const fetchData = async () => {
    try {
      const [i, e, c, p] = await Promise.all([
        apiFetch('/api/invoices').then(r => r.json()).catch(() => []),
        apiFetch('/api/expenses').then(r => r.json()).catch(() => []),
        apiFetch('/api/clients').then(r => r.json()).catch(() => []),
        apiFetch('/api/projects').then(r => r.json()).catch(() => []),
      ]);
      setInvoices(Array.isArray(i) ? i : []);
      setExpenses(Array.isArray(e) ? e : []);
      setClients(Array.isArray(c) ? c : []);
      setProjects(Array.isArray(p) ? p : []);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const addInvoice = async () => {
    await apiFetch('/api/invoices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...invForm, client_id: Number(invForm.client_id), project_id: invForm.project_id ? Number(invForm.project_id) : null, amount: Number(invForm.amount) }),
    });
    setShowAddInv(false);
    setInvForm({ client_id: '', project_id: '', number: '', amount: '', status: 'pending', issue_date: '', due_date: '' });
    fetchData();
  };

  const addExpense = async () => {
    await apiFetch('/api/expenses', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...expForm, project_id: expForm.project_id ? Number(expForm.project_id) : null, amount: Number(expForm.amount) }),
    });
    setShowAddExp(false);
    setExpForm({ project_id: '', category: 'Software', amount: '', date: '', description: '', vendor: '' });
    fetchData();
  };

  const markPaid = async (id: number) => {
    await apiFetch('/api/invoices', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: 'paid' }) });
    fetchData();
  };

  const deleteInvoice = async (id: number, number: string) => {
    if (!window.confirm(`Delete invoice ${number}?`)) return;
    await apiFetch('/api/invoices', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const deleteExpense = async (id: number, desc: string) => {
    if (!window.confirm(`Delete expense "${desc}"?`)) return;
    await apiFetch('/api/expenses', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  if (loading) return <Spinner />;

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0);
  const pendingTotal = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + Number(i.amount), 0);
  const overdueTotal = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.amount), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const margin = totalRevenue - totalExpenses;
  const marginPct = totalRevenue > 0 ? (margin / totalRevenue) * 100 : 0;

  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'emerald' },
    { label: 'Pending', value: formatCurrency(pendingTotal), icon: Clock, color: 'amber' },
    { label: 'Overdue', value: formatCurrency(overdueTotal), icon: AlertTriangle, color: 'red' },
    { label: 'Net Margin', value: formatCurrency(margin), sub: `${Math.round(marginPct)}% margin`, icon: TrendingDown, color: 'blue' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#71717a]">{k.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${finKpiBg[k.color] || 'bg-zinc-500/10'}`}><k.icon size={15} className={finKpiText[k.color] || 'text-zinc-400'} /></div>
            </div>
            <p className="text-2xl font-bold text-[#fafafa] tracking-tight">{k.value}</p>
            {k.sub && <p className="text-xs text-[#52525b] mt-1">{k.sub}</p>}
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#fafafa]">Profitability Overview</h3>
          <span className="text-xs text-[#71717a]">Revenue vs Expenses</span>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1.5"><span className="text-[#a1a1aa]">Revenue</span><span className="text-emerald-400 font-medium">{formatCurrency(totalRevenue)}</span></div>
            <ProgressBar value={100} color="emerald" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5"><span className="text-[#a1a1aa]">Expenses</span><span className="text-red-400 font-medium">{formatCurrency(totalExpenses)}</span></div>
            <ProgressBar value={totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0} color="red" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5"><span className="text-[#a1a1aa]">Net Margin</span><span className="text-blue-400 font-medium">{formatCurrency(margin)} ({Math.round(marginPct)}%)</span></div>
            <ProgressBar value={Math.max(0, marginPct)} color="blue" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoices */}
        <Card>
          <CardHeader title="Invoices" subtitle={`${invoices.length} total`} action={<Button size="sm" onClick={() => setShowAddInv(true)}><Plus size={14} /> Invoice</Button>} />
          <div className="divide-y divide-[#1e1e22] max-h-96 overflow-y-auto">
            {invoices.map(inv => (
              <div key={inv.id} className="flex items-center gap-3 px-5 py-3 hover:bg-[#131316] transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#fafafa]">{inv.number}</p>
                  <p className="text-xs text-[#71717a] truncate">{inv.clients?.company || '—'} · Due {formatDate(inv.due_date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[#fafafa]">{formatCurrency(inv.amount)}</p>
                  <div className="flex items-center gap-1.5 justify-end mt-0.5">
                    <Badge color={invoiceStatusColors[inv.status] || 'gray'}>{inv.status}</Badge>
                    {inv.status !== 'paid' && (
                      <button onClick={() => markPaid(inv.id)} className="text-xs text-emerald-400 hover:text-emerald-300">Mark paid</button>
                    )}
                    <button onClick={() => printInvoice(inv, settings)} title="Print / Export PDF" className="text-[#52525b] hover:text-[#fafafa] transition-colors">
                      <Printer size={13} />
                    </button>
                    <button onClick={() => deleteInvoice(inv.id, inv.number)} className="opacity-0 group-hover:opacity-100 text-[#52525b] hover:text-red-400 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {invoices.length === 0 && <EmptyState icon={<Receipt size={32} />} title="No invoices" />}
          </div>
        </Card>

        {/* Expenses */}
        <Card>
          <CardHeader title="Expenses" subtitle={`${formatCurrency(totalExpenses)} total`} action={<Button size="sm" onClick={() => setShowAddExp(true)}><Plus size={14} /> Expense</Button>} />
          <div className="divide-y divide-[#1e1e22] max-h-96 overflow-y-auto">
            {expenses.map(exp => (
              <div key={exp.id} className="flex items-center gap-3 px-5 py-3 hover:bg-[#131316] transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#fafafa] truncate">{exp.description}</p>
                  <p className="text-xs text-[#71717a] truncate">{exp.vendor} · {exp.category} · {formatDate(exp.date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-red-400">-{formatCurrency(exp.amount)}</span>
                  <button onClick={() => deleteExpense(exp.id, exp.description)} className="opacity-0 group-hover:opacity-100 text-[#52525b] hover:text-red-400 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
            {expenses.length === 0 && <EmptyState icon={<Receipt size={32} />} title="No expenses" />}
          </div>
        </Card>
      </div>

      {/* Add Invoice Modal */}
      <Modal open={showAddInv} onClose={() => setShowAddInv(false)} title="New Invoice">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Client"><Select value={invForm.client_id} onChange={v => setInvForm({ ...invForm, client_id: v })} options={[{value:'',label:'Select...'}, ...clients.map(c => ({value:String(c.id),label:c.company}))]} /></Field>
            <Field label="Project"><Select value={invForm.project_id} onChange={v => setInvForm({ ...invForm, project_id: v })} options={[{value:'',label:'None'}, ...projects.map(p => ({value:String(p.id),label:p.name}))]} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Invoice #"><Input value={invForm.number} onChange={v => setInvForm({ ...invForm, number: v })} placeholder="INV-2026-001" /></Field>
            <Field label="Amount"><Input type="number" value={invForm.amount} onChange={v => setInvForm({ ...invForm, amount: v })} placeholder="15000" /></Field>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Status"><Select value={invForm.status} onChange={v => setInvForm({ ...invForm, status: v })} options={[{value:'draft',label:'Draft'},{value:'pending',label:'Pending'},{value:'paid',label:'Paid'},{value:'overdue',label:'Overdue'}]} /></Field>
            <Field label="Issue Date"><Input type="date" value={invForm.issue_date} onChange={v => setInvForm({ ...invForm, issue_date: v })} /></Field>
            <Field label="Due Date"><Input type="date" value={invForm.due_date} onChange={v => setInvForm({ ...invForm, due_date: v })} /></Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAddInv(false)}>Cancel</Button>
            <Button onClick={addInvoice}>Create Invoice</Button>
          </div>
        </div>
      </Modal>

      {/* Add Expense Modal */}
      <Modal open={showAddExp} onClose={() => setShowAddExp(false)} title="New Expense">
        <div className="space-y-4">
          <Field label="Project"><Select value={expForm.project_id} onChange={v => setExpForm({ ...expForm, project_id: v })} options={[{value:'',label:'None'}, ...projects.map(p => ({value:String(p.id),label:p.name}))]} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category"><Select value={expForm.category} onChange={v => setExpForm({ ...expForm, category: v })} options={['Software','Hardware','Salaries','Marketing','Office','Travel','Other'].map(c => ({value:c,label:c}))} /></Field>
            <Field label="Amount"><Input type="number" value={expForm.amount} onChange={v => setExpForm({ ...expForm, amount: v })} placeholder="500" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Vendor"><Input value={expForm.vendor} onChange={v => setExpForm({ ...expForm, vendor: v })} placeholder="AWS" /></Field>
            <Field label="Date"><Input type="date" value={expForm.date} onChange={v => setExpForm({ ...expForm, date: v })} /></Field>
          </div>
          <Field label="Description"><Input value={expForm.description} onChange={v => setExpForm({ ...expForm, description: v })} placeholder="Monthly hosting" /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowAddExp(false)}>Cancel</Button>
            <Button onClick={addExpense}>Add Expense</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
