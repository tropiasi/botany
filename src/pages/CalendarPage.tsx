import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, ListTodo, AlertCircle } from 'lucide-react';
import { useStore, buildAgenda } from '../store/store';
import { PageHeader, Segmented, CARE_META } from '../components/ui';
import { AgendaRow } from '../components/AgendaRow';
import { TaskModal } from '../components/forms';
import { addDays, formatDate, monthMatrix, parseDate, today } from '../lib/dates';
import type { AgendaItem } from '../types';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
type Filter = 'all' | 'water' | 'fertilize' | 'custom';
const dotColor: Record<AgendaItem['kind'], string> = { water: 'bg-sky-500', fertilize: 'bg-lime-500', custom: 'bg-earth-500' };

export default function CalendarPage() {
  const { state } = useStore();
  const t = today();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [selected, setSelected] = useState(t);
  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [filter, setFilter] = useState<Filter>('all');
  const [taskOpen, setTaskOpen] = useState(false);

  const cells = useMemo(() => monthMatrix(cursor.y, cursor.m), [cursor]);
  const agenda = useMemo(() => {
    const end = view === 'month' ? cells[cells.length - 1] : addDays(t, 30);
    const items = buildAgenda(state, '0000-01-01', end, true);
    return filter === 'all' ? items : items.filter((i) => i.kind === filter);
  }, [state, cells, view, filter, t]);

  const byDay = useMemo(() => {
    const m = new Map<string, AgendaItem[]>();
    for (const a of agenda) m.set(a.date, [...(m.get(a.date) ?? []), a]);
    return m;
  }, [agenda]);

  const overdue = agenda.filter((a) => a.overdue);
  const selectedItems = byDay.get(selected) ?? [];
  const monthLabel = parseDate(`${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}-01`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const shift = (n: number) => setCursor(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const goToday = () => { const d = new Date(); setCursor({ y: d.getFullYear(), m: d.getMonth() }); setSelected(t); };

  const agendaGroups = useMemo(() => {
    const g = new Map<string, AgendaItem[]>();
    for (const a of agenda.filter((x) => !x.done)) {
      const key = a.overdue ? 'overdue' : a.date;
      g.set(key, [...(g.get(key) ?? []), a]);
    }
    return Array.from(g.entries());
  }, [agenda]);

  return (
    <div>
      <PageHeader
        eyebrow="Care calendar"
        title="Watering & feeding, perfectly timed"
        subtitle="Schedules are generated from each plant’s watering and fertilizing intervals. Tick a task off and the next one is planned automatically."
        actions={<button className="btn-primary" onClick={() => setTaskOpen(true)}><Plus className="h-4 w-4" /> New reminder</button>}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented value={view} onChange={setView} options={[{ value: 'month', label: <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Month</span> }, { value: 'agenda', label: <span className="flex items-center gap-1.5"><ListTodo className="h-3.5 w-3.5" /> Agenda</span> }]} />
        <div className="flex flex-wrap gap-2">
          {(['all', 'water', 'fertilize', 'custom'] as Filter[]).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'chip-on' : 'chip-off'}>
              {f !== 'all' && <span className={`h-2 w-2 rounded-full ${dotColor[f]}`} />}
              {f === 'all' ? 'All tasks' : f === 'custom' ? 'Reminders' : CARE_META[f].label}
            </button>
          ))}
        </div>
      </div>

      {overdue.length > 0 && (
        <div className="mb-5 flex animate-fade-up items-center gap-3 rounded-2xl border border-clay-500/20 bg-clay-500/[0.07] px-4 py-3 text-sm text-clay-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{overdue.length} overdue task{overdue.length === 1 ? '' : 's'}: your plants are thirsty!</span>
          {view === 'month' && <button className="font-semibold underline-offset-2 hover:underline" onClick={() => setView('agenda')}>Review</button>}
        </div>
      )}

      {view === 'month' ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="card animate-fade-up p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between px-1">
              <h2 className="text-2xl font-semibold capitalize text-forest-900">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button className="btn-ghost px-3 py-1.5 text-xs" onClick={goToday}>Today</button>
                <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft className="h-5 w-5" /></button>
                <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month"><ChevronRight className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-forest-800/40">
              {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d) => {
                const items = byDay.get(d) ?? [];
                const inMonth = parseDate(d).getMonth() === cursor.m;
                const isToday = d === t;
                const isSel = d === selected;
                const open = items.filter((i) => !i.done);
                return (
                  <button
                    key={d}
                    onClick={() => setSelected(d)}
                    className={`group relative flex min-h-[64px] flex-col rounded-2xl p-1.5 text-left transition sm:min-h-[96px] sm:p-2 ${
                      isSel ? 'bg-forest-800 text-cream-50 shadow-lift' : inMonth ? 'bg-cream-50 hover:bg-white hover:shadow-soft' : 'bg-transparent text-forest-800/30 hover:bg-cream-50/60'
                    }`}
                  >
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${isToday ? (isSel ? 'bg-lime-400 text-forest-950' : 'bg-forest-800 text-cream-50') : ''}`}>
                      {parseDate(d).getDate()}
                    </span>
                    <div className="mt-auto hidden space-y-0.5 sm:block">
                      {open.slice(0, 2).map((i) => (
                        <p key={i.key} className={`flex items-center gap-1 truncate text-[10px] ${isSel ? 'text-cream-50/80' : 'text-forest-800/70'}`}>
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor[i.kind]}`} />
                          <span className="truncate">{i.title}</span>
                        </p>
                      ))}
                      {open.length > 2 && <p className={`text-[10px] font-semibold ${isSel ? 'text-lime-300' : 'text-forest-600'}`}>+{open.length - 2} more</p>}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-0.5 sm:hidden">
                      {open.slice(0, 4).map((i) => <span key={i.key} className={`h-1.5 w-1.5 rounded-full ${dotColor[i.kind]}`} />)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="card h-fit animate-fade-up p-5 xl:sticky xl:top-6">
            <p className="eyebrow">{selected === t ? 'Today' : parseDate(selected).toLocaleDateString(undefined, { weekday: 'long' })}</p>
            <h3 className="text-2xl font-semibold text-forest-900">{formatDate(selected, { month: 'long', day: 'numeric' })}</h3>
            <ul className="-mx-2 mt-4 space-y-1">
              {selectedItems.length === 0 && <li className="px-2 py-8 text-center text-sm text-forest-800/50">Nothing scheduled. Enjoy the garden 🌿</li>}
              {selectedItems.map((i) => <AgendaRow key={i.key} item={i} showDate={false} allowDelete />)}
            </ul>
            <button className="btn-outline mt-4 w-full" onClick={() => setTaskOpen(true)}><Plus className="h-4 w-4" /> Add reminder for this day</button>
          </aside>
        </div>
      ) : (
        <div className="card animate-fade-up p-5 sm:p-6">
          {agendaGroups.length === 0 && <p className="py-10 text-center text-sm text-forest-800/50">All clear for the next 30 days.</p>}
          <div className="space-y-6">
            {agendaGroups.map(([key, items]) => (
              <section key={key}>
                <h3 className={`mb-2 text-sm font-semibold ${key === 'overdue' ? 'text-clay-600' : 'text-forest-900'}`}>
                  {key === 'overdue' ? 'Overdue' : key === t ? 'Today' : formatDate(key, { weekday: 'long', month: 'short', day: 'numeric' })}
                </h3>
                <ul className="-mx-2 divide-y divide-forest-900/[0.04]">
                  {items.map((i) => <AgendaRow key={i.key} item={i} showDate={key === 'overdue'} allowDelete />)}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      <TaskModal open={taskOpen} onClose={() => setTaskOpen(false)} date={view === 'month' ? selected : t} />
    </div>
  );
}
