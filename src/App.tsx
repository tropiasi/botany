import { useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { StoreProvider, useStore, buildAgenda } from './store/store';
import { ToastProvider } from './components/Toast';
import Dashboard from './pages/Dashboard';
import Encyclopedia from './pages/Encyclopedia';
import SpeciesDetail from './pages/SpeciesDetail';
import Garden from './pages/Garden';
import PlantDetail from './pages/PlantDetail';
import CalendarPage from './pages/CalendarPage';
import Harvests from './pages/Harvests';
import Journal from './pages/Journal';
import Guides, { GuideDetail } from './pages/Guides';
import Favorites from './pages/Favorites';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import { today } from './lib/dates';

/** Once per day, if enabled, show a browser notification summarising today's care tasks. */
function DailyReminder() {
  const { state } = useStore();
  useEffect(() => {
    if (!state.settings.notifications || !('Notification' in window) || Notification.permission !== 'granted') return;
    const key = 'botany:lastNotified';
    if (localStorage.getItem(key) === today()) return;
    const due = buildAgenda(state, '0000-01-01', today());
    if (due.length) {
      new Notification('Botany · care for today', {
        body: due.slice(0, 4).map((d) => d.title).join(' · ') + (due.length > 4 ? ` · +${due.length - 4} more` : ''),
      });
    }
    localStorage.setItem(key, today());
  }, [state]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        {/* HashRouter keeps deep links working on GitHub Pages without server rewrites. */}
        <HashRouter>
          <DailyReminder />
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="encyclopedia" element={<Encyclopedia />} />
              <Route path="encyclopedia/:id" element={<SpeciesDetail />} />
              <Route path="garden" element={<Garden />} />
              <Route path="garden/:id" element={<PlantDetail />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="harvests" element={<Harvests />} />
              <Route path="journal" element={<Journal />} />
              <Route path="guides" element={<Guides />} />
              <Route path="guides/:id" element={<GuideDetail />} />
              <Route path="favorites" element={<Favorites />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </StoreProvider>
  );
}
