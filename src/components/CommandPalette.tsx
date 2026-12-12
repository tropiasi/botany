import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Search, Sprout } from 'lucide-react';
import { SPECIES, speciesById } from '../data/species';
import { GUIDES } from '../data/guides';
import { useStore } from '../store/store';

type Result = { key: string; label: string; sub: string; to: string; icon: typeof Sprout };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    const match = (...s: string[]) => !term || s.some((x) => x.toLowerCase().includes(term));
    const plants: Result[] = state.plants
      .filter((p) => match(p.nickname, speciesById(p.speciesId)?.name ?? '', p.location))
      .map((p) => ({ key: `p${p.id}`, label: p.nickname, sub: `${speciesById(p.speciesId)?.name} · ${p.location}`, to: `/garden/${p.id}`, icon: Sprout }));
    const species: Result[] = SPECIES.filter((s) => match(s.name, s.scientific, ...s.aka, s.origin)).map((s) => ({
      key: `s${s.id}`, label: s.name, sub: s.scientific, to: `/encyclopedia/${s.id}`, icon: BookOpen,
    }));
    const guides: Result[] = GUIDES.filter((g) => match(g.title, g.summary)).map((g) => ({
      key: `g${g.id}`, label: g.title, sub: 'Growing guide', to: `/guides/${g.id}`, icon: Compass,
    }));
    return [...plants, ...species, ...guides].slice(0, term ? 12 : 8);
  }, [q, state.plants]);

  if (!open) return null;
  const go = (r: Result) => {
    navigate(r.to);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[65] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Quick search">
      <div className="absolute inset-0 animate-fade-in bg-forest-950/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl animate-scale-in overflow-hidden rounded-3xl bg-cream-50 shadow-lift">
        <div className="flex items-center gap-3 border-b border-forest-900/5 px-5">
          <Search className="h-5 w-5 text-forest-800/40" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') setActive((a) => Math.min(results.length - 1, a + 1));
              if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
              if (e.key === 'Enter' && results[active]) go(results[active]);
            }}
            placeholder="Search plants, species and guides…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-forest-900/35"
          />
          <kbd className="rounded-md bg-forest-900/5 px-1.5 py-0.5 text-[10px] font-semibold text-forest-800/60">ESC</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-forest-800/50">Nothing found for “{q}”.</li>}
          {results.map((r, i) => (
            <li key={r.key}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${i === active ? 'bg-forest-800 text-cream-50' : 'text-forest-900'}`}
              >
                <r.icon className={`h-4 w-4 ${i === active ? 'text-lime-400' : 'text-forest-700/60'}`} />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{r.label}</span>
                  <span className={`block text-xs ${i === active ? 'text-cream-50/60' : 'text-forest-800/50'}`}>{r.sub}</span>
                </span>
                <ArrowRight className={`h-4 w-4 transition ${i === active ? 'opacity-100' : 'opacity-0'}`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
