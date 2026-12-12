import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Plus, Sprout, Apple, NotebookPen, TrendingUp, Sparkles, Lightbulb, Droplets, Thermometer } from 'lucide-react';
import { useStore, buildAgenda } from '../store/store';
import { SPECIES, speciesById } from '../data/species';
import { addDays, formatDate, greeting, today, diffDays, relativeDay } from '../lib/dates';
import { harvestKg, formatWeight, formatTemp } from '../lib/units';
import { PlantImage } from '../components/PlantImage';
import { AgendaRow } from '../components/AgendaRow';
import { ProgressBar, ProgressRing, EmptyState, StarRating } from '../components/ui';
import { PlantFormModal, HarvestModal } from '../components/forms';
import { FavoriteButton } from '../components/SpeciesCard';
import { STAGES } from '../types';
import { MOODS } from '../components/forms';

const TIPS = [
  'Water in the morning so leaves dry before nightfall and fungal diseases have fewer chances.',
  'Bag developing fruit with organza bags to keep fruit flies and birds away.',
  'Rainwater is gentler on acid-loving tropicals like miracle fruit and mangosteen.',
  'A small fan in the greenhouse strengthens stems and reduces mildew.',
  'Top-dress containers with worm castings each spring for a slow, gentle feed.',
  'Rotate indoor pots a quarter turn every week for even, upright growth.',
  'Record every pollination: you will quickly learn the timing that works best.',
];

export default function Dashboard() {
  const { state } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [harvestOpen, setHarvestOpen] = useState(false);
  const t = today();
  const dayIndex = Math.floor(Date.now() / 86_400_000);

  const agenda = useMemo(() => buildAgenda(state, '0000-01-01', addDays(t, 7)), [state, t]);
  const dueNow = agenda.filter((a) => a.date <= t);
  const yearHarvestKg = state.harvests.filter((h) => h.date.slice(0, 4) === t.slice(0, 4)).reduce((s, h) => s + harvestKg(h), 0);
  const avgProgress = state.plants.length ? state.plants.reduce((s, p) => s + p.stage / (STAGES.length - 1), 0) / state.plants.length : 0;

  const featured = useMemo(() => {
    const arr = [...SPECIES];
    const out = [];
    for (let i = 0; i < 6; i++) out.push(arr[(dayIndex * 7 + i * 5) % arr.length]);
    return Array.from(new Set(out));
  }, [dayIndex]);
  const hero = featured[0];
  const recentHarvests = [...state.harvests].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const latestJournal = [...state.journal].sort((a, b) => b.date.localeCompare(a.date))[0];

  const stats = [
    { label: 'Plants growing', value: state.plants.length, icon: Sprout, to: '/garden', hint: `${new Set(state.plants.map((p) => p.location)).size} locations` },
    { label: 'Tasks due today', value: dueNow.length, icon: CalendarCheck, to: '/calendar', hint: dueNow.some((d) => d.overdue) ? `${dueNow.filter((d) => d.overdue).length} overdue` : 'All on track' },
    { label: `Harvested in ${t.slice(0, 4)}`, value: formatWeight(yearHarvestKg, state.settings.units), icon: Apple, to: '/harvests', hint: `${state.harvests.length} harvests logged` },
    { label: 'Journal entries', value: state.journal.length, icon: NotebookPen, to: '/journal', hint: latestJournal ? `Last ${relativeDay(latestJournal.date).toLowerCase()}` : 'Start writing' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="grain relative animate-fade-up overflow-hidden rounded-4xl bg-forest-900 text-cream-50 shadow-lift">
        <div className="absolute inset-0 bg-[radial-gradient(600px_400px_at_85%_20%,rgba(176,222,56,.22),transparent_60%),radial-gradient(500px_300px_at_0%_100%,rgba(168,107,62,.25),transparent_60%)]" />
        <div className="relative grid gap-6 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300/90">{formatDate(t, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              {greeting()}, <span className="italic text-lime-300">{state.settings.name}</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-cream-50/70">
              {dueNow.length === 0
                ? 'Your garden is fully cared for today. A perfect moment to discover a new exotic fruit.'
                : `You have ${dueNow.length} care task${dueNow.length === 1 ? '' : 's'} waiting today. Your tropical oasis is counting on you.`}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button className="btn-lime" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add a plant</button>
              <button className="btn border border-cream-50/20 text-cream-50 hover:bg-cream-50/10" onClick={() => setHarvestOpen(true)}>
                <Apple className="h-4 w-4" /> Log harvest
              </button>
            </div>
          </div>
          <Link to={`/encyclopedia/${hero.id}`} className="group relative block">
            <PlantImage speciesId={hero.id} className="aspect-[4/3] ring-1 ring-white/10" rounded="rounded-[1.75rem]" />
            <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 rounded-2xl bg-forest-950/55 p-4 backdrop-blur-md">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-lime-300"><Sparkles className="h-3 w-3" /> Fruit of the day</p>
                <p className="font-display text-2xl font-semibold">{hero.name}</p>
                <p className="text-xs text-cream-50/60">{hero.tagline}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime-400 text-forest-950 transition group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to, hint }) => (
          <Link key={label} to={to} className="card card-hover group p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-200 to-forest-100 text-forest-700 transition group-hover:rotate-6">
                <Icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 -translate-x-1 text-forest-800/30 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </div>
            <p className="mt-4 font-display text-3xl font-semibold text-forest-900">{value}</p>
            <p className="text-sm font-medium text-forest-800/70">{label}</p>
            <p className="mt-1 text-xs text-forest-800/45">{hint}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Upcoming tasks */}
        <div className="card animate-fade-up p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-forest-900">Upcoming care</h2>
              <p className="text-sm text-forest-800/55">Next 7 days</p>
            </div>
            <Link to="/calendar" className="btn-outline py-2 text-xs">Calendar <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {agenda.length === 0 ? (
            <p className="py-10 text-center text-sm text-forest-800/50">No care scheduled this week. Add plants to get smart reminders.</p>
          ) : (
            <ul className="-mx-2 divide-y divide-forest-900/[0.04]">
              {agenda.slice(0, 8).map((a) => <AgendaRow key={a.key} item={a} />)}
            </ul>
          )}
          {agenda.length > 8 && <p className="mt-3 text-center text-xs text-forest-800/50">+{agenda.length - 8} more in the calendar</p>}
        </div>

        {/* Garden growth */}
        <div className="card animate-fade-up p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-forest-900">Garden growth</h2>
              <p className="text-sm text-forest-800/55">Seed to harvest progress</p>
            </div>
            <ProgressRing value={avgProgress} size={60} />
          </div>
          {state.plants.length === 0 ? (
            <EmptyState icon={Sprout} title="No plants yet" text="Add your first exotic plant to start tracking." action={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add plant</button>} />
          ) : (
            <ul className="space-y-3">
              {state.plants.slice(0, 6).map((p) => {
                const s = speciesById(p.speciesId)!;
                return (
                  <li key={p.id}>
                    <Link to={`/garden/${p.id}`} className="group -mx-2 flex items-center gap-3 rounded-2xl p-2 transition hover:bg-forest-900/[0.03]">
                      <PlantImage speciesId={p.speciesId} src={p.photo} className="h-12 w-12 shrink-0" rounded="rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-forest-900">{p.nickname}</p>
                          <span className="text-[11px] font-semibold text-forest-700">{STAGES[p.stage]}</span>
                        </div>
                        <p className="mb-1.5 truncate text-xs text-forest-800/50">{s.name}</p>
                        <ProgressBar value={p.stage / (STAGES.length - 1)} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {state.plants.length > 6 && <Link to="/garden" className="mt-4 block text-center text-xs font-semibold text-forest-700 hover:underline">View all {state.plants.length} plants</Link>}
        </div>
      </section>

      {/* Featured */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="eyebrow">Discover</p>
            <h2 className="text-3xl font-semibold text-forest-900">Featured exotic fruits</h2>
          </div>
          <Link to="/encyclopedia" className="btn-ghost text-xs">Browse all {SPECIES.length} <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {featured.slice(1).map((s) => (
            <Link key={s.id} to={`/encyclopedia/${s.id}`} className="group relative w-[240px] shrink-0 snap-start sm:w-[260px]">
              <PlantImage speciesId={s.id} className="aspect-[3/4] shadow-soft" rounded="rounded-[1.75rem]" />
              <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-gradient-to-t from-forest-950/85 via-forest-950/10 to-transparent" />
              <FavoriteButton speciesId={s.id} className="absolute right-3 top-3" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-cream-50">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lime-300">{s.origin}</p>
                <p className="font-display text-2xl font-semibold leading-tight">{s.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-cream-50/70">{s.flavor}</p>
                <div className="mt-3 flex gap-3 text-[11px] text-cream-50/70">
                  <span className="flex items-center gap-1"><Thermometer className="h-3 w-3" /> min {formatTemp(s.tempMinC, state.settings.units)}</span>
                  <span className="flex items-center gap-1"><Droplets className="h-3 w-3" /> {s.water}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="card p-5 sm:p-6 md:col-span-1">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-forest-900">Recent harvests</h3>
            <TrendingUp className="h-4 w-4 text-forest-600" />
          </div>
          {recentHarvests.length === 0 ? (
            <p className="py-6 text-sm text-forest-800/50">No harvests logged yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentHarvests.map((h) => (
                <li key={h.id} className="flex items-center gap-3">
                  <PlantImage speciesId={h.speciesId} className="h-10 w-10 shrink-0" rounded="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-forest-900">{h.quantity} {h.unit} · {speciesById(h.speciesId)?.name}</p>
                    <p className="text-xs text-forest-800/50">{relativeDay(h.date)}</p>
                  </div>
                  <StarRating value={h.rating} size="sm" />
                </li>
              ))}
            </ul>
          )}
          <Link to="/harvests" className="btn-outline mt-4 w-full py-2 text-xs">All harvests</Link>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-forest-900">From your journal</h3>
            <NotebookPen className="h-4 w-4 text-forest-600" />
          </div>
          {latestJournal ? (
            <Link to="/journal" className="block rounded-2xl bg-cream-200/60 p-4 transition hover:bg-cream-200">
              <p className="text-xs text-forest-800/50">{formatDate(latestJournal.date)} · {MOODS[latestJournal.mood]} {latestJournal.mood}</p>
              <p className="mt-1 font-display text-lg font-semibold text-forest-900">{latestJournal.title}</p>
              <p className="mt-1 line-clamp-3 text-sm text-forest-800/70">{latestJournal.body}</p>
            </Link>
          ) : (
            <p className="py-6 text-sm text-forest-800/50">Your gardening stories will appear here.</p>
          )}
          <Link to="/journal" className="btn-outline mt-4 w-full py-2 text-xs">Open journal</Link>
        </div>

        <div className="grain relative overflow-hidden rounded-3xl bg-gradient-to-br from-earth-500 to-earth-700 p-6 text-cream-50 shadow-soft">
          <Lightbulb className="h-6 w-6 text-lime-300" />
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream-50/60">Grower’s tip</p>
          <p className="mt-2 font-display text-xl leading-snug">{TIPS[dayIndex % TIPS.length]}</p>
          <p className="mt-6 text-xs text-cream-50/60">
            {state.plants.length > 0 &&
              `Your oldest plant has been growing for ${Math.max(...state.plants.map((p) => diffDays(t, p.plantedAt)))} days.`}
          </p>
          <Link to="/guides" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-lime-300 hover:underline">Read growing guides <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </section>

      <PlantFormModal open={addOpen} onClose={() => setAddOpen(false)} />
      <HarvestModal open={harvestOpen} onClose={() => setHarvestOpen(false)} />
    </div>
  );
}
