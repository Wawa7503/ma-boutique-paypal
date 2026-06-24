import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-white font-bold text-lg">N</span>
          </div>
          <div>
            <p className="text-lg font-bold text-[#fafafa] tracking-tight leading-none">AgencyOS Pro</p>
            <p className="text-xs text-[#52525b] mt-0.5">Agency Hub</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-[#0c0c0e] border border-[#1e1e22] rounded-2xl p-8 shadow-xl">
          <h1 className="text-xl font-semibold text-[#fafafa] mb-1">Welcome back</h1>
          <p className="text-sm text-[#71717a] mb-8">Sign in to your agency workspace</p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#a1a1aa] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="you@agency.com"
                className="w-full bg-[#131316] border border-[#27272a] text-[#fafafa] text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-emerald-500 transition-colors placeholder-[#3f3f46]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#a1a1aa] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                className="w-full bg-[#131316] border border-[#27272a] text-[#fafafa] text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-emerald-500 transition-colors placeholder-[#3f3f46]"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5 text-xs text-red-400">
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg py-2.5 transition-colors mt-2"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <div className="relative my-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#27272a]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#0c0c0e] px-3 text-xs text-[#3f3f46]">or</span>
              </div>
            </div>

            <button
              onClick={() => { setEmail('demo@agencyospro.io'); setPassword('agency2026'); }}
              className="w-full bg-[#131316] hover:bg-[#1a1a1f] border border-[#27272a] hover:border-[#3f3f46] text-[#a1a1aa] hover:text-[#fafafa] font-medium text-sm rounded-lg py-2.5 transition-colors"
            >
              ✦ Fill Demo Credentials
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#3f3f46] mt-6">
          AgencyOS Pro — Secure workspace
        </p>
      </div>
    </div>
  );
}
