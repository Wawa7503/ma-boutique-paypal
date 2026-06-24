import JSZip from 'jszip';

// Use Vite's import.meta.glob with eager: true to embed all source files
// as raw text directly in the JS bundle at build time.
// No server access needed — everything is client-side.
const sourceFiles = import.meta.glob('/api/*.js', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const srcFiles = import.meta.glob('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const publicFiles = import.meta.glob('/public/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const configFiles = import.meta.glob(
  '/{package.json,tsconfig.json,tsconfig.app.json,tsconfig.node.json,vite.config.ts,index.html}',
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

export async function downloadSource() {
  const zip = new JSZip();

  // Add API routes
  for (const [path, content] of Object.entries(sourceFiles)) {
    if (path.includes('db-client') || path.includes('db-wake')) continue;
    zip.file(path.replace(/^\//, ''), content);
  }

  // Add source files
  for (const [path, content] of Object.entries(srcFiles)) {
    zip.file(path.replace(/^\//, ''), content);
  }

  // Add public files
  for (const [path, content] of Object.entries(publicFiles)) {
    zip.file(path.replace(/^\//, ''), content);
  }

  // Add config files
  for (const [path, content] of Object.entries(configFiles)) {
    zip.file(path.replace(/^\//, ''), content);
  }

  // Add README
  zip.file('README.md', getReadme());

  // Add .env.example
  zip.file('.env.example', getEnvExample());

  // Generate the zip as a Blob
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });

  // Trigger download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agencyos-pro.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getReadme(): string {
  return `# AgencyOS Pro — Agency Management

A high-ticket agency/freelance management platform built with Vite + React + TypeScript + Tailwind CSS + Supabase.

## Quick Start

\`\`\`bash
npm install
npm run dev
\`\`\`

## Tech Stack

- Frontend: React 19 + TypeScript + Tailwind CSS v4
- Backend: Vercel Serverless API routes (Node.js)
- Database: Supabase (PostgreSQL)
- Icons: lucide-react
- Routing: react-router-dom

## Environment Variables

Create a .env file (see .env.example) with your Supabase credentials:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
\`\`\`

## Database Schema (9 tables)

1. clients — Client database (id, name, company, email, phone, status, industry, address, contract_type, contract_value, technical_access, notes)
2. deals — CRM pipeline (id, client_id, title, value, stage, owner, expected_close, notes)
3. projects — Project tracking (id, client_id, name, status, progress, start_date, end_date, budget, team_lead, description)
4. tasks — Task board (id, project_id, title, status, assignee, priority, due_date)
5. invoices — Invoice tracker (id, client_id, project_id, number, amount, status, issue_date, due_date)
6. expenses — Expense log (id, project_id, category, amount, date, description, vendor)
7. appointments — Meeting scheduler (id, client_id, title, date, time, location, attendees, notes)
8. notifications — System alerts (id, type, title, message, date, read, priority)
9. team_members — Team directory (id, name, role, email, capacity)

## Pages

- / — Cockpit (dashboard with KPIs, notifications, meetings, urgent tasks)
- /crm — CRM & Sales (6-stage kanban pipeline)
- /projects — Projects & Tasks (project cards + task board)
- /clients — Client Portfolio (searchable database + detail drawer)
- /finance — Financial Center (invoices, expenses, margin calculation)
- /portal — Client Portal (shareable read-only project view)
- /guide — How It Works (step-by-step walkthrough)

## API Routes

- /api/clients — CRUD for clients
- /api/deals — CRUD for deals (with manual client join)
- /api/projects — CRUD for projects (with manual client join)
- /api/tasks — CRUD for tasks (with manual project join)
- /api/invoices — CRUD for invoices (with manual client join)
- /api/expenses — CRUD for expenses (with manual project join)
- /api/appointments — CRUD for appointments (with manual client join)
- /api/notifications — CRUD for notifications
- /api/team — CRUD for team members
- /api/search — Global search across all tables

## Build & Deploy

\`\`\`bash
npm run build
\`\`\`

Deploy to Vercel with the vercel CLI or connect your GitHub repo.
`;
}

function getEnvExample(): string {
  return `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Optional: Google OAuth (for client portal auth)
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_AUTH_PROXY=https://your-auth-proxy-url
`;
}
