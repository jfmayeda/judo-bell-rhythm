import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportScheduleBackup, importScheduleBackup } from '@/lib/scheduleStore';
import { downloadScheduleBackup, MAX_BACKUP_BYTES, parseScheduleBackup } from '@/lib/scheduleBackup';
import { toast } from 'sonner';

export function ExportBackupButton({ label = 'Export', onExport }: { label?: string; onExport?: () => void }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      downloadScheduleBackup(await exportScheduleBackup());
      toast.success('Backup download started. Keep the JSON file somewhere safe.');
      onExport?.();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not export your data. Please try again.'); }
    finally { setBusy(false); }
  };
  return <Button variant="outline" disabled={busy} onClick={run} className="gap-2"><Download className="w-4 h-4" />{busy ? 'Exporting…' : label}</Button>;
}

export function BackupControls({ hasChanges, onImported }: { hasChanges: boolean; onImported: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const readFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Backup files must be smaller than 10 MB.');
      let value: unknown;
      try { value = JSON.parse(await file.text()); }
      catch { throw new Error('This file is not readable JSON. Choose an SVJ Class Bell backup.'); }
      const backup = parseScheduleBackup(value);
      const warning = `Replace all saved data with ${backup.groups.length} groups and ${backup.schedules.length} classes from this backup? This cannot be undone. Export your current data first.${hasChanges ? ' Unsaved edits will also be discarded.' : ''}`;
      if (!window.confirm(warning)) return;
      await importScheduleBackup(backup);
      toast.success('Backup imported successfully');
      onImported();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Import failed. Your saved data has not been replaced.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return <section aria-label="Schedule backups" className="glass-panel p-4 mb-6">
    <div className="flex flex-wrap items-center gap-2">
      <ExportBackupButton />
      <Button variant="outline" className="gap-2" disabled={busy} onClick={() => input.current?.click()}><Upload className="w-4 h-4" />{busy ? 'Importing…' : 'Import'}</Button>
      <input ref={input} type="file" accept=".json,application/json" aria-label="Import schedule backup" className="hidden" onChange={e => void readFile(e.target.files?.[0])} />
    </div>
    <p className="text-sm text-muted-foreground mt-2">Export includes all saved groups, classes, sections and bell settings. Save edits before exporting. Import replaces all current schedules.</p>
  </section>;
}