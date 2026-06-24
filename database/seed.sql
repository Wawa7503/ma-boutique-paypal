-- ============================================================
-- NEXUS AGENCY HUB — Seed Data (Demo)
-- Run AFTER schema.sql to populate with sample data
-- ============================================================

-- Team Members
INSERT INTO team_members (name, role, email, capacity) VALUES
  ('Alex Mercer', 'Agency Director', 'alex@nexusagency.io', 80),
  ('Sophie Chen', 'Lead Designer', 'sophie@nexusagency.io', 90),
  ('Marcus Webb', 'Full-Stack Dev', 'marcus@nexusagency.io', 75),
  ('Isla Torres', 'Project Manager', 'isla@nexusagency.io', 65),
  ('Ryan Okafor', 'SEO Specialist', 'ryan@nexusagency.io', 100);

-- Clients
INSERT INTO clients (name, company, email, phone, status, industry, address, contract_type, contract_value, technical_access, notes) VALUES
  ('James Hartwell', 'Lumen Health', 'james@lumenhealth.io', '+1 415 882 1100', 'active', 'HealthTech', '580 Market St, San Francisco, CA', 'Retainer', 84000, 'GitHub: lumenhealth-org / Figma: figma.com/lumen / AWS: us-east-1', 'HIPAA-compliant builds only. Prefers Slack for async comms.'),
  ('Dana Foley', 'Orbit Commerce', 'dana@orbitcommerce.co', '+1 212 774 3399', 'active', 'E-commerce', '350 5th Ave, New York, NY', 'Project-based', 47500, 'Shopify Admin: orbit.myshopify.com / Stripe Dashboard / Klaviyo', 'Big launch Q3. Cross-timezone — schedule standups before 2pm EST.'),
  ('Victor Reyes', 'Strata AI', 'victor@strata.ai', '+1 650 213 7788', 'active', 'AI / SaaS', '1 Hacker Way, Palo Alto, CA', 'Retainer', 120000, 'Vercel Team: strata-ai / Supabase: strata-prod / Linear Workspace', 'Very technical. Prefers GitHub PRs over Figma links.'),
  ('Priya Nair', 'Bloom Studio', 'priya@bloomstudio.co', '+1 310 990 4412', 'lead', 'Creative Agency', '222 W 6th St, Los Angeles, CA', 'Retainer', 36000, '', 'Proposal sent. Follow up by end of month.'),
  ('Ethan Graves', 'Pulsar Fintech', 'ethan@pulsarfin.com', '+1 312 555 0087', 'paused', 'Fintech', '233 S Wacker Dr, Chicago, IL', 'Project-based', 62000, 'AWS: us-west-2 / Plaid API dashboard / Stripe Atlas', 'On hold pending Series B close. Resume contact in Q4.');

-- Deals
INSERT INTO deals (client_id, title, value, stage, owner, expected_close, notes) VALUES
  (1, 'Lumen Health — Q3 Platform Rebuild', 84000, 'negotiation', 'Alex Mercer', '2026-08-15', 'Contract renewal. Scope includes mobile app redesign.'),
  (2, 'Orbit Commerce — Checkout Redesign', 22500, 'proposal', 'Isla Torres', '2026-07-30', 'Wireframes approved. Awaiting final sign-off.'),
  (3, 'Strata AI — API Dashboard V2', 55000, 'qualified', 'Alex Mercer', '2026-09-01', 'Discovery call done. Technical spec in progress.'),
  (4, 'Bloom Studio — Brand Identity', 36000, 'lead', 'Sophie Chen', '2026-08-01', 'Intro call scheduled for next week.'),
  (5, 'Pulsar Fintech — Onboarding Flow', 62000, 'won', 'Marcus Webb', '2026-05-30', 'Delivered and invoiced. Success.'),
  (1, 'Lumen Health — Mobile App', 48000, 'proposal', 'Sophie Chen', '2026-10-01', 'Extension of current retainer scope.');

-- Projects
INSERT INTO projects (client_id, name, status, progress, start_date, end_date, budget, team_lead, description) VALUES
  (1, 'Lumen Health Platform Rebuild', 'in_progress', 62, '2026-04-01', '2026-08-30', 84000, 'Alex Mercer', 'Full platform redesign including patient dashboard, mobile-responsive layouts, and HIPAA-compliant data handling.'),
  (2, 'Orbit Commerce Checkout', 'in_progress', 38, '2026-05-15', '2026-07-31', 22500, 'Isla Torres', 'Redesign the checkout flow to increase conversion rate. A/B test two variants.'),
  (3, 'Strata AI Dashboard V1', 'completed', 100, '2026-01-10', '2026-04-30', 55000, 'Marcus Webb', 'Interactive analytics dashboard for AI model monitoring and billing.'),
  (1, 'Lumen Mobile App', 'planning', 5, '2026-09-01', '2026-12-15', 48000, 'Sophie Chen', 'iOS/Android companion app for patient health tracking.'),
  (5, 'Pulsar Onboarding Flow', 'completed', 100, '2026-02-01', '2026-05-20', 62000, 'Marcus Webb', 'End-to-end KYC onboarding with Plaid and Stripe Atlas integration.');

-- Tasks
INSERT INTO tasks (project_id, title, status, assignee, priority, due_date) VALUES
  (1, 'Redesign patient dashboard wireframes', 'done', 'Sophie Chen', 'high', '2026-06-10'),
  (1, 'Implement new authentication flow', 'in_progress', 'Marcus Webb', 'high', '2026-07-01'),
  (1, 'HIPAA audit of data storage', 'in_progress', 'Alex Mercer', 'high', '2026-07-15'),
  (1, 'Migrate legacy API endpoints', 'todo', 'Marcus Webb', 'medium', '2026-07-20'),
  (1, 'QA testing — desktop breakpoints', 'todo', 'Isla Torres', 'medium', '2026-08-01'),
  (1, 'Write technical documentation', 'todo', 'Ryan Okafor', 'low', '2026-08-10'),
  (2, 'Map current checkout funnel drop-offs', 'done', 'Isla Torres', 'high', '2026-06-01'),
  (2, 'Design variant A — single page checkout', 'in_progress', 'Sophie Chen', 'high', '2026-06-28'),
  (2, 'Design variant B — stepped checkout', 'todo', 'Sophie Chen', 'high', '2026-07-05'),
  (2, 'Implement Shopify storefront API', 'todo', 'Marcus Webb', 'medium', '2026-07-15'),
  (2, 'Set up A/B test with Optimizely', 'todo', 'Ryan Okafor', 'low', '2026-07-20'),
  (4, 'Brand discovery workshop prep', 'todo', 'Isla Torres', 'medium', '2026-07-10'),
  (4, 'Competitive analysis — 5 studios', 'todo', 'Ryan Okafor', 'low', '2026-07-12');

-- Invoices
INSERT INTO invoices (client_id, project_id, number, amount, status, issue_date, due_date) VALUES
  (1, 1, 'INV-2026-001', 21000, 'paid', '2026-04-01', '2026-04-30'),
  (1, 1, 'INV-2026-002', 21000, 'paid', '2026-05-01', '2026-05-31'),
  (1, 1, 'INV-2026-003', 21000, 'pending', '2026-06-01', '2026-06-30'),
  (3, 3, 'INV-2026-004', 55000, 'paid', '2026-05-01', '2026-05-31'),
  (5, 5, 'INV-2026-005', 31000, 'paid', '2026-03-01', '2026-03-31'),
  (5, 5, 'INV-2026-006', 31000, 'paid', '2026-05-20', '2026-06-20'),
  (2, 2, 'INV-2026-007', 11250, 'pending', '2026-06-01', '2026-06-30'),
  (4, NULL, 'INV-2026-008', 9000, 'overdue', '2026-05-01', '2026-05-31');

-- Expenses
INSERT INTO expenses (project_id, category, amount, date, description, vendor) VALUES
  (1, 'Software', 890, '2026-04-05', 'Figma team subscription (annual)', 'Figma'),
  (1, 'Software', 249, '2026-05-01', 'Linear project management — monthly', 'Linear'),
  (3, 'Software', 420, '2026-02-10', 'AWS hosting — EC2 + RDS', 'Amazon Web Services'),
  (NULL, 'Salaries', 18000, '2026-06-01', 'Freelancer payroll — June', 'Payroll'),
  (NULL, 'Marketing', 1500, '2026-05-20', 'LinkedIn Ads — brand awareness', 'LinkedIn'),
  (2, 'Software', 199, '2026-06-01', 'Optimizely A/B testing — monthly', 'Optimizely'),
  (NULL, 'Office', 650, '2026-04-15', 'Co-working space monthly fee', 'WeWork'),
  (5, 'Software', 310, '2026-02-15', 'Plaid API — developer tier', 'Plaid');

-- Appointments
INSERT INTO appointments (client_id, title, date, time, location, attendees, notes) VALUES
  (1, 'Lumen Q3 Kickoff — Sprint Planning', '2026-06-25', '10:00 AM', 'Google Meet', 'Alex Mercer, James Hartwell, Marcus Webb', 'Review sprint backlog and confirm priorities.'),
  (2, 'Orbit Checkout — Design Review', '2026-06-27', '2:00 PM', 'Zoom', 'Sophie Chen, Dana Foley', 'Present Variant A wireframes for approval.'),
  (3, 'Strata AI — Dashboard V2 Discovery', '2026-07-02', '11:00 AM', 'Google Meet', 'Alex Mercer, Victor Reyes', 'Define scope for the V2 dashboard project.'),
  (4, 'Bloom Studio — Brand Intro Call', '2026-07-08', '3:00 PM', 'Zoom', 'Isla Torres, Sophie Chen, Priya Nair', 'First call with new prospect.'),
  (1, 'Lumen — HIPAA Compliance Review', '2026-07-15', '9:00 AM', 'Google Meet', 'Alex Mercer, James Hartwell', 'Walk through audit findings.');

-- Notifications
INSERT INTO notifications (type, title, message, date, read, priority) VALUES
  ('warning', 'Invoice Overdue — Bloom Studio', 'INV-2026-008 for $9,000 is 22 days overdue. Follow up immediately.', '2026-06-22T09:00:00Z', false, 'high'),
  ('success', 'Payment Received — Strata AI', 'INV-2026-004 for $55,000 has been marked as paid.', '2026-06-01T14:30:00Z', true, 'normal'),
  ('info', 'New Deal Assigned — Bloom Studio', 'Sophie Chen has been assigned the Bloom Studio brand identity deal.', '2026-06-20T10:00:00Z', false, 'normal'),
  ('warning', 'Task Overdue — HIPAA Audit', 'The HIPAA audit task for Lumen Health is due in 3 days.', '2026-06-22T08:00:00Z', false, 'high'),
  ('success', 'Project Completed — Strata AI V1', 'The Strata AI Dashboard V1 project has been marked complete.', '2026-04-30T17:00:00Z', true, 'normal'),
  ('info', 'Meeting Tomorrow — Orbit Design Review', 'Design review with Dana Foley at 2:00 PM via Zoom.', '2026-06-26T08:00:00Z', false, 'normal'),
  ('success', 'Deal Won — Pulsar Fintech', 'The Pulsar Fintech Onboarding Flow deal has been closed.', '2026-05-30T16:00:00Z', true, 'normal'),
  ('warning', 'Invoice Pending — Lumen Health', 'INV-2026-003 for $21,000 is due June 30. Follow up if not received.', '2026-06-18T09:00:00Z', false, 'normal');
