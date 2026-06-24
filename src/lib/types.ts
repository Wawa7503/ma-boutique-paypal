export interface Client {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: string;
  industry: string;
  address: string;
  contract_type: string;
  contract_value: number;
  technical_access: string;
  notes: string;
  created_at: string;
}

export interface Deal {
  id: number;
  client_id: number;
  title: string;
  value: number;
  stage: string;
  owner: string;
  expected_close: string;
  notes: string;
  created_at: string;
  clients?: { name: string; company: string };
}

export interface Project {
  id: number;
  client_id: number;
  name: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  budget: number;
  team_lead: string;
  description: string;
  created_at: string;
  clients?: { name: string; company: string };
}

export interface Task {
  id: number;
  project_id: number;
  title: string;
  status: string;
  assignee: string;
  priority: string;
  due_date: string;
  created_at: string;
  projects?: { name: string };
}

export interface Invoice {
  id: number;
  client_id: number;
  project_id: number | null;
  number: string;
  amount: number;
  status: string;
  issue_date: string;
  due_date: string;
  created_at: string;
  clients?: { name: string; company: string };
  projects?: any; // Utilise 'any' pour autoriser la structure utilisée dans Finance.tsx
}
export interface Expense {
  id: number;
  project_id: number | null;
  category: string;
  amount: number;
  date: string;
  description: string;
  vendor: string;
  projects?: { name: string };
}

export interface Appointment {
  id: number;
  client_id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  attendees: string;
  notes: string;
  clients?: { name: string; company: string };
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  priority: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  email: string;
  capacity: number;
}
