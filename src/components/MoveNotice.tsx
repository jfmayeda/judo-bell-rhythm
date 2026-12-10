import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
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
  return <Dialog open={visible} onOpenChange={open => { if (!open) void dismiss(); }}>
    <DialogContent className="w-[calc(100%-2rem)] rounded-xl border-primary/40">
      <DialogHeader>
        <DialogTitle className="pr-6 leading-snug">We are moving off Lovable — please export your data.</DialogTitle>
        <DialogDescription className="pt-2 leading-relaxed">SVJ Class Bell is moving to Vercel. Your schedules are saved only in this browser and will not transfer automatically. Keep a JSON backup to import at the new site. The new address will be shared when ready.</DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2">
        <Button variant="ghost" onClick={() => void dismiss()}>Dismiss</Button>
        <ExportBackupButton label="Export my data" onExport={() => void dismiss()} />
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}