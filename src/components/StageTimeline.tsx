import { Check } from 'lucide-react';
import { STAGES } from '../types';
import { formatDate } from '../lib/dates';

export function StageTimeline({
  stage, stageDates, onSelect,
}: { stage: number; stageDates: Record<number, string>; onSelect?: (i: number) => void }) {
  return (
    <ol className="relative grid grid-cols-7 gap-1">
      <div className="absolute left-[7%] right-[7%] top-4 h-1 rounded-full bg-forest-900/[0.07]" />
      <div
        className="absolute left-[7%] top-4 h-1 rounded-full bg-gradient-to-r from-lime-400 to-forest-500 transition-[width] duration-700"
        style={{ width: `${(stage / (STAGES.length - 1)) * 86}%` }}
      />
      {STAGES.map((name, i) => {
        const done = i < stage;
        const current = i === stage;
        return (
          <li key={name} className="relative flex flex-col items-center text-center">
            <button
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(i)}
              title={onSelect ? `Set stage to ${name}` : name}
              className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                current
                  ? 'scale-110 border-lime-400 bg-forest-800 text-lime-300 shadow-glow'
                  : done
                    ? 'border-forest-500 bg-forest-500 text-white'
                    : 'border-forest-900/10 bg-white text-forest-800/40'
              } ${onSelect ? 'hover:scale-110 active:scale-95' : ''}`}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </button>
            <span className={`mt-2 text-[10px] font-semibold sm:text-xs ${current ? 'text-forest-900' : 'text-forest-800/50'}`}>{name}</span>
            {stageDates[i] && (i <= stage) && (
              <span className="hidden text-[10px] text-forest-800/40 sm:block">{formatDate(stageDates[i], { month: 'short', day: 'numeric' })}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
