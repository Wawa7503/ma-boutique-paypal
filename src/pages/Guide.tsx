import { useState } from 'react';
import {
  LayoutDashboard, TrendingUp, FolderKanban, Users, Wallet, Share2,
  Search, Database, ArrowRight, CheckCircle2, Circle, ChevronDown, ChevronRight,
  Bell, Calendar, AlertTriangle, Plus, Filter, Eye, Copy, DollarSign, BarChart3,
  Layers, Zap, Target, FileText, Settings, Download, Package
} from 'lucide-react';
import { Card } from '../components/ui';
import { Link } from 'react-router-dom';
import { downloadSource } from '../lib/download';

interface Step {
  title: string;
  description: string;
  detail?: string;
}

interface Section {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
  color: string;
  concept: string;
  steps: Step[];
  tips?: string[];
}

const sections: Section[] = [
  {
    id: 'architecture',
    number: '00',
    title: 'The Architecture',
    subtitle: 'Centralized database, interconnected modules',
    icon: Database,
    color: 'emerald',
    concept: 'The entire platform runs on a single interconnected database. Every module — CRM, Projects, Finance, Clients — reads from and writes to the same core tables. When you create a client, it instantly appears in your CRM pipeline, your project assignments, and your invoice system. No duplication, no sync errors, no scattered spreadsheets.',
    steps: [
      { title: 'Single source of truth', description: '9 database tables (clients, deals, projects, tasks, invoices, expenses, appointments, notifications, team_members) power all 6 pages simultaneously.', detail: 'A client created in the Client Portfolio is immediately available in CRM deals, project assignments, and invoice generation.' },
      { title: 'API layer connects everything', description: 'Each table has a dedicated API route that handles Create, Read, Update, and Delete operations. The frontend fetches live data on every page load.', detail: 'No mock data, no hardcoded arrays — every number you see comes from the real database in real time.' },
      { title: 'Manual joins for relationships', description: 'When a deal needs its client name, the API fetches both tables and merges them in JavaScript — no fragile foreign key dependencies.', detail: 'This makes the system resilient: even if table constraints change, the data relationships stay intact.' },
    ],
    tips: ['Every mutation (create, update, delete) automatically re-fetches fresh data', 'All API routes include CORS headers and error handling', 'The database auto-wakes from sleep on first request'],
  },
  {
    id: 'cockpit',
    number: '01',
    title: 'The Cockpit',
    subtitle: 'Your morning command center',
    icon: LayoutDashboard,
    color: 'emerald',
    concept: 'The Cockpit is the first thing you see when you open AgencyOS Pro. It aggregates the most critical information from every other module into a single glanceable view — so you start your day knowing exactly what needs attention.',
    steps: [
      { title: 'KPI Cards (top row)', description: 'Four cards show your Revenue (Month-to-Date), Pending Invoices total, Overdue amount, and Pipeline Value. These are calculated live from the invoices and deals tables.', detail: 'Revenue MTD = sum of paid invoices issued this month. Pipeline Value = sum of all deals not yet won or lost.' },
      { title: 'Notifications feed', description: 'A chronological list of system alerts: overdue invoices, new deals assigned, payments received, upcoming meetings, task deadlines. Unread count is shown in the subtitle.', detail: 'Notifications are categorized as info (blue), warning (amber), or success (emerald) with matching icons.' },
      { title: 'Upcoming Meetings', description: 'The next 5 scheduled appointments pulled from the appointments table, sorted by date. Each shows the date block, title, time, and client company.', detail: 'Meetings are tagged Today, Tomorrow, or Xd (days away) for instant priority assessment.' },
      { title: 'Urgent Tasks', description: 'Up to 6 incomplete tasks across all projects, with priority indicators (red dot = high, amber = medium), assignee avatar, and days remaining.', detail: 'Tasks are filtered to exclude completed ones, so you only see what still needs doing.' },
      { title: 'Active Projects snapshot', description: 'Up to 4 projects currently in progress, each with a progress bar, client name, and due date. Click "View all" to jump to the full Projects page.', detail: 'Progress bars use color coding: green (75%+), blue (40-74%), amber (below 40%).' },
    ],
    tips: ['Use the Cockpit every morning to triage your day', 'Click any "View all" link to drill into the full module', 'The bell icon in the top bar mirrors the notification count'],
  },
  {
    id: 'crm',
    number: '02',
    title: 'CRM & Sales',
    subtitle: 'Your deal pipeline, stage by stage',
    icon: TrendingUp,
    color: 'blue',
    concept: 'The CRM is a visual sales pipeline organized as a 6-column Kanban board. Every deal moves left-to-right through stages until it is won or lost. You see your total pipeline value and won revenue at a glance.',
    steps: [
      { title: 'Read the pipeline', description: 'Six columns: Lead → Qualified → Proposal → Negotiation → Won → Lost. Each column shows deal count and total monetary value at the top.', detail: 'Leads are unqualified prospects. Qualified means you have confirmed budget and need. Proposal means a quote was sent. Negotiation means terms are being discussed.' },
      { title: 'Read a deal card', description: 'Each card shows the deal title, client company, monetary value (emerald), and expected close date. The bottom has a dropdown to move the deal to any stage.', detail: 'The stage dropdown lets you jump a deal to any column instantly — no dragging required.' },
      { title: 'Move a deal between stages', description: 'Use the dropdown at the bottom of each card to select a new stage. The deal moves immediately and the column totals update.', detail: 'This triggers a PUT request to /api/deals, updating the stage field in the database, then re-fetches all deals.' },
      { title: 'Create a new deal', description: 'Click "New Deal" to open the modal form. Select a client, enter a title, value, stage, owner, expected close date, and notes.', detail: 'The client dropdown is populated from the clients table. The deal is inserted via POST to /api/deals and appears instantly in the pipeline.' },
      { title: 'Track pipeline metrics', description: 'Two summary cards at the top show Pipeline Value (all open deals) and Won Total (all closed-won deals).', detail: 'Pipeline Value = sum of deals in Lead + Qualified + Proposal + Negotiation. Won Total = sum of deals in Won stage.' },
    ],
    tips: ['Update deal stages after every client interaction', 'Keep your pipeline accurate — it feeds the Cockpit KPIs', 'Use the Notes field to record context from sales calls'],
  },
  {
    id: 'projects',
    number: '03',
    title: 'Projects & Tasks',
    subtitle: 'Macro project view, micro task management',
    icon: FolderKanban,
    color: 'purple',
    concept: 'This page gives you two complementary views: a macro view of all projects with progress bars and budgets, and a micro view of individual tasks organized in a Kanban board filterable by team member.',
    steps: [
      { title: 'Project cards (top section)', description: 'Each project card shows the project name, client company, status badge, progress bar, due date, and budget. Statuses include planning, in_progress, on_hold, completed, cancelled.', detail: 'Progress bars are color-coded: green (75%+), blue (40-74%), amber (below 40%). The progress value is stored in the projects table.' },
      { title: 'Task board (bottom section)', description: 'A 3-column Kanban: To Do, In Progress, Done. Each task card shows the title, project name, assignee avatar, priority dot, and days until due.', detail: 'Priority dots: red = high, amber = medium. Due dates show as "Overdue" if past, or "Xd" for days remaining.' },
      { title: 'Filter by team member', description: 'Use the "All members" dropdown at the top right of the task board to filter tasks by a specific assignee. This lets each collaborator see only their work.', detail: 'The dropdown is auto-populated from the unique assignee names found in the tasks table.' },
      { title: 'Move a task between columns', description: 'Each task card (except Done) has a dropdown at the bottom labeled "Move to:". Select a new status to instantly relocate the task.', detail: 'This sends a PUT to /api/tasks updating the status field, then re-fetches all tasks to refresh the board.' },
      { title: 'Create a new task', description: 'Click the "Task" button to open the modal. Select a project, enter a title, choose an assignee from the team, set priority and due date.', detail: 'The assignee dropdown is populated from the team_members table. The task is created via POST to /api/tasks.' },
    ],
    tips: ['Filter by your name to see only your tasks each morning', 'Move tasks to Done as you complete them — it updates the Portal too', 'High-priority tasks appear in the Cockpit urgent tasks list'],
  },
  {
    id: 'clients',
    number: '04',
    title: 'Client Portfolio',
    subtitle: 'Your complete client database',
    icon: Users,
    color: 'blue',
    concept: 'A searchable table of every client with a detail drawer that opens on click, revealing full contact information, contract details, technical access credentials, and a complete history of projects, deals, and invoices.',
    steps: [
      { title: 'Search the database', description: 'Use the search bar at the top to filter clients by name, company, or email. The list updates instantly as you type.', detail: 'Search is case-insensitive and matches partial strings — typing "lum" will find Lumen Health.' },
      { title: 'Read the client table', description: 'Each row shows the company avatar, company name, contact person, industry, contract type, status badge, and contract value.', detail: 'Status badges: green = active, blue = lead, amber = paused, red = churned. Click any row to open the detail drawer.' },
      { title: 'Open the detail drawer', description: 'Clicking a client opens a right-side panel with: status badges, contact info (email, phone, address), contract details (type and value), technical access, and full history.', detail: 'The drawer slides in from the right and darkens the background. Click outside or the X to close.' },
      { title: 'Technical access section', description: 'A dedicated callout block listing all credentials and access points for that client: GitHub repos, Figma files, AWS accounts, Stripe keys, CMS admin URLs, etc.', detail: 'This is stored as free text in the technical_access column, so you can format it however makes sense per client.' },
      { title: 'History section', description: 'A chronological list of all projects, deals, and invoices linked to this client. Each item shows relevant details: project status and budget, deal value, invoice number and payment status.', detail: 'This is computed by filtering the deals, projects, and invoices tables by client_id — all relationships are live.' },
      { title: 'Add a new client', description: 'Click "New Client" to open a comprehensive form: contact name, company, email, phone, status, industry, contract type, contract value, address, technical access, and notes.', detail: 'The client is created via POST to /api/clients and immediately appears in the table, CRM client dropdown, and invoice forms.' },
    ],
    tips: ['Keep technical access details updated — it saves hours during onboarding', 'Use the Notes field for context like "HIPAA compliance required"', 'New clients automatically appear in the CRM deal creation dropdown'],
  },
  {
    id: 'finance',
    number: '05',
    title: 'Financial Center',
    subtitle: 'Invoices, expenses, and margin calculation',
    icon: Wallet,
    color: 'emerald',
    concept: 'A private page for the agency director. It tracks every invoice (paid, pending, overdue), logs all expenses, and automatically calculates your net profit margin in real time. No spreadsheets required.',
    steps: [
      { title: 'Financial KPIs (top row)', description: 'Four cards: Total Revenue (sum of paid invoices), Pending (sum of pending invoices), Overdue (sum of overdue invoices), and Net Margin (revenue minus expenses, with percentage).', detail: 'Net Margin % = (Revenue - Expenses) / Revenue × 100. This updates instantly as you add invoices or expenses.' },
      { title: 'Profitability overview', description: 'Three progress bars comparing Revenue (100% baseline), Expenses (as % of revenue), and Net Margin (as % of revenue). Visual at-a-glance health check.', detail: 'If your expenses bar is longer than your margin bar, you are losing money. The bars use red for expenses and blue for margin.' },
      { title: 'Invoice tracker', description: 'A scrollable list of all invoices sorted by issue date. Each row shows invoice number, client company, due date, amount, status badge, and a "Mark paid" action for unpaid invoices.', detail: 'Status badges: green = paid, amber = pending, red = overdue, gray = draft. Click "Mark paid" to instantly update an invoice status.' },
      { title: 'Create an invoice', description: 'Click "Invoice" to open the form. Select a client and optional project, enter invoice number and amount, set status, issue date, and due date.', detail: 'The invoice is created via POST to /api/invoices and immediately appears in the tracker and the client history drawer.' },
      { title: 'Expense log', description: 'A scrollable list of all expenses sorted by date. Each row shows description, vendor, category, date, and amount in red (as a negative).', detail: 'Categories include Software, Hardware, Salaries, Marketing, Office, Travel, and Other. Expenses reduce your net margin.' },
      { title: 'Create an expense', description: 'Click "Expense" to open the form. Optionally link to a project, select a category, enter amount, vendor, date, and description.', detail: 'The expense is created via POST to /api/expenses and immediately reduces the Net Margin calculation.' },
    ],
    tips: ['Mark invoices as paid the moment you receive payment', 'Log expenses promptly — your margin is only accurate if expenses are current', 'Overdue invoices appear as warnings in the Cockpit notifications'],
  },
  {
    id: 'portal',
    number: '06',
    title: 'Client Portal',
    subtitle: 'A shareable, read-only project view',
    icon: Share2,
    color: 'blue',
    concept: 'A clean, client-facing page that shows project progress without exposing your internal CRM or financial data. Select any project, review its timeline, and share the link with the client so they can track advancement in real time.',
    steps: [
      { title: 'Select a project', description: 'Use the dropdown at the top to switch between projects. The entire page updates to show the selected project data.', detail: 'The dropdown lists all projects with their client company name for easy identification.' },
      { title: 'Project header', description: 'Shows the project name, client company, status badge, and description. Below are three key dates: Start Date, Target Delivery, and Project Lead.', detail: 'This gives the client immediate context on timeline and who is leading the work.' },
      { title: 'Overall progress', description: 'A large percentage number with a progress bar, plus three stats: Total Tasks, In Progress count, and Completed count.', detail: 'Progress is calculated as (completed tasks / total tasks) × 100. If no tasks exist, it falls back to the project stored progress value.' },
      { title: 'Project timeline', description: 'A vertical timeline of all tasks with status icons: green check (done), blue clock (in progress), gray circle (to do). Completed tasks are struck through.', detail: 'Each milestone shows the due date and assignee. This is what the client sees to understand what is happening and when.' },
      { title: 'Budget summary', description: 'A simple card showing the contracted project value. No expenses, no margins — just what the client needs to see.', detail: 'This intentionally hides internal cost data. The client sees only the contracted budget, not your profitability.' },
      { title: 'Share the portal', description: 'Click "Share Portal" to copy a shareable link to your clipboard. The link includes the project ID as a query parameter.', detail: 'The button shows "Link Copied" confirmation for 2 seconds. Send this link to your client for real-time progress tracking.' },
    ],
    tips: ['Share the portal link at project kickoff to set expectations', 'The portal only shows project and task data — never financials', 'Update task statuses regularly so the client sees accurate progress'],
  },
  {
    id: 'search',
    number: '07',
    title: 'Global Search',
    subtitle: 'Find anything in 2 seconds',
    icon: Search,
    color: 'emerald',
    concept: 'A command palette (Cmd+K) that searches across all 6 data types simultaneously — clients, deals, projects, tasks, invoices, and appointments. Results appear as you type, and selecting one navigates you to the right page.',
    steps: [
      { title: 'Open the search', description: 'Click the search bar in the top navigation, or press Cmd+K (Mac) / Ctrl+K (Windows) from anywhere in the app.', detail: 'The search modal opens centered on screen with the input automatically focused.' },
      { title: 'Type your query', description: 'As you type, the system queries 6 database tables in parallel via /api/search and returns matching results within 200ms.', detail: 'Search matches partial strings across names, titles, numbers, statuses, assignees, and companies.' },
      { title: 'Navigate results', description: 'Use arrow keys (Up/Down) to highlight results, Enter to select, or Escape to close. You can also click any result directly.', detail: 'Each result shows a type-specific icon (client, deal, project, task, invoice, meeting) and a subtitle with context.' },
      { title: 'Select and navigate', description: 'Selecting a result closes the search modal and navigates you to the relevant page (Clients, CRM, Projects, Finance, or Cockpit).', detail: 'The route is determined by the result type — invoices go to Finance, deals go to CRM, tasks go to Projects, etc.' },
    ],
    tips: ['Use Cmd+K as a keyboard shortcut to jump between sections fast', 'Search works on invoice numbers — type "INV-2024" to find invoices', 'The search icon also appears on mobile in the top bar'],
  },
];

const colorMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-500' },
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', dot: 'bg-blue-500' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', dot: 'bg-purple-500' },
};

export default function Guide() {
  const [expanded, setExpanded] = useState<string | null>('architecture');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero */}
      <Card className="p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Layers size={20} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#fafafa] tracking-tight">How AgencyOS Pro Works</h2>
            <p className="text-sm text-[#71717a]">A step-by-step walkthrough of every module</p>
          </div>
        </div>
        <p className="text-sm text-[#a1a1aa] leading-relaxed mb-5">
          AgencyOS Pro is a centralized agency management platform built on a single interconnected database.
          Six modules share the same data in real time — no duplication, no sync errors.
          This guide explains each section, how the data flows between them, and how to use every feature.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Database, label: '9 Database Tables' },
            { icon: Layers, label: '6 Connected Pages' },
            { icon: Zap, label: '10 API Routes' },
            { icon: Target, label: 'Full CRUD' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2 bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2.5">
              <s.icon size={15} className="text-emerald-400" />
              <span className="text-xs font-medium text-[#a1a1aa]">{s.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Nav */}
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => {
          const c = colorMap[s.color];
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${c.bg} ${c.text} ${c.border} hover:opacity-80`}
            >
              <s.icon size={13} />
              {s.number} · {s.title}
            </a>
          );
        })}
      </div>

      {/* Sections */}
      {sections.map((section) => {
        const c = colorMap[section.color];
        const isOpen = expanded === section.id;
        return (
          <Card key={section.id} id={section.id} className="overflow-hidden scroll-mt-20">
            {/* Section Header */}
            <button
              onClick={() => setExpanded(isOpen ? null : section.id)}
              className="w-full flex items-center gap-4 px-6 py-5 text-left hover:bg-[#1a1a1f]/30 transition-colors"
            >
              <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center shrink-0`}>
                <section.icon size={20} className={c.text} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${c.text}`}>{section.number}</span>
                  <h3 className="text-base font-semibold text-[#fafafa]">{section.title}</h3>
                </div>
                <p className="text-sm text-[#71717a] mt-0.5">{section.subtitle}</p>
              </div>
              {isOpen ? <ChevronDown size={18} className="text-[#52525b] shrink-0" /> : <ChevronRight size={18} className="text-[#52525b] shrink-0" />}
            </button>

            {/* Section Content */}
            {isOpen && (
              <div className="px-6 pb-6 space-y-5">
                {/* Concept */}
                <div className={`bg-[#09090b] border ${c.border} rounded-lg p-4`}>
                  <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText size={12} /> Concept
                  </p>
                  <p className="text-sm text-[#d4d4d8] leading-relaxed">{section.concept}</p>
                </div>

                {/* Steps */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Step-by-step</p>
                  {section.steps.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center shrink-0">
                        <div className={`w-7 h-7 rounded-full ${c.bg} border ${c.border} flex items-center justify-center text-xs font-bold ${c.text}`}>
                          {i + 1}
                        </div>
                        {i < section.steps.length - 1 && <div className="w-px h-full bg-[#27272a] mt-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-semibold text-[#fafafa]">{step.title}</p>
                        <p className="text-sm text-[#a1a1aa] mt-1 leading-relaxed">{step.description}</p>
                        {step.detail && (
                          <div className="mt-2 flex items-start gap-2 bg-[#131316] border border-[#27272a] rounded-lg p-3">
                            <Settings size={13} className="text-[#52525b] mt-0.5 shrink-0" />
                            <p className="text-xs text-[#71717a] leading-relaxed">{step.detail}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                {section.tips && section.tips.length > 0 && (
                  <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-lg p-4">
                    <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Zap size={12} /> Pro Tips
                    </p>
                    <ul className="space-y-1.5">
                      {section.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-[#a1a1aa]">
                          <CheckCircle2 size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </Card>
        );
      })}

      {/* Data Flow Diagram */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-[#fafafa] mb-1">How Data Flows Between Modules</h3>
        <p className="text-xs text-[#71717a] mb-5">Every arrow represents a live database relationship</p>
        <div className="space-y-3">
          {[
            { from: 'Clients', to: 'CRM', desc: 'Client names appear in deal creation dropdown' },
            { from: 'Clients', to: 'Projects', desc: 'Client company shows on project cards' },
            { from: 'Clients', to: 'Invoices', desc: 'Client company shows on invoice rows' },
            { from: 'Clients', to: 'Appointments', desc: 'Client company shows on meeting cards' },
            { from: 'Projects', to: 'Tasks', desc: 'Project name shows on task cards' },
            { from: 'Projects', to: 'Expenses', desc: 'Expenses can be linked to projects' },
            { from: 'Projects', to: 'Portal', desc: 'Portal displays project progress and tasks' },
            { from: 'Tasks', to: 'Cockpit', desc: 'Urgent tasks appear on the dashboard' },
            { from: 'Invoices', to: 'Cockpit', desc: 'Revenue and overdue amounts feed KPIs' },
            { from: 'Deals', to: 'Cockpit', desc: 'Pipeline value feeds the dashboard KPI' },
            { from: 'All Tables', to: 'Global Search', desc: 'Search queries all 6 data types at once' },
          ].map((flow, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-xs font-medium shrink-0">{flow.from}</span>
              <ArrowRight size={14} className="text-[#52525b] shrink-0" />
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-xs font-medium shrink-0">{flow.to}</span>
              <span className="text-xs text-[#71717a] truncate">{flow.desc}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* CTA */}
      <Card className="p-6 text-center">
        <BarChart3 size={28} className="text-emerald-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-[#fafafa] mb-1">Ready to explore?</h3>
        <p className="text-sm text-[#71717a] mb-4">Jump into any module and start managing your agency</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-colors">
            <LayoutDashboard size={15} /> Open Cockpit
          </Link>
          <Link to="/crm" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1a1f] hover:bg-[#222228] text-[#fafafa] border border-[#27272a] text-sm font-medium transition-colors">
            <TrendingUp size={15} /> View CRM
          </Link>
          <Link to="/finance" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1a1f] hover:bg-[#222228] text-[#fafafa] border border-[#27272a] text-sm font-medium transition-colors">
            <Wallet size={15} /> Financial Center
          </Link>
        </div>
      </Card>

      {/* Download Section */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Package size={20} className="text-emerald-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-semibold text-[#fafafa] mb-1">Download the Template</h3>
            <p className="text-sm text-[#71717a] mb-4 leading-relaxed">
              Get the complete source code — all API routes, frontend components, database schema, and seed data.
              The ZIP includes a README with setup instructions. You will need a free Supabase account for the database.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="bg-[#09090b] border border-[#27272a] rounded-lg p-3">
                <p className="text-xs text-[#71717a] mb-1">Included</p>
                <p className="text-sm font-medium text-[#fafafa]">45 source files</p>
              </div>
              <div className="bg-[#09090b] border border-[#27272a] rounded-lg p-3">
                <p className="text-xs text-[#71717a] mb-1">Stack</p>
                <p className="text-sm font-medium text-[#fafafa]">React + Vite + TS</p>
              </div>
              <div className="bg-[#09090b] border border-[#27272a] rounded-lg p-3">
                <p className="text-xs text-[#71717a] mb-1">Size</p>
                <p className="text-sm font-medium text-[#fafafa]">~89 KB (ZIP)</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/api/download"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors"
              >
                <Download size={16} /> Download Source Code (ZIP)
              </a>
              <span className="text-xs text-[#52525b]">Contains: src/, api/, public/, package.json, README.md</span>
            </div>
          </div>
        </div>

        {/* Setup steps */}
        <div className="mt-6 pt-6 border-t border-[#27272a]">
          <p className="text-xs font-semibold text-[#71717a] uppercase tracking-wider mb-3">Setup after download</p>
          <div className="space-y-2.5">
            {[
              { step: '1', text: 'Unzip the file and open the folder in your terminal' },
              { step: '2', text: 'Run npm install to install all dependencies' },
              { step: '3', text: 'Create a free account at supabase.com and create a new project' },
              { step: '4', text: 'Create the 9 database tables (schema in README.md)' },
              { step: '5', text: 'Add your Supabase keys to a .env file (see README)' },
              { step: '6', text: 'Run npm run dev to start the development server' },
              { step: '7', text: 'Deploy to Vercel with: vercel --prod' },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[10px] font-bold text-emerald-400 shrink-0 mt-0.5">
                  {s.step}
                </span>
                <p className="text-sm text-[#a1a1aa]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
