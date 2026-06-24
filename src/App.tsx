import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import GlobalSearch from './components/GlobalSearch';
import Cockpit from './pages/Cockpit';
import CRM from './pages/CRM';
import Projects from './pages/Projects';
import Clients from './pages/Clients';
import Finance from './pages/Finance';
import Portal from './pages/Portal';
import Guide from './pages/Guide';
import Team from './pages/Team';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { supabase, supabaseConfigured } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';

const pageTitles: Record<string, string> = {
  '/': 'Cockpit',
  '/crm': 'CRM & Sales',
  '/projects': 'Projects & Tasks',
  '/clients': 'Client Portfolio',
  '/finance': 'Financial Center',
  '/portal': 'Client Portal',
  '/guide': 'How It Works',
  '/team': 'Team',
  '/settings': 'Settings',
};

function Layout({ children, onSignOut }: { children: React.ReactNode; onSignOut: () => void }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'AgencyOS Pro';

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onSignOut={onSignOut} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onMenuClick={() => setSidebarOpen(true)} onSearchClick={() => setSearchOpen(true)} title={title} />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

function Page({ children, onSignOut }: { children: React.ReactNode; onSignOut: () => void }) {
  return <Layout onSignOut={onSignOut}>{children}</Layout>;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!supabaseConfigured) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    }).catch(() => setAuthLoading(false));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    if (supabaseConfigured) await supabase.auth.signOut();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (supabaseConfigured && !session) return <Login />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Page onSignOut={handleSignOut}><Cockpit /></Page>} />
        <Route path="/crm" element={<Page onSignOut={handleSignOut}><CRM /></Page>} />
        <Route path="/projects" element={<Page onSignOut={handleSignOut}><Projects /></Page>} />
        <Route path="/clients" element={<Page onSignOut={handleSignOut}><Clients /></Page>} />
        <Route path="/finance" element={<Page onSignOut={handleSignOut}><Finance /></Page>} />
        <Route path="/portal" element={<Page onSignOut={handleSignOut}><Portal /></Page>} />
        <Route path="/guide" element={<Page onSignOut={handleSignOut}><Guide /></Page>} />
        <Route path="/team" element={<Page onSignOut={handleSignOut}><Team /></Page>} />
        <Route path="/settings" element={<Page onSignOut={handleSignOut}><Settings /></Page>} />
      </Routes>
      <Analytics />
    </BrowserRouter>
  );
}
