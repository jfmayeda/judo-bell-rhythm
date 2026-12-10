import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { dismissMoveNotice, isMoveNoticeDismissed } from '@/lib/scheduleStore';
import { ExportBackupButton } from './BackupControls';
import { toast } from 'sonner';

export function MoveNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { isMoveNoticeDismissed().then(dismissed => setVisible(!dismissed)).catch(() => setVisible(true)); }, []);
  if (!visible) return null;
  const dismiss = async () => {
    try { await dismissMoveNotice(); setVisible(false); }
    catch { toast.error('Could not save your dismissal. Please try again.'); }
  };
  return <aside aria-label="Hosting move notice" className="relative z-40 mx-4 mt-28 md:mt-32 rounded-xl border border-primary/40 bg-secondary p-4 md:p-5">
    <div className="flex flex-wrap items-center justify-between gap-4 pr-8">
      <div className="max-w-3xl">
        <h2 className="font-semibold text-foreground">We are moving off Lovable — please export your data.</h2>
        <p className="mt-1 text-sm text-muted-foreground">SVJ Class Bell is moving to Vercel. Your schedules are saved only in this browser and will not transfer automatically. Keep a JSON backup to import at the new site. The new address will be shared when ready.</p>
      </div>
      <ExportBackupButton label="Export my data" />
    </div>
    <button onClick={dismiss} aria-label="Dismiss moving notice" className="absolute top-3 right-3 p-2 text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
  </aside>;
}