# Export / import schedules and "we are moving" banner

## Goal

Let anyone using the class bell save all of their schedule groups and classes to a file, load that file back in later, and see a banner asking them to export before the app moves off Lovable. None of this reaches the live site until you merge and publish it yourself.

## Step 1 — You: create a new branch from main (before I build)

I cannot create or switch branches; that happens in GitHub and in Lovable's settings. The version open in Lovable right now is the tournament branch, so the work needs a fresh branch first.

1. In GitHub, open the repository and click the branch dropdown (top left of the file list).
2. Make sure `main` is selected, type `export-import` in the box, and click "Create branch: export-import from main".
3. In Lovable, open Project settings → Git and switch the synced branch to `export-import`.
4. Come back to this chat and say "switched". I will confirm the tournament pages are gone (proof we are on a copy of main) before changing anything.

If the GitHub connection is still broken after your username change, tell me what the Git settings page shows and we will sort that out first.

## Step 2 — Export

- An "Export" button in the Schedule Editor, next to "Reset to Defaults".
- Downloads one file named like `svj-class-bell-backup-2026-12-10.json` containing every group and every class (names, days, start times, sections, durations, colours, bell choices, bell toggles, order, which group is active).
- Exports what is saved, so unsaved edits in the editor are not included; the button says so in a short hint.

## Step 3 — Import

- An "Import" button beside Export that opens a file picker.
- The file is checked before anything is touched: it must be a class bell backup, with at least one group and one class, every class belonging to a group in the file, and valid times and durations. A bad file shows a clear message and leaves current data alone.
- A confirmation box states that importing replaces all current groups and classes, with counts from the file ("2 groups, 6 classes").
- On confirm, all existing data is replaced in one step (all or nothing), exactly one group is left active, and the main screen picks the next upcoming class automatically as it does today.

## Step 4 — Banner

- Shown at the top of the main clock screen the next time someone opens the app.
- Text: "SVJ Class Bell is moving to a new home. Your schedules are saved only in this browser — export them now so you can bring them with you."
- No address is shown, since there isn't one yet. Easy to add later.
- Buttons: "Export my data" (downloads the file straight from the banner) and a dismiss "x".
- It stays until dismissed or until an export is done, then stays hidden on that device. Small and out of the way so it does not interfere with reading the clock from across the dojo.

## Step 5 — Testing

Automated run in a real browser against the preview:

1. Open the app with default data, confirm the banner appears.
2. Edit a class (rename it, change a section duration), save, and export; check the downloaded file contains the edit.
3. Reset to defaults so the edit is gone.
4. Import the file; confirm the edited class and all groups are back and match the file exactly.
5. Try a broken file and a non-backup file; confirm an error appears and data is unchanged.
6. Dismiss the banner, reload, confirm it stays hidden.

## Step 6 — Docs

- Changelog entry for export/import and the banner.
- Roadmap: move "Export/import schedules (JSON)" to completed.

## Step 7 — You: going live (when ready)

Open a pull request from `export-import` into `main` in GitHub, merge it, switch Lovable back to `main`, then Publish. Until then the live site is unchanged.

## Technical details

- `src/lib/scheduleStore.ts`: add `exportAllData()` returning `{ app: 'svj-class-bell', formatVersion: 1, exportedAt, groups, schedules }`; `parseBackup(text)` that validates and normalises (reusing `migrateSchedule`, recomputing section times with `recalculateSectionTimes`, rebuilding each group's `scheduleIds`, forcing a single active group); `importAllData(backup)` that clears and rewrites `groups` and `schedules` in a single readwrite transaction, modelled on `resetToDefaults()`.
- New `src/lib/backupFile.ts`: Blob + temporary anchor download, and file reading.
- New `src/components/MigrationBanner.tsx`, mounted in `src/pages/Index.tsx` above the header; dismissed state in `localStorage` (`svj-migration-banner-dismissed`).
- `src/components/ScheduleEditor.tsx`: Export / Import buttons, hidden file input, confirm dialog using the existing alert dialog, reload editor data after import.
- No database version bump; the stored shapes do not change.
- Playwright script under `/tmp/browser/export-import/`, using the download event and `set_input_files`.

## Optional ideas

- Include the tournament timer's presets in the same backup file once that branch merges.
- A "last exported on" note in the editor.
