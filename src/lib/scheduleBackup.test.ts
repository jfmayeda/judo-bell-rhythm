import { createScheduleBackup, parseScheduleBackup } from './scheduleBackup';
import { dismissMoveNotice, exportScheduleBackup, importScheduleBackup, initializeSchedules, isMoveNoticeDismissed } from './scheduleStore';
import type { Schedule, ScheduleGroup } from './scheduleStore';

const groups: ScheduleGroup[] = [
  { id: 'camp', name: 'Winter camp', isActive: false, order: 1, scheduleIds: [] },
  { id: 'dojo', name: 'Dojo', isActive: true, order: 0, scheduleIds: ['training'] },
];
const schedules: Schedule[] = [{
  id: 'training', name: 'Tuesday practice', groupId: 'dojo', order: 0, isActive: false,
  scheduleType: 'custom', dayOfWeek: 'tuesday', classStartTime: '17:30',
  warningBellSound: 'boxing', endBellSound: 'schoolbell-loud',
  sections: [{ id: 'warmup', name: 'Warmup', startTime: '17:30', endTime: '17:40', durationMinutes: 10, color: 'hsl(217 91% 60%)', playEndBell: false, playTwoMinWarning: true }],
}];
const backup = () => createScheduleBackup(structuredClone(groups), structuredClone(schedules));

describe('schedule backup contract', () => {
  it('preserves all class settings and empty groups through JSON', () => {
    const data = backup();
    expect(parseScheduleBackup(JSON.parse(JSON.stringify(data)))).toEqual(data);
    expect(data.schedules).toEqual(schedules);
    expect(data.groups).toEqual(groups);
  });
  it.each([null, {}, { ...backup(), version: 2 }])('rejects wrong formats and unsupported versions', value => {
    expect(() => parseScheduleBackup(value)).toThrow();
  });
  it('rejects orphaned classes', () => {
    const data = backup(); data.schedules[0].groupId = 'missing';
    expect(() => parseScheduleBackup(data)).toThrow('missing group');
  });
  it('rejects duplicate IDs', () => {
    const data = backup(); data.groups.push(data.groups[0]);
    expect(() => parseScheduleBackup(data)).toThrow('duplicate');
  });
  it('rejects multiple active groups', () => {
    const data = backup(); data.groups[0].isActive = true;
    expect(() => parseScheduleBackup(data)).toThrow('Only one group');
  });
  it.each([-1, 0, 1.5])('rejects invalid section duration %s', duration => {
    const data = backup(); data.schedules[0].sections[0].durationMinutes = duration;
    expect(() => parseScheduleBackup(data)).toThrow();
  });
  it('rejects invalid or inconsistent times', () => {
    const data = backup(); data.schedules[0].classStartTime = '25:00';
    expect(() => parseScheduleBackup(data)).toThrow();
    const mismatch = backup(); mismatch.schedules[0].sections[0].endTime = '17:41';
    expect(() => parseScheduleBackup(mismatch)).toThrow('inconsistent');
  });
  it('rejects unsupported audio choices', () => {
    const data = { ...backup(), schedules: [{ ...schedules[0], endBellSound: 'unknown' }] };
    expect(() => parseScheduleBackup(data)).toThrow();
  });
  it('rebuilds legacy scheduleIds using authoritative class relationships', () => {
    const data = backup(); data.groups[1].scheduleIds = ['stale'];
    expect(parseScheduleBackup(data).groups[1].scheduleIds).toEqual(['training']);
  });
});

describe('IndexedDB replacement safety', () => {
  it('imports all settings and replaces old classes without changing notice dismissal', async () => {
    await initializeSchedules();
    await dismissMoveNotice();
    await importScheduleBackup(backup());
    const saved = await exportScheduleBackup();
    expect(saved.schedules).toEqual(schedules);
    expect(saved.groups.map(g => g.id)).toEqual(['dojo', 'camp']);
    expect(await isMoveNoticeDismissed()).toBe(true);
  });
  it('keeps existing data when import validation fails', async () => {
    await importScheduleBackup(backup());
    const before = await exportScheduleBackup();
    await expect(importScheduleBackup({ ...backup(), schedules: [{ ...schedules[0], groupId: 'missing' }] })).rejects.toThrow();
    const after = await exportScheduleBackup();
    expect(after.groups).toEqual(before.groups);
    expect(after.schedules).toEqual(before.schedules);
  });
  it('keeps intentionally empty backups empty after initialization', async () => {
    await importScheduleBackup(createScheduleBackup([], []));
    await initializeSchedules();
    expect((await exportScheduleBackup()).groups).toEqual([]);
    expect((await exportScheduleBackup()).schedules).toEqual([]);
  });
});