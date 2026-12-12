import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Plus, MapPin, Sun, Droplets, Mountain, Thermometer, Ruler, Clock, CalendarRange, Sprout, FlaskConical, Bug, Lightbulb,
  CircleCheck, CircleX, Utensils, Wind, Globe2, ExternalLink,
} from 'lucide-react';
import { SPECIES, speciesById } from '../data/species';
import { GUIDES } from '../data/guides';
import { PlantImage } from '../components/PlantImage';
import { DifficultyBadge, EmptyState } from '../components/ui';
import { FavoriteButton, SpeciesCard } from '../components/SpeciesCard';
import { PlantFormModal } from '../components/forms';
import { useStore } from '../store/store';
import { formatTemp } from '../lib/units';
import { STAGES } from '../types';
import { useNavigate } from 'react-router-dom';
import { useSpeciesImage } from '../lib/images';

export default function SpeciesDetail() {
  const { id = '' } = useParams();
  const s = speciesById(id);
  const { state } = useStore();
  const navigate = useNavigate();
  const [addOpen, setAddOpen] = useState(false);
  const photo = useSpeciesImage(id);
  const [tab, setTab] = useState<'guide' | 'care' | 'timeline'>('guide');

  if (!s) {
    return <EmptyState icon={Sprout} title="Species not found" text="This plant isn’t in the encyclopedia." action={<Link to="/encyclopedia" className="btn-primary">Back to encyclopedia</Link>} />;
  }

  const units = state.settings.units;
  const mine = state.plants.filter((p) => p.speciesId === s.id);
  const related = SPECIES.filter((x) => x.id !== s.id && (x.family === s.family || x.region === s.region)).slice(0, 3);
  const guides = GUIDES.filter((g) => g.related.includes(s.id));

  const facts = [
    { icon: Sun, label: 'Sunlight', value: s.sun, sub: s.sunHours + ' daily' },
    { icon: Droplets, label: 'Watering', value: `${s.water} · every ${s.waterEveryDays}d`, sub: s.watering },
    { icon: Mountain, label: 'Soil', value: s.soil, sub: `pH ${s.ph}` },
    { icon: Thermometer, label: 'Temperature', value: `${formatTemp(s.tempMinC, units)} – ${formatTemp(s.tempMaxC, units)}`, sub: s.zones },
    { icon: Wind, label: 'Humidity', value: s.humidity, sub: s.climate + ' climate' },
    { icon: Ruler, label: 'Mature size', value: s.height, sub: s.category },
    { icon: Clock, label: 'Time to fruit', value: s.timeToFruit, sub: s.selfFertile ? 'Self-fertile' : 'Needs a partner or hand pollination' },
    { icon: CalendarRange, label: 'Harvest season', value: s.harvestSeason, sub: s.flavor },
  ];

  // Approximate days from seed for each stage, scaled to the species' time to harvest.
  const stageFractions = [0, 0.02, 0.06, 0.25, 0.8, 0.9, 1];

  return (
    <article>
      <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/encyclopedia'))} className="btn-ghost -ml-3 mb-4 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Hero */}
      <section className="grid animate-fade-up gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div className="relative">
          <PlantImage speciesId={s.id} className="aspect-[4/3] shadow-lift lg:aspect-[5/4]" rounded="rounded-4xl" zoom={false} />
          <FavoriteButton speciesId={s.id} className="absolute right-4 top-4 h-12 w-12" />
          {photo && <p className="absolute bottom-3 left-4 rounded-full bg-forest-950/50 px-2.5 py-1 text-[10px] text-cream-50/80 backdrop-blur">
            Photo: Wikimedia Commons
          </p>}
        </div>
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge level={s.difficulty} />
            <span className="pill bg-forest-100 text-forest-700">{s.category}</span>
            <span className="pill bg-earth-100 text-earth-700">{s.climate}</span>
            {s.container && <span className="pill bg-lime-100 text-lime-800">Container friendly</span>}
          </div>
          <h1 className="mt-4 text-5xl font-semibold leading-none text-forest-900 sm:text-6xl">{s.name}</h1>
          <p className="mt-2 font-display text-xl italic text-forest-700/70">{s.scientific}</p>
          <p className="mt-1 text-xs text-forest-800/50">Family {s.family}{s.aka.length > 0 && ` · Also known as ${s.aka.join(', ')}`}</p>
          <p className="mt-5 text-[15px] leading-relaxed text-forest-800/80">{s.description}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-forest-800/70"><MapPin className="h-4 w-4 text-earth-500" /> {s.origin}</div>
            <div className="flex items-center gap-2 text-forest-800/70"><Utensils className="h-4 w-4 text-earth-500" /> {s.flavor}</div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add to my garden</button>
            <a className="btn-outline" href={`https://en.wikipedia.org/wiki/${encodeURIComponent(s.wiki.replace(/ /g, '_'))}`} target="_blank" rel="noreferrer">
              <Globe2 className="h-4 w-4" /> Wikipedia <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          {mine.length > 0 && (
            <div className="mt-5 rounded-2xl bg-lime-100/70 p-3 text-sm text-forest-800">
              You’re growing {mine.length}:{' '}
              {mine.map((p, i) => (
                <span key={p.id}>
                  {i > 0 && ', '}
                  <Link className="font-semibold underline-offset-2 hover:underline" to={`/garden/${p.id}`}>{p.nickname}</Link>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Facts */}
      <section className="stagger mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center gap-2 text-earth-600">
              <Icon className="h-4 w-4" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">{label}</span>
            </div>
            <p className="mt-2 text-[15px] font-semibold leading-snug text-forest-900">{value}</p>
            <p className="mt-1 text-xs leading-relaxed text-forest-800/55">{sub}</p>
          </div>
        ))}
      </section>

      {/* Tabs */}
      <section className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-5 sm:p-7">
          <div className="mb-6 flex gap-1 rounded-full bg-forest-900/5 p-1">
            {([['guide', 'Cultivation guide'], ['care', 'Care essentials'], ['timeline', 'Growth timeline']] as const).map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm ${tab === k ? 'bg-white text-forest-900 shadow-soft' : 'text-forest-800/60 hover:text-forest-900'}`}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'guide' && (
            <ol className="relative space-y-6 border-l-2 border-dashed border-forest-900/10 pl-7">
              {s.guide.map((g, i) => (
                <li key={g.title} className="relative animate-slide-in" style={{ animationDelay: `${i * 60}ms` }}>
                  <span className="absolute -left-[42px] flex h-7 w-7 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-lime-300 ring-4 ring-cream-50">{i + 1}</span>
                  <h3 className="text-lg font-semibold text-forest-900">{g.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-forest-800/75">{g.body}</p>
                </li>
              ))}
            </ol>
          )}

          {tab === 'care' && (
            <div className="grid animate-fade-in gap-4 sm:grid-cols-2">
              <CareBlock icon={Droplets} title="Water" text={s.watering} />
              <CareBlock icon={FlaskConical} title="Feeding" text={`Fertilize about every ${s.fertilizeEveryDays} days during active growth.`} />
              <CareBlock icon={Mountain} title="Soil" text={`${s.soil}. Ideal pH ${s.ph}.`} />
              <CareBlock icon={Sprout} title="Propagation" text={s.propagation.join(' · ')} />
              <div className="sm:col-span-2">
                <p className="label flex items-center gap-1.5"><Bug className="h-3.5 w-3.5" /> Watch out for</p>
                <div className="flex flex-wrap gap-2">
                  {s.pests.map((p) => <span key={p} className="pill bg-clay-500/10 text-clay-600">{p}</span>)}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-forest-800/75 sm:col-span-2">
                {s.container ? <CircleCheck className="h-4 w-4 text-forest-500" /> : <CircleX className="h-4 w-4 text-clay-500" />}
                {s.container ? 'Happy in a large container' : 'Best planted in the ground'}
                <span className="mx-2 text-forest-900/20">|</span>
                {s.selfFertile ? <CircleCheck className="h-4 w-4 text-forest-500" /> : <CircleX className="h-4 w-4 text-clay-500" />}
                {s.selfFertile ? 'Self-fertile' : 'Needs pollination help'}
              </div>
            </div>
          )}

          {tab === 'timeline' && (
            <ul className="animate-fade-in space-y-3">
              {STAGES.map((stage, i) => {
                const days = Math.round(s.daysToHarvest * stageFractions[i]);
                return (
                  <li key={stage} className="flex items-center gap-4">
                    <span className="w-24 shrink-0 text-sm font-semibold text-forest-900">{stage}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-forest-900/[0.06]">
                      <div className="h-full rounded-full bg-gradient-to-r from-lime-400 to-forest-500" style={{ width: `${Math.max(2, stageFractions[i] * 100)}%` }} />
                    </div>
                    <span className="w-24 shrink-0 text-right text-xs text-forest-800/60">
                      {i === 0 ? 'Day 0' : days < 60 ? `~${days} days` : days < 730 ? `~${Math.round(days / 30)} months` : `~${(days / 365).toFixed(1)} years`}
                    </span>
                  </li>
                );
              })}
              <p className="pt-2 text-xs text-forest-800/50">Typical timeline from seed or young plant. Grafted and air-layered plants are often much faster.</p>
            </ul>
          )}
        </div>

        <aside className="space-y-6">
          <div className="grain relative overflow-hidden rounded-3xl bg-forest-800 p-6 text-cream-50">
            <Lightbulb className="h-5 w-5 text-lime-300" />
            <h3 className="mt-3 text-xl font-semibold">Pro tips</h3>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-cream-50/80">
              {s.tips.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" />{t}</li>)}
            </ul>
          </div>
          {guides.length > 0 && (
            <div className="card p-5">
              <h3 className="text-lg font-semibold text-forest-900">Related guides</h3>
              <ul className="mt-3 space-y-2">
                {guides.map((g) => (
                  <li key={g.id}>
                    <Link to={`/guides/${g.id}`} className="flex items-center justify-between gap-2 rounded-2xl p-2 text-sm text-forest-800 transition hover:bg-forest-900/[0.04]">
                      <span className="font-medium">{g.title}</span>
                      <span className="shrink-0 text-xs text-forest-800/50">{g.readMins} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-3xl font-semibold text-forest-900">You might also love</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <SpeciesCard key={r.id} s={r} />)}</div>
        </section>
      )}

      <PlantFormModal open={addOpen} onClose={() => setAddOpen(false)} initialSpecies={s.id} onSaved={(p) => navigate(`/garden/${p.id}`)} />
    </article>
  );
}

function CareBlock({ icon: Icon, title, text }: { icon: typeof Sun; title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-cream-200/50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-forest-900"><Icon className="h-4 w-4 text-forest-600" /> {title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-forest-800/70">{text}</p>
    </div>
  );
}
