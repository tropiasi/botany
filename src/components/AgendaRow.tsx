import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Trash2 } from 'lucide-react';
import type { AgendaItem } from '../types';
import { CareIcon } from './ui';
import { useStore } from '../store/store';
import { useToast } from './Toast';
import { relativeDay } from '../lib/dates';
import { speciesById } from '../data/species';

export function AgendaRow({ item, showDate = true, allowDelete = false }: { item: AgendaItem; showDate?: boolean; allowDelete?: boolean }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const [leaving, setLeaving] = useState(false);
  const plant = state.plants.find((p) => p.id === item.plantId);

  const complete = () => {
    if (item.done && item.taskId) {
      actions.toggleTask(item.taskId);
      return;
    }
    setLeaving(true);
    setTimeout(() => {
      if (item.kind === 'custom' && item.taskId) actions.toggleTask(item.taskId);
      else if (item.plantId) actions.logCare(item.plantId, item.type);
      toast(`${item.title} · done`, item.taskId ? { action: { label: 'Undo', onClick: () => actions.toggleTask(item.taskId!) } } : undefined);
    }, 320);
  };

  return (
    <li
      className={`group flex items-center gap-3 rounded-2xl px-2 py-2 transition-all duration-300 hover:bg-forest-900/[0.03] ${
        leaving ? 'translate-x-4 opacity-0' : ''
      }`}
    >
      <button
        onClick={complete}
        aria-label={item.done ? 'Mark as not done' : 'Mark as done'}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
          item.done || leaving ? 'border-forest-500 bg-forest-500 text-white' : 'border-forest-900/20 text-transparent hover:border-lime-500 hover:text-lime-500'
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>
      <CareIcon type={item.type} size="sm" />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-medium ${item.done ? 'text-forest-800/40 line-through' : 'text-forest-900'}`}>{item.title}</p>
        <p className="truncate text-xs text-forest-800/50">
          {plant ? (
            <Link to={`/garden/${plant.id}`} className="hover:text-forest-700 hover:underline">
              {speciesById(plant.speciesId)?.name} · {plant.location}
            </Link>
          ) : (
            'General task'
          )}
        </p>
      </div>
      {showDate && (
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.overdue ? 'bg-clay-500/10 text-clay-600' : 'bg-forest-900/5 text-forest-800/60'}`}>
          {item.overdue ? `Overdue · ${relativeDay(item.date)}` : relativeDay(item.date)}
        </span>
      )}
      {allowDelete && item.taskId && (
        <button
          className="icon-btn h-8 w-8 opacity-0 transition group-hover:opacity-100 focus:opacity-100"
          aria-label="Delete reminder"
          onClick={() => {
            actions.deleteTask(item.taskId!);
            toast('Reminder deleted', { tone: 'info' });
          }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}
