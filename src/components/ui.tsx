import type { ReactNode } from 'react';
import {
  Droplets, FlaskConical, Scissors, Shovel, ShieldPlus, Flower2, ClipboardList, Search, Star, X, type LucideIcon,
} from 'lucide-react';
import type { CareType, Difficulty } from '../types';

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-balance text-4xl font-semibold leading-[1.05] text-forest-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-forest-800/65">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex animate-fade-up flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-lime-200 to-forest-100">
        <Icon className="h-7 w-7 text-forest-700" />
      </div>
      <h3 className="text-xl font-semibold text-forest-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-forest-800/60">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ProgressRing({ value, size = 56, stroke = 6, label }: { value: number; size?: number; stroke?: number; label?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} fill="none" className="text-forest-900/[0.07]" />
        <circle
          cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" strokeLinecap="round"
          stroke="url(#ring-grad)" strokeDasharray={c} strokeDashoffset={c * (1 - v)}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)' }}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b0de38" />
            <stop offset="1" stopColor="#2f7547" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-xs font-semibold text-forest-900">{label ?? `${Math.round(v * 100)}%`}</span>
    </div>
  );
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-forest-900/[0.07] ${className}`}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-lime-400 to-forest-500 transition-[width] duration-700"
        style={{ width: `${Math.max(3, Math.min(100, value * 100))}%` }}
      />
    </div>
  );
}

const diffTone: Record<Difficulty, string> = {
  Easy: 'bg-lime-100 text-lime-800',
  Moderate: 'bg-earth-100 text-earth-700',
  Challenging: 'bg-clay-500/10 text-clay-600',
};
export const DifficultyBadge = ({ level }: { level: Difficulty }) => <span className={`pill ${diffTone[level]}`}>{level}</span>;

export const CARE_META: Record<CareType, { label: string; icon: LucideIcon; tone: string }> = {
  water: { label: 'Watering', icon: Droplets, tone: 'bg-sky-100 text-sky-700' },
  fertilize: { label: 'Fertilizing', icon: FlaskConical, tone: 'bg-lime-100 text-lime-800' },
  prune: { label: 'Pruning', icon: Scissors, tone: 'bg-earth-100 text-earth-700' },
  repot: { label: 'Repotting', icon: Shovel, tone: 'bg-earth-100 text-earth-800' },
  treat: { label: 'Treatment', icon: ShieldPlus, tone: 'bg-clay-500/10 text-clay-600' },
  pollinate: { label: 'Pollination', icon: Flower2, tone: 'bg-pink-100 text-pink-700' },
  other: { label: 'Task', icon: ClipboardList, tone: 'bg-forest-100 text-forest-700' },
};

export function CareIcon({ type, size = 'md' }: { type: CareType; size?: 'sm' | 'md' }) {
  const m = CARE_META[type];
  const Icon = m.icon;
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${m.tone} ${size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}`}>
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
    </span>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-800/40" />
      <input
        className="input rounded-full pl-11 pr-10"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-forest-800/50 hover:bg-forest-900/5">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-full border border-forest-900/10 bg-white/70 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${value === o.value ? 'bg-forest-800 text-cream-50 shadow-soft' : 'text-forest-800/70 hover:text-forest-900'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StarRating({ value, onChange, size = 'md' }: { value: number; onChange?: (v: number) => void; size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <div className="inline-flex gap-0.5" role={onChange ? 'radiogroup' : undefined} aria-label={`Rating ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={`transition ${onChange ? 'hover:scale-110 active:scale-90' : 'cursor-default'}`}
        >
          <Star className={`${cls} ${n <= value ? 'fill-lime-400 text-lime-500' : 'text-forest-900/20'}`} />
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-forest-800/50">{hint}</span>}
    </label>
  );
}
