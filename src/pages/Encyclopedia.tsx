import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, LeafyGreen, RotateCcw } from 'lucide-react';
import { SPECIES, REGIONS, CATEGORIES } from '../data/species';
import { SpeciesCard } from '../components/SpeciesCard';
import { PageHeader, SearchInput, EmptyState } from '../components/ui';
import type { Climate, Difficulty, WaterNeed } from '../types';

const DIFFS: Difficulty[] = ['Easy', 'Moderate', 'Challenging'];
const CLIMATES: Climate[] = ['Tropical', 'Subtropical', 'Arid'];
const WATERS: WaterNeed[] = ['Low', 'Moderate', 'High'];
const SORTS = {
  name: 'Name (A–Z)',
  easiest: 'Easiest first',
  fastest: 'Fastest to fruit',
  hardiest: 'Most cold-hardy',
} as const;
type SortKey = keyof typeof SORTS;
const diffRank: Record<Difficulty, number> = { Easy: 0, Moderate: 1, Challenging: 2 };

export default function Encyclopedia() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const setQ = (v: string) => setParams((p) => { if (v) p.set('q', v); else p.delete('q'); return p; }, { replace: true });
  const [category, setCategory] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [climate, setClimate] = useState<Climate | null>(null);
  const [water, setWater] = useState<WaterNeed | null>(null);
  const [region, setRegion] = useState('');
  const [potOnly, setPotOnly] = useState(false);
  const [selfFertile, setSelfFertile] = useState(false);
  const [sort, setSort] = useState<SortKey>('name');
  const [showFilters, setShowFilters] = useState(false);

  const activeCount = [category, difficulty, climate, water, region || null, potOnly || null, selfFertile || null].filter(Boolean).length;
  const reset = () => {
    setCategory(null); setDifficulty(null); setClimate(null); setWater(null); setRegion(''); setPotOnly(false); setSelfFertile(false); setQ('');
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = SPECIES.filter((s) => {
      if (term && ![s.name, s.scientific, s.family, s.origin, s.flavor, ...s.aka].some((x) => x.toLowerCase().includes(term))) return false;
      if (category && s.category !== category) return false;
      if (difficulty && s.difficulty !== difficulty) return false;
      if (climate && s.climate !== climate) return false;
      if (water && s.water !== water) return false;
      if (region && s.region !== region) return false;
      if (potOnly && !s.container) return false;
      if (selfFertile && !s.selfFertile) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sort === 'easiest') return diffRank[a.difficulty] - diffRank[b.difficulty] || a.name.localeCompare(b.name);
      if (sort === 'fastest') return a.daysToHarvest - b.daysToHarvest;
      if (sort === 'hardiest') return a.tempMinC - b.tempMinC;
      return a.name.localeCompare(b.name);
    });
  }, [q, category, difficulty, climate, water, region, potOnly, selfFertile, sort]);

  const chipRow = <T extends string>(label: string, opts: readonly T[], value: T | null, set: (v: T | null) => void) => (
    <div>
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-2">
        {opts.map((o) => (
          <button key={o} onClick={() => set(value === o ? null : o)} className={value === o ? 'chip-on' : 'chip-off'}>{o}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Botanical encyclopedia"
        title={<>The world’s most <span className="italic text-forest-600">extraordinary</span> fruits</>}
        subtitle={`${SPECIES.length} exotic and tropical species, with origins, growing conditions and step-by-step cultivation guides.`}
      />

      <div className="sticky top-[61px] z-20 -mx-4 mb-6 bg-cream-100/85 px-4 py-3 backdrop-blur-lg sm:mx-0 sm:rounded-3xl sm:px-0 lg:top-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput value={q} onChange={setQ} placeholder="Search by name, origin, flavour…" className="flex-1" />
          <div className="flex gap-2">
            <select className="input w-auto rounded-full" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort species">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button className={`${showFilters || activeCount ? 'btn-primary' : 'btn-outline'} shrink-0`} onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
              <SlidersHorizontal className="h-4 w-4" /> Filters{activeCount > 0 && <span className="rounded-full bg-lime-400 px-1.5 text-[10px] font-bold text-forest-950">{activeCount}</span>}
            </button>
          </div>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          <button onClick={() => setCategory(null)} className={!category ? 'chip-on' : 'chip-off'}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(category === c ? null : c)} className={`${category === c ? 'chip-on' : 'chip-off'} shrink-0`}>{c}</button>
          ))}
        </div>
      </div>

      {showFilters && (
        <div className="card mb-6 grid animate-scale-in gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {chipRow('Difficulty', DIFFS, difficulty, setDifficulty)}
          {chipRow('Climate', CLIMATES, climate, setClimate)}
          {chipRow('Water needs', WATERS, water, setWater)}
          <div>
            <p className="label">Native region</p>
            <select className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">Anywhere</option>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-4">
            <Toggle label="Container friendly" checked={potOnly} onChange={setPotOnly} />
            <Toggle label="Self-fertile" checked={selfFertile} onChange={setSelfFertile} />
            <button className="btn-ghost ml-auto text-xs" onClick={reset}><RotateCcw className="h-3.5 w-3.5" /> Reset all</button>
          </div>
        </div>
      )}

      <p className="mb-4 text-sm text-forest-800/55">
        Showing <span className="font-semibold text-forest-900">{results.length}</span> of {SPECIES.length} species
      </p>

      {results.length === 0 ? (
        <EmptyState icon={LeafyGreen} title="No species match" text="Try a different search or loosen your filters." action={<button className="btn-primary" onClick={reset}>Clear filters</button>} />
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((s) => <SpeciesCard key={s.id} s={s} />)}
        </div>
      )}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-forest-900">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-forest-700' : 'bg-forest-900/15'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
      {label}
    </label>
  );
}
