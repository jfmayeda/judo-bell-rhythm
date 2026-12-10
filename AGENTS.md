# Project rules

- Keep class schedule data and notice dismissal in IndexedDB; this app operates locally without a server.
- Render the hosting move notice with the shared Dialog UI, not in the page flow, so it does not shift the class clock.
- `src/lib/scheduleBackup.ts` owns the versioned JSON contract and validation; validate before any replacement writes to protect existing schedules.
- Import groups, schedules and initialization metadata in one IndexedDB transaction so partial imports cannot overwrite user data.
- Backup UI lives in `BackupControls`; export reads saved data, while import explicitly confirms replacing saved data and unsaved edits.
- Use the existing React Router and Vite SPA structure; the class timer remains automatic and is independent of backup operations.
- Test backup rules with Vitest and fake IndexedDB; browser checks cover actual downloads and file-picker imports.