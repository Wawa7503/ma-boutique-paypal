import { supabase, supabaseConfigured } from './supabase';

/**
 * Authenticated fetch — automatically includes the Supabase Bearer token.
 * In demo mode (no Supabase configured), behaves like a normal fetch.
 */
export async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  if (!supabaseConfigured) {
    return fetch(url, options);
  }

  try {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;

    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    return fetch(url, options);
  }
}
