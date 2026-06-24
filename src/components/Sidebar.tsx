import { NavLink } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, FolderKanban, Users, Wallet, Share2, BookOpen, X, UserCog, Settings, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getSettings } from '../pages/Settings';

const navItems = [
  { to: '/', label: 'Cockpit', icon: LayoutDashboard },
  { to: '/crm', label: 'CRM & Sales', icon: TrendingUp },
  { to: '/projects', label: 'Projects & Tasks', icon: FolderKanban },
  { to: '/clients', label: 'Client Portfolio', icon: Users },
  { to: '/finance', label: 'Financial Center', icon: Wallet },
  { to: '/portal', label: 'Client Portal', icon: Share2 },
  { to: '/team', label: 'Team', icon: UserCog },
];

const helpItems = [
  { to: '/guide', label: 'How It Works', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose, onSignOut }: { open: boolean; onClose: () => void; onSignOut: () => void }) {
  const [profile, setProfile] = useState({ userName: 'Alex Mercer', userRole: 'Agency Director', userInitials: 'AM', agencyName: 'AgencyOS Pro' });

  const loadProfile = () => {
    const s = getSettings();
    setProfile({ userName: s.userName, userRole: s.userRole, userInitials: s.userInitials, agencyName: s.agencyName });
  };

  useEffect(() => {
    loadProfile();
    window.addEventListener('agencyos_settings_changed', loadProfile);
    return () => window.removeEventListener('agencyos_settings_changed', loadProfile);
  }, []);

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#0c0c0e] border-r border-[#1e1e22] flex flex-col transition-transform ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#1e1e22]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-[#fafafa] tracking-tight truncate max-w-[130px]">{profile.agencyName}</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-[#71717a]">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-semibold text-[#52525b] uppercase tracking-wider">Workspace</p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1a1a1f] text-[#fafafa]'
                    : 'text-[#71717a] hover:text-[#fafafa] hover:bg-[#131316]'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-[#1e1e22]">
          <p className="px-3 mb-2 text-[10px] font-semibold text-[#52525b] uppercase tracking-wider">System</p>
          {helpItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1a1a1f] text-[#fafafa]'
                    : 'text-[#71717a] hover:text-[#fafafa] hover:bg-[#131316]'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="px-3 py-4 border-t border-[#1e1e22]">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg group">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shrink-0">
              <span className="text-white font-semibold text-xs">{profile.userInitials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#fafafa] truncate">{profile.userName}</p>
              <p className="text-xs text-[#52525b] truncate">{profile.userRole}</p>
            </div>
            <button
              onClick={onSignOut}
              title="Sign out"
              className="text-[#52525b] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
