import { useState, useEffect } from 'react';
import { Check, User, Building2, DollarSign, LogOut } from 'lucide-react';
import { Card, CardHeader, Button, Field, Input, Select } from '../components/ui';
import { supabase } from '../lib/supabase';

const DEFAULT_SETTINGS = {
  agencyName: 'AgencyOS Pro',
  agencyTagline: 'Digital Agency Workspace',
  userName: 'Alex Mercer',
  userRole: 'Agency Director',
  userInitials: 'AM',
  currency: 'USD',
};

export function getSettings() {
  try {
    const raw = localStorage.getItem('agencyos_settings');
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    setForm(getSettings());
  }, []);

  const set = (key: keyof typeof form, val: string) => {
    const updated = { ...form, [key]: val };
    if (key === 'userName') {
      const parts = val.trim().split(' ');
      updated.userInitials = parts.map(p => p[0]).join('').toUpperCase().slice(0, 2) || 'U';
    }
    setForm(updated);
  };

  const save = () => {
    localStorage.setItem('agencyos_settings', JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    window.dispatchEvent(new Event('agencyos_settings_changed'));
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="space-y-6 max-w-2xl">

      {/* Agency */}
      <Card>
        <CardHeader title="Agency" subtitle="Your workspace identity" />
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Agency Name">
              <Input value={form.agencyName} onChange={v => set('agencyName', v)} placeholder="My Agency" />
            </Field>
            <Field label="Tagline">
              <Input value={form.agencyTagline} onChange={v => set('agencyTagline', v)} placeholder="Digital Agency Workspace" />
            </Field>
          </div>
        </div>
      </Card>

      {/* Profile */}
      <Card>
        <CardHeader title="Your Profile" subtitle="Displayed across the workspace" />
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="text-white font-bold text-lg">{form.userInitials}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#fafafa]">{form.userName || 'Your Name'}</p>
              <p className="text-xs text-[#71717a]">{form.userRole || 'Your Role'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Display Name">
              <Input value={form.userName} onChange={v => set('userName', v)} placeholder="Alex Mercer" />
            </Field>
            <Field label="Role / Title">
              <Input value={form.userRole} onChange={v => set('userRole', v)} placeholder="Agency Director" />
            </Field>
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader title="Preferences" subtitle="Regional and display settings" />
        <div className="p-5">
          <Field label="Default Currency">
            <Select
              value={form.currency}
              onChange={v => set('currency', v)}
              options={[
                { value: 'USD', label: '$ USD — US Dollar' },
                { value: 'EUR', label: '€ EUR — Euro' },
                { value: 'GBP', label: '£ GBP — British Pound' },
                { value: 'CAD', label: '$ CAD — Canadian Dollar' },
                { value: 'AUD', label: '$ AUD — Australian Dollar' },
                { value: 'DZD', label: 'DA DZD — Algerian Dinar' },
                { value: 'MAD', label: 'MAD — Moroccan Dirham' },
              ]}
            />
          </Field>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-sm text-[#71717a] hover:text-red-400 transition-colors"
        >
          <LogOut size={14} /> Sign out
        </button>
        <Button onClick={save}>
          {saved ? <><Check size={14} /> Saved!</> : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
