import { apiFetch } from '../lib/api';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, TrendingUp, FolderKanban, CheckCircle2, Wallet, Calendar, ArrowRight, X } from 'lucide-react';

interface SearchResult {
  type: string;
  id: number;
  label: string;
  sub: string;
  route: string;
  icon: string;
}

const iconMap: Record<string, typeof Users> = {
  users: Users,
  trending: TrendingUp,
  folder: FolderKanban,
  check: CheckCircle2,
  wallet: Wallet,
  calendar: Calendar,
};

const typeColors: Record<string, string> = {
  client: 'text-blue-400',
  deal: 'text-emerald-400',
  project: 'text-purple-400',
  task: 'text-amber-400',
  invoice: 'text-emerald-400',
  appointment: 'text-blue-400',
};

export default function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await apiFetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
        setSelectedIdx(0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  const handleSelect = (result: SearchResult) => {
    navigate(result.route);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      handleSelect(results[selectedIdx]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-xl bg-[#131316] border border-[#27272a] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#27272a]">
          <Search size={18} className="text-[#52525b] shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search clients, deals, projects, tasks, invoices..."
            className="flex-1 bg-transparent text-sm text-[#fafafa] focus:outline-none placeholder:text-[#52525b]"
          />
          <button onClick={onClose} className="text-[#52525b] hover:text-[#fafafa] transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 border-2 border-[#27272a] border-t-emerald-500 rounded-full animate-spin" />
            </div>
          )}

          {!loading && query.trim() && results.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm text-[#71717a]">No results for "{query}"</p>
              <p className="text-xs text-[#52525b] mt-1">Try searching for a client name, deal title, or invoice number</p>
            </div>
          )}

          {!loading && !query.trim() && (
            <div className="py-8 text-center">
              <p className="text-sm text-[#71717a]">Type to search across all data</p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                {['Clients', 'Deals', 'Projects', 'Tasks', 'Invoices', 'Meetings'].map(t => (
                  <span key={t} className="text-xs text-[#52525b] bg-[#1a1a1f] border border-[#27272a] rounded-md px-2 py-1">{t}</span>
                ))}
              </div>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="py-2">
              {results.map((r, i) => {
                const Icon = iconMap[r.icon] || Search;
                return (
                  <button
                    key={`${r.type}-${r.id}`}
                    onClick={() => handleSelect(r)}
                    onMouseEnter={() => setSelectedIdx(i)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                      i === selectedIdx ? 'bg-[#1a1a1f]' : 'hover:bg-[#1a1a1f]/50'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg bg-[#1a1a1f] border border-[#27272a] flex items-center justify-center shrink-0 ${typeColors[r.type] || 'text-zinc-400'}`}>
                      <Icon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#fafafa] truncate">{r.label}</p>
                      <p className="text-xs text-[#71717a] truncate">{r.sub}</p>
                    </div>
                    {i === selectedIdx && <ArrowRight size={14} className="text-[#52525b] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#27272a] text-[10px] text-[#52525b]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><kbd className="border border-[#27272a] rounded px-1 py-0.5">↑↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="border border-[#27272a] rounded px-1 py-0.5">↵</kbd> select</span>
            <span className="flex items-center gap-1"><kbd className="border border-[#27272a] rounded px-1 py-0.5">esc</kbd> close</span>
          </div>
          {results.length > 0 && <span>{results.length} result{results.length !== 1 ? 's' : ''}</span>}
        </div>
      </div>
    </div>
  );
}
