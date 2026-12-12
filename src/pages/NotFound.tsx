import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { EmptyState } from '../components/ui';

export default function NotFound() {
  return <EmptyState icon={Sprout} title="This path hasn’t sprouted" text="The page you’re looking for doesn’t exist." action={<Link to="/" className="btn-primary">Go to dashboard</Link>} />;
}
