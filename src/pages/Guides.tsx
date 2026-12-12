import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Compass, GraduationCap } from 'lucide-react';
import { GUIDES, guideById, type Guide } from '../data/guides';
import { speciesById } from '../data/species';
import { PageHeader, EmptyState } from '../components/ui';
import { PlantImage } from '../components/PlantImage';
import { SpeciesCard } from '../components/SpeciesCard';

const CATS = ['All', 'Getting started', 'Techniques', 'Care', 'Troubleshooting'] as const;

export default function Guides() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('All');
  const list = GUIDES.filter((g) => cat === 'All' || g.category === cat);
  const [lead, ...rest] = list;
  return (
    <div>
      <PageHeader eyebrow="Growing guides" title="Learn from the tropics" subtitle="Practical, field-tested techniques for growing exotic fruit anywhere, from windowsill to greenhouse." />
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {CATS.map((c) => <button key={c} onClick={() => setCat(c)} className={`${cat === c ? 'chip-on' : 'chip-off'} shrink-0`}>{c}</button>)}
      </div>
      {lead && (
        <Link to={`/guides/${lead.id}`} className="card card-hover group mb-6 grid animate-fade-up overflow-hidden p-2 md:grid-cols-2">
          <PlantImage speciesId={lead.heroSpecies} className="aspect-[16/10] md:aspect-auto md:min-h-[280px]" rounded="rounded-[1.3rem]" />
          <div className="flex flex-col justify-center p-6 md:p-10">
            <GuideMeta g={lead} />
            <h2 className="mt-3 text-3xl font-semibold text-forest-900 sm:text-4xl">{lead.title}</h2>
            <p className="mt-3 text-forest-800/70">{lead.summary}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-forest-700">Read guide <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </div>
        </Link>
      )}
      <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {rest.map((g) => (
          <Link key={g.id} to={`/guides/${g.id}`} className="card card-hover group flex flex-col overflow-hidden p-2">
            <PlantImage speciesId={g.heroSpecies} className="aspect-[16/9]" rounded="rounded-[1.3rem]" />
            <div className="flex flex-1 flex-col p-4">
              <GuideMeta g={g} />
              <h3 className="mt-2 text-xl font-semibold text-forest-900 group-hover:text-forest-600">{g.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-forest-800/65">{g.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function GuideMeta({ g }: { g: Guide }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-forest-800/55">
      <span className="pill bg-lime-100 text-lime-800">{g.category}</span>
      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {g.readMins} min</span>
      <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3" /> {g.level}</span>
    </div>
  );
}

export function GuideDetail() {
  const { id = '' } = useParams();
  const g = guideById(id);
  if (!g) return <EmptyState icon={Compass} title="Guide not found" text="This guide doesn’t exist." action={<Link to="/guides" className="btn-primary">All guides</Link>} />;
  const idx = GUIDES.indexOf(g);
  const next = GUIDES[(idx + 1) % GUIDES.length];
  return (
    <article className="mx-auto max-w-3xl">
      <Link to="/guides" className="btn-ghost -ml-3 mb-4 text-sm"><ArrowLeft className="h-4 w-4" /> All guides</Link>
      <div className="animate-fade-up">
        <GuideMeta g={g} />
        <h1 className="mt-4 text-balance text-4xl font-semibold leading-tight text-forest-900 sm:text-5xl">{g.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-forest-800/70">{g.summary}</p>
      </div>
      <PlantImage speciesId={g.heroSpecies} className="mt-8 aspect-[16/8] shadow-lift" rounded="rounded-4xl" zoom={false} />
      <div className="mt-10 space-y-10">
        {g.sections.map((s, i) => (
          <section key={s.heading} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <p className="font-display text-sm font-semibold text-earth-500">{String(i + 1).padStart(2, '0')}</p>
            <h2 className="text-2xl font-semibold text-forest-900">{s.heading}</h2>
            <p className="mt-3 text-[16px] leading-[1.8] text-forest-800/80">{s.body}</p>
            {s.bullets && (
              <ul className="mt-4 space-y-2 rounded-2xl bg-cream-200/60 p-5">
                {s.bullets.map((b) => <li key={b} className="flex gap-3 text-sm text-forest-800"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-lime-500" />{b}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
      <section className="mt-14">
        <h2 className="mb-4 text-2xl font-semibold text-forest-900">Species in this guide</h2>
        <div className="grid gap-5 sm:grid-cols-2">{g.related.map((sid) => speciesById(sid)).filter(Boolean).map((s) => <SpeciesCard key={s!.id} s={s!} />)}</div>
      </section>
      <Link to={`/guides/${next.id}`} className="card card-hover group mt-12 flex items-center justify-between gap-4 p-6">
        <div>
          <p className="eyebrow">Next guide</p>
          <p className="mt-1 font-display text-2xl font-semibold text-forest-900">{next.title}</p>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-800 text-lime-300 transition group-hover:translate-x-1"><ArrowRight className="h-5 w-5" /></span>
      </Link>
    </article>
  );
}
