import { Link } from 'react-router-dom';
import { Heart, MapPin, Sun, Droplets } from 'lucide-react';
import type { Species } from '../types';
import { PlantImage } from './PlantImage';
import { DifficultyBadge } from './ui';
import { useStore } from '../store/store';
import { useToast } from './Toast';
import { useState } from 'react';

export function FavoriteButton({ speciesId, className = '' }: { speciesId: string; className?: string }) {
  const { state, actions } = useStore();
  const toast = useToast();
  const fav = state.favorites.includes(speciesId);
  const [anim, setAnim] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        actions.toggleFavorite(speciesId);
        setAnim(true);
        setTimeout(() => setAnim(false), 400);
        toast(fav ? 'Removed from favorites' : 'Added to favorites', { tone: 'info' });
      }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/85 shadow-soft backdrop-blur transition hover:scale-110 active:scale-90 ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] transition ${anim ? 'animate-pop' : ''} ${fav ? 'fill-clay-500 text-clay-500' : 'text-forest-800'}`} />
    </button>
  );
}

export function SpeciesCard({ s }: { s: Species }) {
  return (
    <Link to={`/encyclopedia/${s.id}`} className="card card-hover group flex flex-col overflow-hidden p-2">
      <div className="relative">
        <PlantImage speciesId={s.id} className="aspect-[4/3]" rounded="rounded-[1.3rem]" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <DifficultyBadge level={s.difficulty} />
          {s.container && <span className="pill bg-white/85 text-forest-800 backdrop-blur">Pot-friendly</span>}
        </div>
        <FavoriteButton speciesId={s.id} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-xl font-semibold text-forest-900 transition group-hover:text-forest-600">{s.name}</h3>
          <span className="shrink-0 text-[11px] font-medium text-earth-600">{s.category}</span>
        </div>
        <p className="font-display text-sm italic text-forest-800/55">{s.scientific}</p>
        <p className="mt-2 line-clamp-2 text-sm text-forest-800/70">{s.tagline}</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs text-forest-800/60">
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{s.region}</span>
          <span className="flex items-center gap-1"><Sun className="h-3.5 w-3.5" />{s.sunHours}</span>
          <span className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5" />{s.water}</span>
        </div>
      </div>
    </Link>
  );
}
