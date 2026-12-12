import { useRef, useState } from 'react';
import { Download, Upload, RefreshCw, Trash2, Bell, User, Ruler, Database, Info } from 'lucide-react';
import { useStore } from '../store/store';
import { PageHeader, Segmented } from '../components/ui';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Toggle } from './Encyclopedia';
import { today } from '../lib/dates';

export default function Settings() {
  const { state, actions } = useStore();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<null | 'clear' | 'demo'>(null);
  const [name, setName] = useState(state.settings.name);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `botany-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup downloaded');
  };

  const importData = async (file: File) => {
    try {
      actions.importData(await file.text());
      toast('Backup restored');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Import failed', { tone: 'info' });
    }
  };

  const toggleNotifications = async (on: boolean) => {
    if (on && 'Notification' in window) {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') {
        toast('Notifications were blocked by the browser', { tone: 'info' });
        return;
      }
    } else if (on) {
      toast('This browser does not support notifications', { tone: 'info' });
      return;
    }
    actions.updateSettings({ notifications: on });
    toast(on ? 'Daily reminders enabled' : 'Reminders turned off');
  };

  const storageKb = Math.round(new Blob([JSON.stringify(state)]).size / 1024);

  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Settings" title="Make Botany yours" />
      <div className="stagger space-y-5">
        <Section icon={User} title="Profile">
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); actions.updateSettings({ name: name.trim() || 'Gardener' }); toast('Name saved'); }}>
            <input className="input flex-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={30} aria-label="Your name" />
            <button className="btn-primary">Save</button>
          </form>
        </Section>

        <Section icon={Ruler} title="Units">
          <Segmented value={state.settings.units} onChange={(units) => actions.updateSettings({ units })} options={[{ value: 'metric', label: 'Metric (°C, kg)' }, { value: 'imperial', label: 'Imperial (°F, lb)' }]} />
        </Section>

        <Section icon={Bell} title="Reminders">
          <Toggle label="Show a browser notification with today’s care tasks when I open Botany" checked={state.settings.notifications} onChange={toggleNotifications} />
          <p className="mt-2 text-xs text-forest-800/50">In-app reminders always appear on the dashboard and calendar. Botany has no server, so notifications show when the app is open.</p>
        </Section>

        <Section icon={Database} title="Your data">
          <p className="mb-4 text-sm text-forest-800/65">
            Everything is stored privately in this browser’s LocalStorage ({storageKb} KB): {state.plants.length} plants, {state.logs.length} care logs, {state.harvests.length} harvests, {state.journal.length} journal entries.
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline" onClick={exportData}><Download className="h-4 w-4" /> Export backup</button>
            <button className="btn-outline" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import backup</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
            <button className="btn-outline" onClick={() => setConfirm('demo')}><RefreshCw className="h-4 w-4" /> Load sample garden</button>
            <button className="btn-danger" onClick={() => setConfirm('clear')}><Trash2 className="h-4 w-4" /> Erase all data</button>
          </div>
        </Section>

        <Section icon={Info} title="About">
          <p className="text-sm leading-relaxed text-forest-800/65">
            Botany v1.0 · Botanical photography from Wikipedia and Wikimedia Commons, used under their free licenses (CC BY-SA and public domain). Plant data is a general guide: always adapt to your local climate.
          </p>
        </Section>
      </div>

      <ConfirmDialog open={confirm === 'clear'} onClose={() => setConfirm(null)} title="Erase all data?" message="All plants, care history, harvests, journal entries and favorites will be permanently deleted from this browser. Export a backup first if you want to keep them." confirmLabel="Erase everything" onConfirm={() => { actions.clearAll(); toast('All data erased', { tone: 'info' }); }} />
      <ConfirmDialog open={confirm === 'demo'} onClose={() => setConfirm(null)} title="Load the sample garden?" message="This replaces your current data with a sample garden. Export a backup first if you want to keep your data." confirmLabel="Load sample" onConfirm={() => { actions.loadDemo(); toast('Sample garden loaded'); }} />
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-forest-900"><Icon className="h-5 w-5 text-earth-500" /> {title}</h2>
      {children}
    </section>
  );
}
