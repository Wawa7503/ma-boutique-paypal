import { Menu, Search, Bell } from 'lucide-react';

export default function TopBar({ onMenuClick, onSearchClick, title }: { onMenuClick: () => void; onSearchClick: () => void; title: string }) {
  return (
    <header className="sticky top-0 z-20 h-16 bg-[#09090b]/80 backdrop-blur-md border-b border-[#1e1e22] flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-[#a1a1aa] hover:text-[#fafafa]">
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-[#fafafa]">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onSearchClick}
          className="hidden md:flex items-center gap-2 bg-[#131316] border border-[#27272a] rounded-lg px-3 py-1.5 w-64 hover:border-[#3f3f46] transition-colors"
        >
          <Search size={14} className="text-[#52525b]" />
          <span className="text-sm text-[#52525b] flex-1 text-left">Search...</span>
          <kbd className="text-[10px] text-[#52525b] border border-[#27272a] rounded px-1.5 py-0.5">⌘K</kbd>
        </button>
        <button
          onClick={onSearchClick}
          className="md:hidden p-2 text-[#a1a1aa] hover:text-[#fafafa] hover:bg-[#131316] rounded-lg transition-colors"
        >
          <Search size={18} />
        </button>
        <button className="relative p-2 text-[#a1a1aa] hover:text-[#fafafa] hover:bg-[#131316] rounded-lg transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-[#09090b]" />
        </button>
      </div>
    </header>
  );
}
