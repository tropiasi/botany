import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useStore } from '../store/store';
import { SPECIES } from '../data/species';
import { PageHeader, EmptyState } from '../components/ui';
import { SpeciesCard } from '../components/SpeciesCard';

export default function Favorites() {
  const { state } = useStore();
  const favs = SPECIES.filter((s) => state.favorites.includes(s.id));
  return (
    <div>
      <PageHeader eyebrow="Favorites" title="Your wish-list orchard" subtitle="Species you’ve saved to grow, revisit or dream about. Tap the heart on any plant to add it here." />
      {favs.length === 0 ? (
        <EmptyState icon={Heart} title="No favorites yet" text="Explore the encyclopedia and tap the heart on fruits you love." action={<Link to="/encyclopedia" className="btn-primary">Explore species</Link>} />
      ) : (
        <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{favs.map((s) => <SpeciesCard key={s.id} s={s} />)}</div>
      )}
    </div>
  );
}
