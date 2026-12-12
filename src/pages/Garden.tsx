import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sprout, LayoutGrid, List, Droplets, MapPin, Heart, AlertTriangle } from 'lucide-react';
import { useStore, nextDue } from '../store/store';
import { speciesById } from '../data/species';
import { STAGES, type GardenPlant } from '../types';
import { PageHeader, SearchInput, EmptyState, ProgressBar, Segmented } from '../components/ui';
import { PlantImage } from '../components/PlantImage';
import { PlantFormModal } from '../components/forms';
import { useToast } from '../components/Toast';
import { ageLabel, relativeDay, today, diffDays } from '../lib/dates';

type Sort = 'recent' | 'name' | 'progress' | 'thirsty';

const healthTone = { Thriving: 'bg-lime-100 text-lime-800', Good: 'bg-forest-100 text-forest-700', 'Needs attention': 'bg-clay-500/10 text-clay-600' };

export default function Garden() {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState<string | null>(null);
  const [stage, setStage] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>('recent');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [group, setGroup] = useState(true);
  const [addOpen, setAddOpen] = useState(false);

  const locations = Array.from(new Set(state.plants.map((p) => p.location))).sort();

  const plants = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = state.plants.filter((p) => {
      const s = speciesById(p.speciesId);
      if (term && ![p.nickname, p.location, s?.name ?? '', s?.scientific ?? '', p.notes].some((x) => x.toLowerCase().includes(term))) return false;
      if (loc && p.location !== loc) return false;
      if (stage !== null && p.stage !== stage) return false;
      return true;
    });
    const waterDue = (p: GardenPlant) => nextDue(p.lastWatered, p.waterEvery, p.plantedAt) ?? '9999';
    return list.sort((a, b) => {
      if (sort === 'name') return a.nickname.localeCompare(b.nickname);
      if (sort === 'progress') return b.stage - a.stage;
      if (sort === 'thirsty') return waterDue(a).localeCompare(waterDue(b));
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [state.plants, q, loc, stage, sort]);

  const groups = group && !loc
    ? Array.from(new Set(plants.map((p) => p.location))).sort().map((l) => ({ name: l, items: plants.filter((p) => p.location === l) }))
    : [{ name: '', items: plants }];

  return (
    <div>
      <PageHeader
        eyebrow="My garden"
        title="Your tropical collection"
        subtitle={`${state.plants.length} plant${state.plants.length === 1 ? '' : 's'} across ${locations.length} location${locations.length === 1 ? '' : 's'}. Tap a plant to track growth, care and harvests.`}
        actions={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add plant</button>}
      />

      {state.plants.length === 0 ? (
        <EmptyState
          icon={Sprout}
          title="Your garden is waiting"
          text="Add your first plant, or browse the encyclopedia for inspiration."
          action={<div className="flex gap-2"><button className="btn-primary" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add plant</button><Link to="/encyclopedia" className="btn-outline">Browse species</Link></div>}
        />
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <SearchInput value={q} onChange={setQ} placeholder="Search your plants…" className="flex-1" />
              <div className="flex flex-wrap items-center gap-2">
                <select className="input w-auto rounded-full" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort plants">
                  <option value="recent">Recently added</option>
                  <option value="name">Name</option>
                  <option value="progress">Growth progress</option>
                  <option value="thirsty">Needs water soonest</option>
                </select>
                <select className="input w-auto rounded-full" value={stage ?? ''} onChange={(e) => setStage(e.target.value === '' ? null : Number(e.target.value))} aria-label="Filter by stage">
                  <option value="">All stages</option>
                  {STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}
                </select>
                <Segmented value={view} onChange={setView} options={[{ value: 'grid', label: <LayoutGrid className="h-4 w-4" /> }, { value: 'list', label: <List className="h-4 w-4" /> }]} />
              </div>
            </div>
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              <button onClick={() => setLoc(null)} className={!loc ? 'chip-on' : 'chip-off'}>All locations</button>
              {locations.map((l) => (
                <button key={l} onClick={() => setLoc(loc === l ? null : l)} className={`${loc === l ? 'chip-on' : 'chip-off'} shrink-0`}>
                  <MapPin className="h-3 w-3" /> {l} <span className="opacity-60">{state.plants.filter((p) => p.location === l).length}</span>
                </button>
              ))}
              <label className="ml-auto flex shrink-0 cursor-pointer items-center gap-2 pl-2 text-xs font-medium text-forest-800/70">
                <input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} className="h-4 w-4 accent-forest-700" /> Group by location
              </label>
            </div>
          </div>

          {plants.length === 0 ? (
            <EmptyState icon={Sprout} title="No plants match" text="Try another search or filter." />
          ) : (
            <div className="space-y-10">
              {groups.map((g) => (
                <section key={g.name || 'all'}>
                  {g.name && (
                    <h2 className="mb-4 flex items-center gap-2 text-2xl font-semibold text-forest-900">
                      <MapPin className="h-5 w-5 text-earth-500" /> {g.name}
                      <span className="text-sm font-normal text-forest-800/40">{g.items.length}</span>
                    </h2>
                  )}
                  {view === 'grid' ? (
                    <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{g.items.map((p) => <PlantCard key={p.id} p={p} />)}</div>
                  ) : (
                    <div className="card divide-y divide-forest-900/5 overflow-hidden">{g.items.map((p) => <PlantRow key={p.id} p={p} />)}</div>
                  )}
                </section>
              ))}
            </div>
          )}
        </>
      )}

      <PlantFormModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}

function useWaterInfo(p: GardenPlant) {
  const due = nextDue(p.lastWatered, p.waterEvery, p.plantedAt);
  const overdue = !!due && due < today();
  const dueToday = due === today();
  return { due, overdue, dueToday, label: due ? (overdue ? `Overdue ${-diffDays(due, today())}d` : relativeDay(due)) : '—' };
}

function WaterButton({ p }: { p: GardenPlant }) {
  const { actions } = useStore();
  const toast = useToast();
  const [splash, setSplash] = useState(false);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        actions.logCare(p.id, 'water');
        setSplash(true);
        setTimeout(() => setSplash(false), 500);
        toast(`${p.nickname} watered 💧`);
      }}
      className="relative flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-700 transition hover:scale-110 hover:bg-sky-200 active:scale-90"
      aria-label={`Water ${p.nickname}`}
      title="Mark as watered"
    >
      <Droplets className={`h-4 w-4 ${splash ? 'animate-pop' : ''}`} />
      {splash && <span className="absolute inset-0 animate-ping rounded-full bg-sky-300/50" />}
    </button>
  );
}

function PlantCard({ p }: { p: GardenPlant }) {
  const s = speciesById(p.speciesId)!;
  const w = useWaterInfo(p);
  return (
    <Link to={`/garden/${p.id}`} className="card card-hover group flex flex-col overflow-hidden p-2">
      <div className="relative">
        <PlantImage speciesId={p.speciesId} src={p.photo} className="aspect-[16/10]" rounded="rounded-[1.3rem]" />
        <span className={`pill absolute left-3 top-3 ${healthTone[p.health]}`}>
          {p.health === 'Needs attention' ? <AlertTriangle className="h-3 w-3" /> : <Heart className="h-3 w-3" />} {p.health}
        </span>
        <span className="pill absolute bottom-3 left-3 bg-forest-950/60 text-cream-50 backdrop-blur">{ageLabel(p.plantedAt)} old</span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-xl font-semibold text-forest-900">{p.nickname}</h3>
            <p className="truncate text-sm text-forest-800/55">{s.name} · <span className="italic">{s.scientific}</span></p>
          </div>
          <WaterButton p={p} />
        </div>
        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="font-semibold text-forest-700">{STAGES[p.stage]}</span>
          <span className="text-forest-800/50">Stage {p.stage + 1} of {STAGES.length}</span>
        </div>
        <ProgressBar value={p.stage / (STAGES.length - 1)} className="mt-1.5" />
        <div className="mt-4 flex items-center gap-2 text-xs">
          <Droplets className={`h-3.5 w-3.5 ${w.overdue ? 'text-clay-500' : 'text-sky-600'}`} />
          <span className={w.overdue ? 'font-semibold text-clay-600' : 'text-forest-800/60'}>Water {w.label.toLowerCase()}</span>
        </div>
      </div>
    </Link>
  );
}

function PlantRow({ p }: { p: GardenPlant }) {
  const s = speciesById(p.speciesId)!;
  const w = useWaterInfo(p);
  return (
    <Link to={`/garden/${p.id}`} className="flex items-center gap-4 p-3 transition hover:bg-forest-900/[0.02] sm:p-4">
      <PlantImage speciesId={p.speciesId} src={p.photo} className="h-14 w-14 shrink-0" rounded="rounded-2xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-forest-900">{p.nickname}</p>
        <p className="truncate text-xs text-forest-800/55">{s.name} · {p.location}</p>
      </div>
      <div className="hidden w-40 sm:block">
        <p className="mb-1 text-xs font-semibold text-forest-700">{STAGES[p.stage]}</p>
        <ProgressBar value={p.stage / (STAGES.length - 1)} />
      </div>
      <span className={`hidden w-28 text-right text-xs md:block ${w.overdue ? 'font-semibold text-clay-600' : 'text-forest-800/55'}`}>Water {w.label.toLowerCase()}</span>
      <WaterButton p={p} />
    </Link>
  );
}
