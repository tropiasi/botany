import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AgendaItem, AppState, CareLog, CareType, GardenPlant, Harvest, JournalEntry, Settings, Task,
} from '../types';
import { uid } from '../lib/id';
import { addDays, diffDays, today } from '../lib/dates';
import { demoState } from './demo';

const KEY = 'botany:state:v1';

const defaultSettings: Settings = { name: 'Gardener', units: 'metric', hemisphere: 'north', notifications: false, seeded: true };

const emptyState = (): AppState => ({
  version: 1, plants: [], logs: [], tasks: [], harvests: [], journal: [], favorites: [], settings: { ...defaultSettings },
});

function initialState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      return { ...emptyState(), ...parsed, settings: { ...defaultSettings, ...parsed.settings } };
    }
  } catch {
    /* corrupted storage: start fresh */
  }
  return { ...emptyState(), ...demoState() };
}

function isValidState(x: unknown): x is AppState {
  const s = x as AppState;
  return !!s && Array.isArray(s.plants) && Array.isArray(s.journal) && Array.isArray(s.harvests) && typeof s.settings === 'object';
}

const careField: Partial<Record<CareType, 'lastWatered' | 'lastFertilized'>> = { water: 'lastWatered', fertilize: 'lastFertilized' };

function useBotanyState() {
  const [state, setState] = useState<AppState>(initialState);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* quota exceeded */
    }
  }, [state]);

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const actions = useMemo(
    () => ({
      addPlant(p: Omit<GardenPlant, 'id' | 'createdAt'>) {
        const plant: GardenPlant = { ...p, id: uid(), createdAt: today() };
        update((s) => ({ ...s, plants: [plant, ...s.plants] }));
        return plant;
      },
      updatePlant(id: string, patch: Partial<GardenPlant>) {
        update((s) => ({ ...s, plants: s.plants.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
      },
      deletePlant(id: string) {
        update((s) => ({
          ...s,
          plants: s.plants.filter((p) => p.id !== id),
          logs: s.logs.filter((l) => l.plantId !== id),
          tasks: s.tasks.filter((t) => t.plantId !== id),
          harvests: s.harvests.map((h) => (h.plantId === id ? { ...h, plantId: undefined } : h)),
          journal: s.journal.map((j) => (j.plantId === id ? { ...j, plantId: undefined } : j)),
        }));
      },
      setStage(id: string, stage: number) {
        update((s) => ({
          ...s,
          plants: s.plants.map((p) =>
            p.id === id ? { ...p, stage, stageDates: { ...p.stageDates, [stage]: p.stageDates[stage] ?? today() } } : p,
          ),
        }));
      },
      logCare(plantId: string, type: CareType, note?: string, date = today()) {
        const log: CareLog = { id: uid(), plantId, type, date, note };
        const field = careField[type];
        update((s) => ({
          ...s,
          logs: [log, ...s.logs],
          plants: field ? s.plants.map((p) => (p.id === plantId ? { ...p, [field]: date } : p)) : s.plants,
        }));
      },
      deleteLog(id: string) {
        update((s) => ({ ...s, logs: s.logs.filter((l) => l.id !== id) }));
      },
      addTask(t: Omit<Task, 'id' | 'done'>) {
        update((s) => ({ ...s, tasks: [...s.tasks, { ...t, id: uid(), done: false }] }));
      },
      toggleTask(id: string) {
        update((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return s;
          const done = !task.done;
          let next: AppState = { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done, doneAt: done ? today() : undefined } : t)) };
          // Completing a plant-linked task also records it in the plant's care history.
          if (done && task.plantId) {
            const log: CareLog = { id: uid(), plantId: task.plantId, type: task.type, date: today(), note: task.title };
            next = { ...next, logs: [log, ...next.logs] };
            const field = careField[task.type];
            if (field) next.plants = next.plants.map((p) => (p.id === task.plantId ? { ...p, [field]: today() } : p));
          }
          return next;
        });
      },
      deleteTask(id: string) {
        update((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
      },
      addHarvest(h: Omit<Harvest, 'id'>) {
        update((s) => ({ ...s, harvests: [{ ...h, id: uid() }, ...s.harvests] }));
      },
      updateHarvest(id: string, patch: Partial<Harvest>) {
        update((s) => ({ ...s, harvests: s.harvests.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));
      },
      deleteHarvest(id: string) {
        update((s) => ({ ...s, harvests: s.harvests.filter((h) => h.id !== id) }));
      },
      addJournal(e: Omit<JournalEntry, 'id'>) {
        update((s) => ({ ...s, journal: [{ ...e, id: uid() }, ...s.journal] }));
      },
      updateJournal(id: string, patch: Partial<JournalEntry>) {
        update((s) => ({ ...s, journal: s.journal.map((j) => (j.id === id ? { ...j, ...patch } : j)) }));
      },
      deleteJournal(id: string) {
        update((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) }));
      },
      toggleFavorite(speciesId: string) {
        update((s) => ({
          ...s,
          favorites: s.favorites.includes(speciesId) ? s.favorites.filter((f) => f !== speciesId) : [...s.favorites, speciesId],
        }));
      },
      updateSettings(patch: Partial<Settings>) {
        update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
      },
      clearAll() {
        update((s) => ({ ...emptyState(), settings: { ...s.settings, seeded: false } }));
      },
      loadDemo() {
        update((s) => ({ ...emptyState(), ...demoState(), settings: { ...s.settings, seeded: true } }));
      },
      importData(json: string) {
        const parsed = JSON.parse(json);
        if (!isValidState(parsed)) throw new Error('This file is not a Botany backup.');
        setState({ ...emptyState(), ...parsed, settings: { ...defaultSettings, ...parsed.settings } });
      },
    }),
    [update],
  );

  return { state, actions };
}

type Ctx = ReturnType<typeof useBotanyState>;
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useBotanyState();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

/** Next due date for a recurring care action. */
export const nextDue = (last: string | null, every: number, planted: string) => {
  if (!every) return null;
  if (!last) return diffDays(planted, today()) > 0 ? planted : today();
  return addDays(last, every);
};

/**
 * Build the agenda between `from` and `to` (inclusive): projected watering/fertilizing
 * occurrences for every plant plus custom tasks. Overdue recurring items are pinned to their
 * original due date so they surface in "overdue".
 */
export function buildAgenda(state: AppState, from: string, to: string, includeDone = false): AgendaItem[] {
  const t = today();
  const items: AgendaItem[] = [];
  for (const p of state.plants) {
    const recurring: [AgendaItem['kind'], string | null, number, string][] = [
      ['water', p.lastWatered, p.waterEvery, `Water ${p.nickname}`],
      ['fertilize', p.lastFertilized, p.fertilizeEvery, `Fertilize ${p.nickname}`],
    ];
    for (const [kind, last, every, title] of recurring) {
      let due = nextDue(last, every, p.plantedAt);
      if (!due || every <= 0) continue;
      // Overdue occurrence shown once; future occurrences projected forward.
      let guard = 0;
      while (due <= to && guard++ < 400) {
        if (due >= from) {
          items.push({
            key: `${kind}-${p.id}-${due}`, kind, title, date: due, plantId: p.id,
            type: kind === 'water' ? 'water' : 'fertilize', overdue: due < t, done: false,
          });
        }
        due = addDays(due < t ? t : due, every);
        if (due < t) due = t;
      }
    }
  }
  for (const task of state.tasks) {
    if (task.date < from || task.date > to) continue;
    if (task.done && !includeDone) continue;
    items.push({
      key: `task-${task.id}`, kind: 'custom', title: task.title, date: task.date, plantId: task.plantId,
      taskId: task.id, type: task.type, overdue: !task.done && task.date < t, done: task.done,
    });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
