import { z } from 'zod';
import type { Schedule, ScheduleGroup } from './scheduleStore';

const text = z.string().min(1).max(1000);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const order = z.number().int().nonnegative();
const bell = z.enum(['classic', 'school', 'gong', 'chime', 'schoolbell-loud', 'boxing']);
const section = z.object({
  id: text, name: text, startTime: time, endTime: time,
  durationMinutes: z.number().int().positive().max(1440), color: text,
  playEndBell: z.boolean(), playTwoMinWarning: z.boolean(),
});
const group = z.object({
  id: text, name: text, isActive: z.boolean(), scheduleIds: z.array(text), order,
});
const schedule = z.object({
  id: text, name: text, scheduleType: z.enum(['class', 'tournament', 'custom']),
  groupId: text, isActive: z.boolean(),
  dayOfWeek: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'any']).optional(),
  classStartTime: time, warningBellSound: bell, endBellSound: bell,
  sections: z.array(section).max(1000), order,
});
const schema = z.object({
  format: z.literal('svj-class-bell-backup'), version: z.literal(1),
  exportedAt: z.string().datetime(),
  groups: z.array(group).max(1000), schedules: z.array(schedule).max(10000),
});

export interface ScheduleBackup {
  format: 'svj-class-bell-backup';
  version: 1;
  exportedAt: string;
  groups: ScheduleGroup[];
  schedules: Schedule[];
}

export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

/** Validate the entire file before a caller is allowed to replace saved data. */
export function parseScheduleBackup(value: unknown): ScheduleBackup {
  const result = schema.safeParse(value);
  if (!result.success) throw new Error('Not a valid version 1 SVJ Class Bell backup. Check the file format, times, durations, and bell choices.');
  const data = result.data as ScheduleBackup;
  const unique = (ids: string[]) => new Set(ids).size === ids.length;
  if (!unique(data.groups.map(g => g.id)) || !unique(data.schedules.map(s => s.id))) {
    throw new Error('The backup contains duplicate group or class IDs.');
  }
  const ids = new Set(data.groups.map(g => g.id));
  for (const s of data.schedules) {
    if (!ids.has(s.groupId)) throw new Error(`Class "${s.name}" belongs to a missing group.`);
    if (!unique(s.sections.map(section => section.id))) throw new Error(`Class "${s.name}" contains duplicate section IDs.`);
    // Stored section times must agree with the duration-based timetable.
    let minutes = Number(s.classStartTime.slice(0, 2)) * 60 + Number(s.classStartTime.slice(3));
    const format = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    for (const section of s.sections) {
      if (section.startTime !== format(minutes) || section.endTime !== format(minutes + section.durationMinutes)) {
        throw new Error(`Class "${s.name}" has section times inconsistent with its durations.`);
      }
      minutes += section.durationMinutes;
    }
  }
  if (data.groups.filter(g => g.isActive).length > 1) throw new Error('Only one group can be active in a backup.');
  // scheduleIds is legacy metadata; groupId is the authoritative relationship.
  data.groups = data.groups.map(g => ({ ...g, scheduleIds: data.schedules.filter(s => s.groupId === g.id).sort((a, b) => a.order - b.order).map(s => s.id) }));
  return data;
}

export function createScheduleBackup(groups: ScheduleGroup[], schedules: Schedule[]): ScheduleBackup {
  return parseScheduleBackup({ format: 'svj-class-bell-backup', version: 1, exportedAt: new Date().toISOString(), groups, schedules });
}

export function downloadScheduleBackup(backup: ScheduleBackup) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `svj-class-bell-backup-${backup.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}