import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, ChevronRight, Droplets, FlaskConical, Apple, NotebookPen, BellPlus, MapPin, CalendarDays, Sprout, Plus, X,
} from 'lucide-react';
import { useStore, nextDue } from '../store/store';
import { speciesById } from '../data/species';
import { STAGES, type CareType } from '../types';
import { PlantImage } from '../components/PlantImage';
import { StageTimeline } from '../components/StageTimeline';
import { CARE_META, CareIcon, EmptyState, ProgressRing, StarRating } from '../components/ui';
import { HarvestModal, JournalModal, PlantFormModal, TaskModal, MOODS } from '../components/forms';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toast';
import { ageLabel, diffDays, formatDate, relativeDay, today } from '../lib/dates';
import { formatWeight, harvestKg } from '../lib/units';

export default function PlantDetail() {
  const { id = '' } = useParams();
  const { state, actions } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [modal, setModal] = useState<null | 'edit' | 'delete' | 'harvest' | 'journal' | 'task'>(null);
  const [careNote, setCareNote] = useState('');
  const [careType, setCareType] = useState<CareType>('prune');

  const p = state.plants.find((x) => x.id === id);
  if (!p) {
    return <EmptyState icon={Sprout} title="Plant not found" text="It may have been removed from your garden." action={<Link className="btn-primary" to="/garden">Back to garden</Link>} />;
  }
  const s = speciesById(p.speciesId)!;
  const logs = state.logs.filter((l) => l.plantId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const harvests = state.harvests.filter((h) => h.plantId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const journal = state.journal.filter((j) => j.plantId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  const totalKg = harvests.reduce((sum, h) => sum + harvestKg(h), 0);
  const progress = p.stage / (STAGES.length - 1);
  const daysGrowing = Math.max(0, diffDays(today(), p.plantedAt));
  const expectedLeft = Math.max(0, s.daysToHarvest - daysGrowing);

  const schedule = [
    { type: 'water' as const, every: p.waterEvery, last: p.lastWatered, icon: Droplets, tone: 'from-sky-100 to-sky-50 text-sky-700' },
    { type: 'fertilize' as const, every: p.fertilizeEvery, last: p.lastFertilized, icon: FlaskConical, tone: 'from-lime-100 to-lime-50 text-lime-800' },
  ];

  const advance = () => {
    if (p.stage >= STAGES.length - 1) return;
    actions.setStage(p.id, p.stage + 1);
    toast(`${p.nickname} reached ${STAGES[p.stage + 1]} 🎉`);
  };

  return (
    <div>
      <Link to="/garden" className="btn-ghost -ml-3 mb-4 text-sm"><ArrowLeft className="h-4 w-4" /> My garden</Link>

      <section className="grid animate-fade-up gap-6 lg:grid-cols-[1fr_1.3fr]">
        <PlantImage speciesId={p.speciesId} src={p.photo} className="aspect-[4/3] shadow-lift" rounded="rounded-4xl" zoom={false} />
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">{s.name}</p>
              <h1 className="mt-1 text-5xl font-semibold leading-none text-forest-900">{p.nickname}</h1>
              <Link to={`/encyclopedia/${s.id}`} className="mt-2 inline-flex items-center gap-1 font-display text-lg italic text-forest-700/70 hover:text-forest-600">
                {s.scientific} <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex gap-1">
              <button className="icon-btn" onClick={() => setModal('edit')} aria-label="Edit plant"><Pencil className="h-4 w-4" /></button>
              <button className="icon-btn hover:text-clay-600" onClick={() => setModal('delete')} aria-label="Delete plant"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="pill bg-forest-100 text-forest-700"><MapPin className="h-3 w-3" /> {p.location}</span>
            <span className="pill bg-earth-100 text-earth-700"><CalendarDays className="h-3 w-3" /> Planted {formatDate(p.plantedAt)}</span>
            <span className="pill bg-cream-300 text-forest-800">{ageLabel(p.plantedAt)} old</span>
            <span className={`pill ${p.health === 'Needs attention' ? 'bg-clay-500/10 text-clay-600' : 'bg-lime-100 text-lime-800'}`}>{p.health}</span>
          </div>
          {p.notes && <p className="mt-4 rounded-2xl bg-cream-200/60 p-4 text-sm leading-relaxed text-forest-800/80">{p.notes}</p>}

          <div className="mt-auto grid grid-cols-2 gap-2 pt-6 sm:grid-cols-4">
            <QuickAction icon={Droplets} label="Water" onClick={() => { actions.logCare(p.id, 'water'); toast(`${p.nickname} watered 💧`); }} />
            <QuickAction icon={FlaskConical} label="Fertilize" onClick={() => { actions.logCare(p.id, 'fertilize'); toast(`${p.nickname} fertilized`); }} />
            <QuickAction icon={Apple} label="Harvest" onClick={() => setModal('harvest')} />
            <QuickAction icon={BellPlus} label="Reminder" onClick={() => setModal('task')} />
          </div>
        </div>
      </section>

      {/* Growth */}
      <section className="card mt-8 animate-fade-up p-5 sm:p-7">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <ProgressRing value={progress} size={68} stroke={7} />
            <div>
              <h2 className="text-2xl font-semibold text-forest-900">Growth journey</h2>
              <p className="text-sm text-forest-800/55">
                {p.stage === STAGES.length - 1
                  ? 'Harvest stage reached. Enjoy the fruits of your labour!'
                  : `Currently ${STAGES[p.stage].toLowerCase()} · ${expectedLeft > 0 ? `about ${Math.round(expectedLeft / 30)} months to typical first harvest` : 'fruit expected any time now'}`}
              </p>
            </div>
          </div>
          <button className="btn-lime" onClick={advance} disabled={p.stage >= STAGES.length - 1}>
            Advance to {STAGES[Math.min(p.stage + 1, STAGES.length - 1)]} <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <StageTimeline stage={p.stage} stageDates={p.stageDates} onSelect={(i) => { actions.setStage(p.id, i); toast(`Stage set to ${STAGES[i]}`, { tone: 'info' }); }} />
        <p className="mt-4 text-center text-xs text-forest-800/40">Tap any stage to update it. Dates are recorded automatically.</p>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Schedule */}
        <div className="space-y-4">
          {schedule.map(({ type, every, last, icon: Icon, tone }) => {
            const due = nextDue(last, every, p.plantedAt);
            const overdue = !!due && due < today();
            const pct = last ? Math.min(1, diffDays(today(), last) / every) : 1;
            return (
              <div key={type} className={`rounded-3xl bg-gradient-to-br p-5 ${tone}`}>
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-semibold"><Icon className="h-5 w-5" /> {CARE_META[type].label}</p>
                  <EditableInterval value={every} onChange={(v) => actions.updatePlant(p.id, type === 'water' ? { waterEvery: v } : { fertilizeEvery: v })} />
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs opacity-70">Next due</p>
                    <p className={`font-display text-2xl font-semibold ${overdue ? 'text-clay-600' : 'text-forest-900'}`}>{due ? (overdue ? `Overdue · ${relativeDay(due)}` : relativeDay(due)) : '—'}</p>
                    <p className="text-xs opacity-70">Last: {last ? relativeDay(last) : 'never'}</p>
                  </div>
                  <button className="btn bg-white/80 text-forest-900 shadow-soft hover:bg-white" onClick={() => { actions.logCare(p.id, type); toast(`${CARE_META[type].label} logged`); }}>
                    Done today
                  </button>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/60">
                  <div className={`h-full rounded-full transition-all duration-700 ${overdue ? 'bg-clay-500' : 'bg-current'}`} style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
            );
          })}

          {/* Harvest summary */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-forest-900">Harvests</h3>
              <button className="btn-outline py-1.5 text-xs" onClick={() => setModal('harvest')}><Plus className="h-3.5 w-3.5" /> Log</button>
            </div>
            <p className="mt-1 text-sm text-forest-800/55">{harvests.length} harvest{harvests.length === 1 ? '' : 's'} · ≈ {formatWeight(totalKg, state.settings.units)} total</p>
            <ul className="mt-3 space-y-2">
              {harvests.slice(0, 5).map((h) => (
                <li key={h.id} className="flex items-center justify-between rounded-2xl bg-cream-200/50 px-3 py-2 text-sm">
                  <span className="font-medium text-forest-900">{h.quantity} {h.unit}</span>
                  <span className="text-xs text-forest-800/50">{formatDate(h.date)}</span>
                  <StarRating value={h.rating} size="sm" />
                </li>
              ))}
              {harvests.length === 0 && <li className="py-3 text-sm text-forest-800/50">No harvests yet. Patience brings sweetness.</li>}
            </ul>
          </div>
        </div>

        {/* Care history */}
        <div className="card p-5 sm:p-6">
          <h3 className="text-xl font-semibold text-forest-900">Care history</h3>
          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              actions.logCare(p.id, careType, careNote.trim() || undefined);
              setCareNote('');
              toast(`${CARE_META[careType].label} logged`);
            }}
          >
            <select className="input sm:w-40" value={careType} onChange={(e) => setCareType(e.target.value as CareType)} aria-label="Care type">
              {(Object.keys(CARE_META) as CareType[]).map((t) => <option key={t} value={t}>{CARE_META[t].label}</option>)}
            </select>
            <input className="input flex-1" value={careNote} onChange={(e) => setCareNote(e.target.value)} placeholder="Add a note (optional)" />
            <button className="btn-primary shrink-0" type="submit"><Plus className="h-4 w-4" /> Log</button>
          </form>
          <ol className="mt-5 max-h-[420px] space-y-1 overflow-y-auto pr-1">
            {logs.length === 0 && <li className="py-6 text-center text-sm text-forest-800/50">No care logged yet.</li>}
            {logs.map((l) => (
              <li key={l.id} className="group flex items-start gap-3 rounded-2xl p-2 transition hover:bg-forest-900/[0.03]">
                <CareIcon type={l.type} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-forest-900">{CARE_META[l.type].label}</p>
                  {l.note && <p className="text-xs text-forest-800/60">{l.note}</p>}
                </div>
                <span className="shrink-0 text-xs text-forest-800/45">{relativeDay(l.date)}</span>
                <button className="rounded-full p-1 text-forest-800/40 opacity-0 transition hover:bg-forest-900/5 hover:text-clay-600 group-hover:opacity-100 focus:opacity-100" onClick={() => actions.deleteLog(l.id)} aria-label="Delete log entry">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Journal */}
      <section className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-forest-900">Journal notes</h2>
          <button className="btn-outline text-xs" onClick={() => setModal('journal')}><NotebookPen className="h-4 w-4" /> Write entry</button>
        </div>
        {journal.length === 0 ? (
          <p className="card p-6 text-center text-sm text-forest-800/50">No journal entries about {p.nickname} yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {journal.map((j) => (
              <div key={j.id} className="card p-5">
                <p className="text-xs text-forest-800/50">{formatDate(j.date)} · {MOODS[j.mood]} {j.mood}</p>
                <h3 className="mt-1 text-lg font-semibold text-forest-900">{j.title}</h3>
                <p className="mt-1 line-clamp-4 whitespace-pre-line text-sm text-forest-800/70">{j.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <PlantFormModal open={modal === 'edit'} onClose={() => setModal(null)} plant={p} />
      <HarvestModal open={modal === 'harvest'} onClose={() => setModal(null)} plantId={p.id} />
      <JournalModal open={modal === 'journal'} onClose={() => setModal(null)} plantId={p.id} />
      <TaskModal open={modal === 'task'} onClose={() => setModal(null)} plantId={p.id} />
      <ConfirmDialog
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title={`Remove ${p.nickname}?`}
        message="This deletes the plant with its care history and reminders. Harvests and journal entries are kept but unlinked."
        confirmLabel="Remove plant"
        onConfirm={() => {
          actions.deletePlant(p.id);
          toast(`${p.nickname} removed`, { tone: 'info' });
          navigate('/garden');
        }}
      />
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof Droplets; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card group flex flex-col items-center gap-2 p-4 text-sm font-medium text-forest-800 transition hover:-translate-y-0.5 hover:shadow-lift active:scale-95">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-800 text-lime-300 transition group-hover:rotate-6 group-hover:bg-forest-700">
        <Icon className="h-5 w-5" />
      </span>
      {label}
    </button>
  );
}

function EditableInterval({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value);
  if (!editing)
    return (
      <button className="rounded-full bg-white/60 px-3 py-1 text-xs font-semibold transition hover:bg-white" onClick={() => { setV(value); setEditing(true); }} title="Change interval">
        Every {value} day{value === 1 ? '' : 's'}
      </button>
    );
  return (
    <form
      className="flex items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        onChange(Math.max(1, Math.min(365, v)));
        setEditing(false);
      }}
    >
      <input type="number" min={1} max={365} value={v} onChange={(e) => setV(Number(e.target.value))} autoFocus className="w-16 rounded-full border-0 bg-white px-3 py-1 text-xs text-forest-900 focus:ring-2 focus:ring-lime-400" aria-label="Interval in days" />
      <button className="rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold text-cream-50">Save</button>
    </form>
  );
}
