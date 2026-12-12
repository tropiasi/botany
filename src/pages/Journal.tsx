import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NotebookPen, Plus, Pencil, Trash2, Sprout, Tag } from 'lucide-react';
import { useStore } from '../store/store';
import { PageHeader, SearchInput, EmptyState } from '../components/ui';
import { JournalModal, MOODS, WEATHER } from '../components/forms';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toast';
import { formatDate, parseDate } from '../lib/dates';
import type { JournalEntry, Mood } from '../types';

export default function Journal() {
  const { state, actions } = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [plant, setPlant] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | undefined>();
  const [deleting, setDeleting] = useState<JournalEntry | undefined>();
  const [expanded, setExpanded] = useState<string | null>(null);

  const tags = Array.from(new Set(state.journal.flatMap((j) => j.tags))).sort();
  const entries = useMemo(() => {
    const term = q.trim().toLowerCase();
    return state.journal
      .filter((j) => !term || [j.title, j.body, ...j.tags].some((x) => x.toLowerCase().includes(term)))
      .filter((j) => !tag || j.tags.includes(tag))
      .filter((j) => !mood || j.mood === mood)
      .filter((j) => !plant || j.plantId === plant)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.journal, q, tag, mood, plant]);

  const groups = useMemo(() => {
    const g = new Map<string, JournalEntry[]>();
    for (const e of entries) {
      const k = parseDate(e.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      g.set(k, [...(g.get(k) ?? []), e]);
    }
    return Array.from(g.entries());
  }, [entries]);

  return (
    <div>
      <PageHeader
        eyebrow="Gardening journal"
        title="Stories from the garden"
        subtitle="Capture first blooms, tough lessons and small victories. Your journal becomes the memory of your garden."
        actions={<button className="btn-primary" onClick={() => { setEditing(undefined); setOpen(true); }}><Plus className="h-4 w-4" /> New entry</button>}
      />

      {state.journal.length === 0 ? (
        <EmptyState icon={NotebookPen} title="An empty page" text="Write your first entry: what’s growing, what surprised you, what you’d do differently." action={<button className="btn-primary" onClick={() => setOpen(true)}>Write first entry</button>} />
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <SearchInput value={q} onChange={setQ} placeholder="Search entries…" className="flex-1" />
              <select className="input w-auto rounded-full" value={plant} onChange={(e) => setPlant(e.target.value)} aria-label="Filter by plant">
                <option value="">All plants</option>
                {state.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
              </select>
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {(Object.keys(MOODS) as Mood[]).map((m) => (
                <button key={m} onClick={() => setMood(mood === m ? null : m)} className={`${mood === m ? 'chip-on' : 'chip-off'} shrink-0`}>{MOODS[m]} {m}</button>
              ))}
              {tags.map((t) => (
                <button key={t} onClick={() => setTag(tag === t ? null : t)} className={`${tag === t ? 'chip-on' : 'chip-off'} shrink-0`}><Tag className="h-3 w-3" />{t}</button>
              ))}
            </div>
          </div>

          {entries.length === 0 ? (
            <EmptyState icon={NotebookPen} title="No matching entries" text="Try a different search or filter." />
          ) : (
            <div className="space-y-10">
              {groups.map(([month, list]) => (
                <section key={month}>
                  <h2 className="mb-4 font-display text-xl font-semibold text-earth-700">{month}</h2>
                  <div className="relative space-y-4 border-l-2 border-forest-900/[0.08] pl-6 sm:pl-8">
                    {list.map((j) => {
                      const p = state.plants.find((x) => x.id === j.plantId);
                      const isOpen = expanded === j.id;
                      return (
                        <article key={j.id} className="card group relative animate-fade-up p-5 sm:p-6">
                          <span className="absolute -left-[33px] top-7 flex h-4 w-4 items-center justify-center rounded-full bg-lime-400 ring-4 ring-cream-100 sm:-left-[41px]" />
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-xs text-forest-800/50">
                                {formatDate(j.date, { weekday: 'long', month: 'long', day: 'numeric' })} · {WEATHER[j.weather]} {j.weather} · {MOODS[j.mood]} {j.mood}
                              </p>
                              <h3 className="mt-1 text-2xl font-semibold text-forest-900">{j.title}</h3>
                            </div>
                            <div className="flex transition sm:opacity-0 sm:group-hover:opacity-100">
                              <button className="icon-btn h-9 w-9" onClick={() => { setEditing(j); setOpen(true); }} aria-label="Edit entry"><Pencil className="h-4 w-4" /></button>
                              <button className="icon-btn h-9 w-9 hover:text-clay-600" onClick={() => setDeleting(j)} aria-label="Delete entry"><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </div>
                          <p className={`mt-3 whitespace-pre-line text-[15px] leading-relaxed text-forest-800/80 ${isOpen ? '' : 'line-clamp-3'}`}>{j.body}</p>
                          {j.body.length > 220 && (
                            <button className="mt-1 text-xs font-semibold text-forest-600 hover:underline" onClick={() => setExpanded(isOpen ? null : j.id)}>{isOpen ? 'Show less' : 'Read more'}</button>
                          )}
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {p && <Link to={`/garden/${p.id}`} className="pill bg-forest-100 text-forest-700 hover:bg-forest-200"><Sprout className="h-3 w-3" /> {p.nickname}</Link>}
                            {j.tags.map((t) => <button key={t} onClick={() => setTag(t)} className="pill bg-cream-300 text-earth-700 hover:bg-cream-400">#{t}</button>)}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      <JournalModal open={open} onClose={() => setOpen(false)} entry={editing} />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        title="Delete entry?"
        message={`“${deleting?.title}” will be permanently removed.`}
        onConfirm={() => { if (deleting) { actions.deleteJournal(deleting.id); toast('Entry deleted', { tone: 'info' }); } }}
      />
    </div>
  );
}
