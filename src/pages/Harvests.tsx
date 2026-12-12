import { useMemo, useState } from 'react';
import { Apple, Plus, Pencil, Trash2, Scale, Star, Trophy, Table2, BarChart3 } from 'lucide-react';
import { useStore } from '../store/store';
import { SPECIES, speciesById } from '../data/species';
import { PageHeader, EmptyState, StarRating, Segmented } from '../components/ui';
import { HarvestModal } from '../components/forms';
import { ConfirmDialog } from '../components/Modal';
import { PlantImage } from '../components/PlantImage';
import { useToast } from '../components/Toast';
import { formatDate, parseDate, today } from '../lib/dates';
import { formatWeight, harvestKg } from '../lib/units';
import type { Harvest } from '../types';

export default function Harvests() {
  const { state, actions } = useStore();
  const toast = useToast();
  const units = state.settings.units;
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Harvest | undefined>();
  const [deleting, setDeleting] = useState<Harvest | undefined>();
  const [speciesFilter, setSpeciesFilter] = useState('');
  const [range, setRange] = useState<'12m' | 'all'>('12m');
  const [chartView, setChartView] = useState<'chart' | 'table'>('chart');

  const t = today();
  const cutoff = (() => { const d = parseDate(t); d.setMonth(d.getMonth() - 11, 1); return d; })();
  const harvests = useMemo(
    () => state.harvests
      .filter((h) => !speciesFilter || h.speciesId === speciesFilter)
      .filter((h) => range === 'all' || parseDate(h.date) >= cutoff)
      .sort((a, b) => b.date.localeCompare(a.date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.harvests, speciesFilter, range],
  );

  const totalKg = harvests.reduce((s, h) => s + harvestKg(h), 0);
  const avgRating = harvests.length ? harvests.reduce((s, h) => s + h.rating, 0) / harvests.length : 0;

  const bySpecies = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of harvests) m.set(h.speciesId, (m.get(h.speciesId) ?? 0) + harvestKg(h));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [harvests]);
  const best = bySpecies[0];

  const months = useMemo(() => {
    const out: { key: string; label: string; kg: number; count: number }[] = [];
    const d = new Date(cutoff);
    for (let i = 0; i < 12; i++) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      out.push({ key, label: d.toLocaleDateString(undefined, { month: 'short' }), kg: 0, count: 0 });
      d.setMonth(d.getMonth() + 1);
    }
    for (const h of state.harvests.filter((x) => !speciesFilter || x.speciesId === speciesFilter)) {
      const m = out.find((o) => o.key === h.date.slice(0, 7));
      if (m) { m.kg += harvestKg(h); m.count++; }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.harvests, speciesFilter]);
  const maxKg = Math.max(...months.map((m) => m.kg), 0.001);

  const plantName = (id?: string) => state.plants.find((p) => p.id === id)?.nickname;
  const usedSpecies = SPECIES.filter((s) => state.harvests.some((h) => h.speciesId === s.id));

  return (
    <div>
      <PageHeader
        eyebrow="Harvest tracker"
        title="The fruits of your labour"
        subtitle="Log every pick and watch your yields grow season after season. Weights for counted fruit are estimated from typical fruit size."
        actions={<button className="btn-primary" onClick={() => { setEditing(undefined); setOpen(true); }}><Plus className="h-4 w-4" /> Log harvest</button>}
      />

      {state.harvests.length === 0 ? (
        <EmptyState icon={Apple} title="No harvests yet" text="When your first fruit ripens, log it here to celebrate and track your yields." action={<button className="btn-primary" onClick={() => setOpen(true)}>Log first harvest</button>} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <select className="input w-auto rounded-full" value={speciesFilter} onChange={(e) => setSpeciesFilter(e.target.value)} aria-label="Filter by species">
              <option value="">All species</option>
              {usedSpecies.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <Segmented value={range} onChange={setRange} options={[{ value: '12m', label: 'Last 12 months' }, { value: 'all', label: 'All time' }]} />
          </div>

          <section className="stagger mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={Scale} label="Total yield" value={formatWeight(totalKg, units)} />
            <Stat icon={Apple} label="Harvests" value={String(harvests.length)} />
            <Stat icon={Star} label="Avg. quality" value={avgRating ? `${avgRating.toFixed(1)} / 5` : '—'} />
            <Stat icon={Trophy} label="Top producer" value={best ? speciesById(best[0])!.name : '—'} />
          </section>

          <section className="mb-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <div className="card p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-forest-900">Monthly yield</h2>
                  <p className="text-xs text-forest-800/50">Estimated weight, last 12 months</p>
                </div>
                <Segmented value={chartView} onChange={setChartView} options={[{ value: 'chart', label: <BarChart3 className="h-4 w-4" aria-label="Chart" /> }, { value: 'table', label: <Table2 className="h-4 w-4" aria-label="Table" /> }]} />
              </div>
              {chartView === 'chart' ? (
                <div className="relative">
                  <div className="pointer-events-none absolute inset-x-0 top-0 flex h-48 flex-col justify-between">
                    {[1, 0.5, 0].map((f) => (
                      <div key={f} className="flex items-center gap-2">
                        <span className="w-12 text-right text-[10px] text-forest-800/40">{formatWeight(maxKg * f, units)}</span>
                        <div className="h-px flex-1 bg-forest-900/[0.06]" />
                      </div>
                    ))}
                  </div>
                  <div className="ml-14 flex h-48 items-end gap-[2px]">
                    {months.map((m) => (
                      <div key={m.key} className="group relative flex h-full flex-1 items-end justify-center">
                        <div
                          className="w-full max-w-[28px] rounded-t-[4px] bg-forest-600 transition-colors duration-200 group-hover:bg-lime-500"
                          style={{ height: m.kg > 0 ? `${Math.max(2, (m.kg / maxKg) * 100)}%` : '0%' }}
                        />
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-xl bg-forest-900 px-3 py-2 text-xs text-cream-50 shadow-lift group-hover:block">
                          <p className="font-semibold">{m.label}</p>
                          <p>{formatWeight(m.kg, units)} · {m.count} harvest{m.count === 1 ? '' : 's'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="ml-14 mt-2 flex gap-[2px]">
                    {months.map((m) => <span key={m.key} className="flex-1 text-center text-[10px] text-forest-800/50">{m.label}</span>)}
                  </div>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs text-forest-800/50"><th className="py-1 font-medium">Month</th><th className="py-1 text-right font-medium">Harvests</th><th className="py-1 text-right font-medium">Weight</th></tr></thead>
                    <tbody>
                      {months.map((m) => (
                        <tr key={m.key} className="border-t border-forest-900/5">
                          <td className="py-1.5 text-forest-900">{parseDate(`${m.key}-01`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</td>
                          <td className="py-1.5 text-right tabular-nums text-forest-800/70">{m.count}</td>
                          <td className="py-1.5 text-right tabular-nums text-forest-900">{formatWeight(m.kg, units)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-forest-900">By species</h2>
              <p className="mb-5 text-xs text-forest-800/50">Share of total yield</p>
              <ul className="space-y-4">
                {bySpecies.slice(0, 6).map(([id, kg]) => (
                  <li key={id} title={`${speciesById(id)?.name}: ${formatWeight(kg, units)}`}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-forest-900">{speciesById(id)?.name}</span>
                      <span className="tabular-nums text-forest-800/60">{formatWeight(kg, units)}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-forest-900/[0.06]">
                      <div className="h-full rounded-r-[4px] bg-forest-600 transition-all duration-700" style={{ width: `${(kg / (bySpecies[0]?.[1] || 1)) * 100}%` }} />
                    </div>
                  </li>
                ))}
                {bySpecies.length === 0 && <li className="text-sm text-forest-800/50">No harvests in this range.</li>}
              </ul>
            </div>
          </section>

          <h2 className="mb-4 text-2xl font-semibold text-forest-900">Harvest log</h2>
          {harvests.length === 0 ? (
            <p className="card p-6 text-center text-sm text-forest-800/50">No harvests in this range.</p>
          ) : (
            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {harvests.map((h) => (
                <div key={h.id} className="card card-hover group flex gap-4 p-4">
                  <PlantImage speciesId={h.speciesId} className="h-20 w-20 shrink-0" rounded="rounded-2xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-xl font-semibold text-forest-900">{h.quantity} <span className="text-sm font-normal text-forest-800/60">{h.unit}</span></p>
                      <div className="flex opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button className="icon-btn h-8 w-8" onClick={() => { setEditing(h); setOpen(true); }} aria-label="Edit harvest"><Pencil className="h-3.5 w-3.5" /></button>
                        <button className="icon-btn h-8 w-8 hover:text-clay-600" onClick={() => setDeleting(h)} aria-label="Delete harvest"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                    <p className="truncate text-sm text-forest-800/70">{speciesById(h.speciesId)?.name}{plantName(h.plantId) && ` · ${plantName(h.plantId)}`}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <StarRating value={h.rating} size="sm" />
                      <span className="text-xs text-forest-800/45">{formatDate(h.date)}</span>
                    </div>
                    {h.notes && <p className="mt-2 line-clamp-2 text-xs text-forest-800/60">{h.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <HarvestModal open={open} onClose={() => setOpen(false)} harvest={editing} />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(undefined)}
        title="Delete this harvest?"
        message="This harvest will be permanently removed from your log."
        onConfirm={() => { if (deleting) { actions.deleteHarvest(deleting.id); toast('Harvest deleted', { tone: 'info' }); } }}
      />
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Apple; label: string; value: string }) {
  return (
    <div className="card p-5">
      <Icon className="h-5 w-5 text-earth-500" />
      <p className="mt-3 truncate font-display text-2xl font-semibold text-forest-900">{value}</p>
      <p className="text-xs text-forest-800/55">{label}</p>
    </div>
  );
}
