import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import { Field, StarRating, CARE_META } from './ui';
import { SPECIES, speciesById } from '../data/species';
import { useStore } from '../store/store';
import { useToast } from './Toast';
import { today } from '../lib/dates';
import { STAGES, type CareType, type GardenPlant, type Harvest, type HarvestUnit, type JournalEntry, type Mood, type Weather, type Health } from '../types';

const LOCATIONS = ['Sunny terrace', 'Greenhouse', 'Living room', 'Back garden', 'Balcony', 'Conservatory'];

/* ----------------------------------- Plant ----------------------------------- */

export function PlantFormModal({
  open, onClose, initialSpecies, plant, onSaved,
}: { open: boolean; onClose: () => void; initialSpecies?: string; plant?: GardenPlant; onSaved?: (p: GardenPlant) => void }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const knownLocations = Array.from(new Set([...state.plants.map((p) => p.location), ...LOCATIONS]));

  const blank = (speciesId = initialSpecies ?? SPECIES[0].id) => {
    const s = speciesById(speciesId)!;
    return {
      speciesId, nickname: '', location: knownLocations[0] ?? 'Sunny terrace', plantedAt: today(), stage: 0,
      waterEvery: s.waterEveryDays, fertilizeEvery: s.fertilizeEveryDays, health: 'Good' as Health, notes: '', photo: '',
    };
  };
  const [f, setF] = useState(blank());

  useEffect(() => {
    if (!open) return;
    setF(
      plant
        ? { speciesId: plant.speciesId, nickname: plant.nickname, location: plant.location, plantedAt: plant.plantedAt, stage: plant.stage,
            waterEvery: plant.waterEvery, fertilizeEvery: plant.fertilizeEvery, health: plant.health, notes: plant.notes, photo: plant.photo ?? '' }
        : blank(),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, plant, initialSpecies]);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const species = speciesById(f.speciesId)!;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const nickname = f.nickname.trim() || species.name;
    const photo = f.photo.trim() || undefined;
    if (plant) {
      const stageDates = { ...plant.stageDates };
      if (f.stage !== plant.stage && !stageDates[f.stage]) stageDates[f.stage] = today();
      actions.updatePlant(plant.id, { ...f, nickname, photo, stageDates });
      toast(`${nickname} updated`);
      onClose();
    } else {
      const created = actions.addPlant({
        ...f, nickname, photo, location: f.location.trim() || 'Garden', stageDates: { [f.stage]: f.plantedAt },
        lastWatered: null, lastFertilized: null,
      });
      toast(`${nickname} planted in your garden 🌱`);
      onClose();
      onSaved?.(created);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={plant ? 'Edit plant' : 'Add to my garden'}
      subtitle={plant ? undefined : 'Track growth, care and harvests for a new plant.'}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="plant-form" className="btn-primary">{plant ? 'Save changes' : 'Add plant'}</button>
        </>
      }
    >
      <form id="plant-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Species">
          <select
            className="input"
            value={f.speciesId}
            onChange={(e) => {
              const s = speciesById(e.target.value)!;
              setF((x) => ({ ...x, speciesId: s.id, waterEvery: s.waterEveryDays, fertilizeEvery: s.fertilizeEveryDays }));
            }}
          >
            {SPECIES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Nickname">
          <input className="input" value={f.nickname} onChange={(e) => set('nickname', e.target.value)} placeholder={species.name} maxLength={40} />
        </Field>
        <Field label="Location">
          <input className="input" list="locations" value={f.location} onChange={(e) => set('location', e.target.value)} required maxLength={40} />
          <datalist id="locations">{knownLocations.map((l) => <option key={l} value={l} />)}</datalist>
        </Field>
        <Field label="Planted on">
          <input type="date" className="input" value={f.plantedAt} onChange={(e) => set('plantedAt', e.target.value)} required max={today()} />
        </Field>
        <Field label="Growth stage">
          <select className="input" value={f.stage} onChange={(e) => set('stage', Number(e.target.value))}>
            {STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </Field>
        <Field label="Health">
          <select className="input" value={f.health} onChange={(e) => set('health', e.target.value as Health)}>
            {(['Thriving', 'Good', 'Needs attention'] as Health[]).map((h) => <option key={h}>{h}</option>)}
          </select>
        </Field>
        <Field label="Water every (days)" hint={`Recommended: every ${species.waterEveryDays} days`}>
          <input type="number" min={1} max={60} className="input" value={f.waterEvery} onChange={(e) => set('waterEvery', Math.max(1, Number(e.target.value)))} required />
        </Field>
        <Field label="Fertilize every (days)" hint={`Recommended: every ${species.fertilizeEveryDays} days`}>
          <input type="number" min={1} max={365} className="input" value={f.fertilizeEvery} onChange={(e) => set('fertilizeEvery', Math.max(1, Number(e.target.value)))} required />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Photo URL (optional)" hint="Paste a link to your own photo. Leave empty to use botanical photography.">
            <input type="url" className="input" value={f.photo} onChange={(e) => set('photo', e.target.value)} placeholder="https://…" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <textarea className="input min-h-[90px] resize-y" value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Variety, source, pot size…" />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/* ----------------------------------- Task ----------------------------------- */

export function TaskModal({ open, onClose, date, plantId }: { open: boolean; onClose: () => void; date?: string; plantId?: string }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ title: '', date: date ?? today(), type: 'other' as CareType, plantId: plantId ?? '', notes: '' });
  useEffect(() => {
    if (open) setF({ title: '', date: date ?? today(), type: 'other', plantId: plantId ?? '', notes: '' });
  }, [open, date, plantId]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const plant = state.plants.find((p) => p.id === f.plantId);
    const title = f.title.trim() || `${CARE_META[f.type].label}${plant ? ` · ${plant.nickname}` : ''}`;
    actions.addTask({ title, date: f.date, type: f.type, plantId: f.plantId || undefined, notes: f.notes || undefined });
    toast('Reminder added to your calendar');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New reminder"
      subtitle="Schedule a one-off care task."
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="task-form" className="btn-primary">Add reminder</button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="grid gap-4">
        <Field label="Type">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CARE_META) as CareType[]).map((t) => {
              const Icon = CARE_META[t].icon;
              return (
                <button type="button" key={t} onClick={() => setF((x) => ({ ...x, type: t }))} className={f.type === t ? 'chip-on' : 'chip-off'}>
                  <Icon className="h-3.5 w-3.5" /> {CARE_META[t].label}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Title">
          <input className="input" value={f.title} onChange={(e) => setF((x) => ({ ...x, title: e.target.value }))} placeholder="e.g. Repot the lychee" maxLength={80} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date">
            <input type="date" className="input" value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} required />
          </Field>
          <Field label="Plant (optional)">
            <select className="input" value={f.plantId} onChange={(e) => setF((x) => ({ ...x, plantId: e.target.value }))}>
              <option value="">No specific plant</option>
              {state.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------- Harvest ---------------------------------- */

export function HarvestModal({ open, onClose, plantId, harvest }: { open: boolean; onClose: () => void; plantId?: string; harvest?: Harvest }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const init = () => {
    if (harvest) return { ...harvest, plantId: harvest.plantId ?? '', notes: harvest.notes ?? '' };
    const p = state.plants.find((x) => x.id === plantId) ?? state.plants[0];
    return { plantId: p?.id ?? '', speciesId: p?.speciesId ?? SPECIES[0].id, date: today(), quantity: 1, unit: 'fruits' as HarvestUnit, rating: 4, notes: '' };
  };
  const [f, setF] = useState(init);
  useEffect(() => {
    if (open) setF(init());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, plantId, harvest]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const data = { ...f, plantId: f.plantId || undefined, notes: f.notes || undefined, quantity: Number(f.quantity) };
    if (harvest) {
      actions.updateHarvest(harvest.id, data);
      toast('Harvest updated');
    } else {
      actions.addHarvest(data);
      toast('Harvest logged 🧺');
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={harvest ? 'Edit harvest' : 'Log a harvest'}
      subtitle="Every fruit counts. Track yields and quality over time."
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="harvest-form" className="btn-primary">{harvest ? 'Save' : 'Log harvest'}</button>
        </>
      }
    >
      <form id="harvest-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="From plant">
          <select
            className="input"
            value={f.plantId}
            onChange={(e) => {
              const p = state.plants.find((x) => x.id === e.target.value);
              setF((x) => ({ ...x, plantId: e.target.value, speciesId: p?.speciesId ?? x.speciesId }));
            }}
          >
            <option value="">Not from my garden</option>
            {state.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname} · {speciesById(p.speciesId)?.name}</option>)}
          </select>
        </Field>
        <Field label="Species">
          <select className="input" value={f.speciesId} disabled={!!f.plantId} onChange={(e) => setF((x) => ({ ...x, speciesId: e.target.value }))}>
            {SPECIES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Quantity">
          <div className="flex gap-2">
            <input type="number" min={0.01} step="any" className="input" value={f.quantity} onChange={(e) => setF((x) => ({ ...x, quantity: Number(e.target.value) }))} required />
            <select className="input w-28" value={f.unit} onChange={(e) => setF((x) => ({ ...x, unit: e.target.value as HarvestUnit }))}>
              {(['fruits', 'kg', 'g', 'lb'] as HarvestUnit[]).map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
        </Field>
        <Field label="Date">
          <input type="date" className="input" value={f.date} max={today()} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} required />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Quality">
            <StarRating value={f.rating} onChange={(rating) => setF((x) => ({ ...x, rating }))} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Notes">
            <textarea className="input min-h-[80px]" value={f.notes} onChange={(e) => setF((x) => ({ ...x, notes: e.target.value }))} placeholder="Flavour, size, what you made with it…" />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------- Journal ---------------------------------- */

export const MOODS: Record<Mood, string> = { Joyful: '😊', Calm: '🌿', Curious: '🔍', Proud: '🏆', Worried: '😟' };
export const WEATHER: Record<Weather, string> = { Sunny: '☀️', Cloudy: '⛅', Rainy: '🌧️', Humid: '💧', Windy: '🌬️', Cold: '❄️' };

export function JournalModal({ open, onClose, entry, plantId }: { open: boolean; onClose: () => void; entry?: JournalEntry; plantId?: string }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const init = () =>
    entry
      ? { ...entry, plantId: entry.plantId ?? '', tagText: entry.tags.join(', ') }
      : { date: today(), title: '', body: '', mood: 'Calm' as Mood, weather: 'Sunny' as Weather, plantId: plantId ?? '', tagText: '', tags: [] as string[] };
  const [f, setF] = useState(init);
  useEffect(() => {
    if (open) setF(init());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, entry, plantId]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const tags = f.tagText.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    const data = { date: f.date, title: f.title.trim() || 'Untitled entry', body: f.body.trim(), mood: f.mood, weather: f.weather, tags, plantId: f.plantId || undefined };
    if (entry) {
      actions.updateJournal(entry.id, data);
      toast('Entry updated');
    } else {
      actions.addJournal(data);
      toast('Journal entry saved');
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={entry ? 'Edit entry' : 'New journal entry'}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="journal-form" className="btn-primary">{entry ? 'Save' : 'Save entry'}</button>
        </>
      }
    >
      <form id="journal-form" onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <Field label="Title">
            <input className="input" value={f.title} onChange={(e) => setF((x) => ({ ...x, title: e.target.value }))} placeholder="What happened in the garden?" required maxLength={90} />
          </Field>
          <Field label="Date">
            <input type="date" className="input" value={f.date} onChange={(e) => setF((x) => ({ ...x, date: e.target.value }))} required />
          </Field>
        </div>
        <Field label="Entry">
          <textarea className="input min-h-[150px] resize-y leading-relaxed" value={f.body} onChange={(e) => setF((x) => ({ ...x, body: e.target.value }))} placeholder="Observations, successes, lessons…" />
        </Field>
        <Field label="Mood">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MOODS) as Mood[]).map((m) => (
              <button type="button" key={m} onClick={() => setF((x) => ({ ...x, mood: m }))} className={f.mood === m ? 'chip-on' : 'chip-off'}>
                {MOODS[m]} {m}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Weather">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(WEATHER) as Weather[]).map((w) => (
              <button type="button" key={w} onClick={() => setF((x) => ({ ...x, weather: w }))} className={f.weather === w ? 'chip-on' : 'chip-off'}>
                {WEATHER[w]} {w}
              </button>
            ))}
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Plant (optional)">
            <select className="input" value={f.plantId} onChange={(e) => setF((x) => ({ ...x, plantId: e.target.value }))}>
              <option value="">Whole garden</option>
              {state.plants.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
            </select>
          </Field>
          <Field label="Tags" hint="Separate with commas">
            <input className="input" value={f.tagText} onChange={(e) => setF((x) => ({ ...x, tagText: e.target.value }))} placeholder="flowering, pests" />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
