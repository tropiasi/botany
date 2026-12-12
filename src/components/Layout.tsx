import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Sprout, CalendarDays, Apple, NotebookPen, Compass, Heart, Settings, Menu, X, Search, Leaf,
} from 'lucide-react';
import { useStore, buildAgenda } from '../store/store';
import { today } from '../lib/dates';
import { CommandPalette } from './CommandPalette';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/encyclopedia', label: 'Encyclopedia', icon: BookOpen },
  { to: '/garden', label: 'My Garden', icon: Sprout },
  { to: '/calendar', label: 'Care Calendar', icon: CalendarDays, badge: true },
  { to: '/harvests', label: 'Harvests', icon: Apple },
  { to: '/journal', label: 'Journal', icon: NotebookPen },
  { to: '/guides', label: 'Growing Guides', icon: Compass },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_TABS = [NAV[0], NAV[1], NAV[2], NAV[3]];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-400 to-forest-600 shadow-soft">
        <Leaf className="h-5 w-5 animate-sway text-white" strokeWidth={2.2} />
      </span>
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-cream-50' : 'text-forest-900'}`}>Botany</span>
    </span>
  );
}

export function Layout() {
  const { state } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const dueCount = useMemo(() => buildAgenda(state, '0000-01-01', today()).length, [state]);

  useEffect(() => {
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive ? 'bg-cream-50/10 text-cream-50' : 'text-cream-50/60 hover:bg-cream-50/5 hover:text-cream-50'
    }`;

  const navList = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink key={to} to={to} end={end} className={linkCls}>
          {({ isActive }) => (
            <>
              <span className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-lime-400 transition ${isActive ? 'opacity-100' : 'opacity-0'}`} />
              <Icon className={`h-[18px] w-[18px] transition ${isActive ? 'text-lime-400' : 'group-hover:text-lime-300'}`} />
              <span className="flex-1">{label}</span>
              {badge && dueCount > 0 && (
                <span className="rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-bold text-forest-950">{dueCount}</span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  const sidebarInner = (
    <div className="flex h-full flex-col">
      <button onClick={() => navigate('/')} className="px-2 text-left">
        <Logo light />
      </button>
      <button
        onClick={() => setPalette(true)}
        className="mt-8 flex items-center gap-2 rounded-2xl border border-cream-50/10 bg-cream-50/5 px-3.5 py-2.5 text-sm text-cream-50/50 transition hover:border-cream-50/20 hover:text-cream-50/80"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Quick search</span>
        <kbd className="rounded-md bg-cream-50/10 px-1.5 py-0.5 text-[10px] font-semibold">⌘K</kbd>
      </button>
      <div className="mt-6 flex-1">{navList}</div>
      <div className="grain relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-lime-400/90 to-forest-500 p-5 text-forest-950">
        <p className="font-display text-lg font-semibold leading-tight">Hello, {state.settings.name}</p>
        <p className="mt-1 text-xs text-forest-950/70">
          {state.plants.length} plants growing · {state.favorites.length} favorites
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-72">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-forest-900 p-5 lg:block">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(400px_300px_at_0%_0%,rgba(176,222,56,.12),transparent)]" />
        <div className="relative h-full">{sidebarInner}</div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-forest-900/5 bg-cream-100/80 px-4 py-3 backdrop-blur-lg lg:hidden">
        <button onClick={() => navigate('/')}>
          <Logo />
        </button>
        <div className="flex items-center gap-1">
          <button className="icon-btn" onClick={() => setPalette(true)} aria-label="Search">
            <Search className="h-5 w-5" />
          </button>
          <button className="icon-btn" onClick={() => setDrawer(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-forest-950/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 w-[min(20rem,85vw)] animate-scale-in bg-forest-900 p-5">
            <button className="icon-btn absolute right-4 top-4 text-cream-50/70 hover:bg-white/10" onClick={() => setDrawer(false)} aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {sidebarInner}
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
        <Outlet />
      </main>

      {/* Mobile bottom tabs */}
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-3xl border border-forest-900/5 bg-white/90 p-1.5 shadow-lift backdrop-blur-lg lg:hidden">
        {MOBILE_TABS.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-medium transition ${isActive ? 'bg-forest-800 text-cream-50' : 'text-forest-800/60'}`
            }
          >
            <Icon className="h-5 w-5" />
            {label.split(' ').pop()}
            {badge && dueCount > 0 && <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-lime-400 ring-2 ring-white" />}
          </NavLink>
        ))}
        <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-medium text-forest-800/60">
          <Menu className="h-5 w-5" />
          More
        </button>
      </nav>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
