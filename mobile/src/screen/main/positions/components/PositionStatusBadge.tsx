import React from 'react';
import { AppBadge } from '../../../../components/common';
import type {
  DayOfWeek,
  DayScheduleConfig,
  PositionStatus,
  WorkSchedule,
} from '../../../../services/api';

export const AVAILABLE_MODULES = [
  {
    key: 'hrms',
    label: 'HRMS Module',
    description: 'Workforce management, Roster, Attendance & Leaves',
  },
] as const;

export const DAYS: readonly { key: DayOfWeek; label: string; short: string }[] =
  [
    { key: 'monday', label: 'Monday', short: 'Mon' },
    { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { key: 'thursday', label: 'Thursday', short: 'Thu' },
    { key: 'friday', label: 'Friday', short: 'Fri' },
    { key: 'saturday', label: 'Saturday', short: 'Sat' },
    { key: 'sunday', label: 'Sunday', short: 'Sun' },
  ];

export const DEFAULT_SCHEDULE: WorkSchedule = {
  monday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  tuesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  wednesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  thursday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  friday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  saturday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
  sunday: { workingDay: false, startTime: null, endTime: null },
};

export function normalizeScheduleForState(
  schedule?: Partial<WorkSchedule> | null,
): Record<DayOfWeek, DayScheduleConfig> {
  const result = {} as Record<DayOfWeek, DayScheduleConfig>;
  for (const { key } of DAYS) {
    const val = schedule?.[key];
    if (typeof val === 'boolean') {
      result[key] = {
        workingDay: val,
        startTime: val ? '09:00' : null,
        endTime: val ? '18:00' : null,
      };
    } else if (val && typeof val === 'object') {
      const isWorking = Boolean(val.workingDay);
      result[key] = {
        workingDay: isWorking,
        startTime: isWorking ? val.startTime || '09:00' : null,
        endTime: isWorking ? val.endTime || '18:00' : null,
      };
    } else {
      const defaultWorking = key !== 'sunday';
      result[key] = {
        workingDay: defaultWorking,
        startTime: defaultWorking ? '09:00' : null,
        endTime: defaultWorking ? '18:00' : null,
      };
    }
  }
  return result;
}

export function formatScheduleSummary(
  schedule?: Partial<WorkSchedule> | null,
): string {
  if (!schedule) {
    return 'Mon–Sat: 09:00–18:00 | Sun: OFF';
  }

  const items = DAYS.map(d => {
    const val = schedule[d.key];
    let isWorking = false;
    let start = '09:00';
    let end = '18:00';

    if (typeof val === 'boolean') {
      isWorking = val;
    } else if (val && typeof val === 'object') {
      isWorking = Boolean(val.workingDay);
      start = val.startTime || '09:00';
      end = val.endTime || '18:00';
    }

    return {
      short: d.short,
      timingKey: isWorking ? `${start}–${end}` : 'OFF',
    };
  });

  const groups: { startDay: string; endDay: string; timingKey: string }[] = [];
  let cur: { startDay: string; endDay: string; timingKey: string } | null = null;

  for (const item of items) {
    if (!cur) {
      cur = {
        startDay: item.short,
        endDay: item.short,
        timingKey: item.timingKey,
      };
    } else if (cur.timingKey === item.timingKey) {
      cur.endDay = item.short;
    } else {
      groups.push(cur);
      cur = {
        startDay: item.short,
        endDay: item.short,
        timingKey: item.timingKey,
      };
    }
  }
  if (cur) {
    groups.push(cur);
  }

  return groups
    .map(g => {
      const dayRange =
        g.startDay === g.endDay ? g.startDay : `${g.startDay}–${g.endDay}`;
      return `${dayRange}: ${g.timingKey}`;
    })
    .join(' | ');
}

export function PositionStatusBadge({
  status,
  testID,
}: {
  status?: PositionStatus | null;
  testID?: string;
}) {
  const isActive = status !== 'inactive';
  return (
    <AppBadge
      label={isActive ? 'Active' : 'Inactive'}
      showDot
      testID={testID}
      variant={isActive ? 'success' : 'error'}
    />
  );
}

export function RosterEligibilityBadge({
  eligible,
  testID,
}: {
  eligible?: boolean;
  testID?: string;
}) {
  return (
    <AppBadge
      label={eligible ? 'Roster Eligible' : 'Normal Schedule'}
      testID={testID}
      variant={eligible ? 'info' : 'neutral'}
    />
  );
}
