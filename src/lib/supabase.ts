import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isConfigured = url && !url.includes('YOUR_') && url.startsWith('https://') && key && key.length > 20;

// En mode démo (pas de Supabase configuré), on crée un client factice
export const supabase = createClient(
  isConfigured ? url : 'https://demo.supabase.co',
  isConfigured ? key : 'demo-key-not-connected-to-real-db'
);

export const supabaseConfigured = !!isConfigured;
