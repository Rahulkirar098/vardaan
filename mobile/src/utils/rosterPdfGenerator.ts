import { Share } from 'react-native';
import type {
  RosterAssignmentRecord,
  RosterColumn,
  RosterEmployeeRef,
  RosterRecord,
} from '../services/api';
import { formatTime12h, getLocalDateKey, MONTHS_LONG, MONTHS_SHORT, pad2 } from './date';

function parseDateInput(dateInput?: string | null): Date | null {
  if (!dateInput) {
    return null;
  }
  const isoPrefix = String(dateInput).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoPrefix) {
    const y = Number(isoPrefix[1]);
    const m = Number(isoPrefix[2]) - 1;
    const d = Number(isoPrefix[3]);
    return new Date(y, m, d);
  }
  const parsed = new Date(dateInput);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatRosterMonthYear(dateStr?: string | null): string {
  const d = parseDateInput(dateStr);
  if (!d) {
    return '';
  }
  return `${MONTHS_LONG[d.getMonth()].toUpperCase()} (${d.getFullYear()})`;
}

export function formatRosterDatePeriod(
  startStr?: string | null,
  endStr?: string | null,
): string {
  const formatShort = (dateInput?: string | null) => {
    const d = parseDateInput(dateInput);
    if (!d) return '';
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${String(
      d.getFullYear(),
    ).slice(-2)}`;
  };
  const start = formatShort(startStr);
  const end = formatShort(endStr);
  if (start && end) {
    return `${start} TO ${end}`;
  }
  return start || end || '';
}

function formatSubPeriod(startStr: string, endStr: string): string {
  const s = parseDateInput(startStr);
  const e = parseDateInput(endStr);
  if (!s || !e) return '';

  const startDay = pad2(s.getDate());
  const endDay = pad2(e.getDate());
  const startMonth = MONTHS_SHORT[s.getMonth()];
  const endMonth = MONTHS_SHORT[e.getMonth()];

  if (startStr === endStr) {
    return `${startDay} ${startMonth}`;
  }
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${startDay}–${endDay} ${startMonth}`;
  }
  return `${startDay} ${startMonth} – ${endDay} ${endMonth}`;
}

function buildDateRangesString(
  sortedDates: readonly string[],
  allRosterDates: readonly string[],
): string {
  if (sortedDates.length === 0) return '';
  if (allRosterDates.length > 0 && sortedDates.length === allRosterDates.length) {
    return '';
  }

  const blocks: Array<{ start: string; end: string }> = [];
  let blockStart = sortedDates[0];
  let prevDate = parseDateInput(sortedDates[0]);

  for (let i = 1; i < sortedDates.length; i += 1) {
    const currStr = sortedDates[i];
    const currDate = parseDateInput(currStr);
    if (prevDate && currDate) {
      const diffDays = Math.round(
        (currDate.getTime() - prevDate.getTime()) / 86_400_000,
      );
      if (diffDays === 1) {
        prevDate = currDate;
        continue;
      }
      blocks.push({ start: blockStart, end: getLocalDateKey(prevDate) });
    }
    blockStart = currStr;
    prevDate = currDate;
  }
  if (prevDate) {
    blocks.push({ start: blockStart, end: getLocalDateKey(prevDate) });
  }

  return `(${blocks.map(b => formatSubPeriod(b.start, b.end)).join(', ')})`;
}

function getAllDatesBetween(
  startStr?: string | null,
  endStr?: string | null,
): string[] {
  const start = parseDateInput(startStr);
  const end = parseDateInput(endStr);
  if (!start || !end) return [];
  const dates: string[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const limit = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cursor <= limit) {
    dates.push(getLocalDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

function getEmpDisplayInfo(ass: RosterAssignmentRecord): {
  empKey: string;
  name: string;
  phone: string;
} {
  let empKey = '';
  let name = ass.employeeName || '';
  let phone = '';

  if (ass.employeeId && typeof ass.employeeId === 'object') {
    const emp = ass.employeeId as RosterEmployeeRef;
    empKey = String(emp._id || emp.id || '');
    if (!name) {
      name = `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.trim() || emp.email || '';
    }
    phone = emp.phone || '';
  } else if (ass.employeeId) {
    empKey = String(ass.employeeId);
  }

  return {
    empKey: empKey || name || ass._id,
    name: name || 'Assigned Staff',
    phone,
  };
}

/**
 * Formats an active hospital duty roster matrix into a concise, shareable
 * schedule summary mirroring the web PDF layout (grouped by duty area & shift).
 */
export function buildRosterScheduleSummary(activeRoster: RosterRecord): string {
  const title = (activeRoster.title || 'HOSPITAL DUTY ROSTER').toUpperCase();
  const monthYear = formatRosterMonthYear(activeRoster.startDate);
  const period = formatRosterDatePeriod(
    activeRoster.startDate,
    activeRoster.endDate,
  );

  const columns: RosterColumn[] = Array.isArray(activeRoster.columns)
    ? [...activeRoster.columns].sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  const allRosterDates = getAllDatesBetween(
    activeRoster.startDate,
    activeRoster.endDate,
  );

  const dutyAreaSet = new Set<string>();
  const dutyAreas: Array<{ name: string }> = [];

  if (Array.isArray(activeRoster.dutyAreas)) {
    [...activeRoster.dutyAreas]
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .forEach(da => {
        const name = da.name?.trim();
        if (name && !dutyAreaSet.has(name.toUpperCase())) {
          dutyAreaSet.add(name.toUpperCase());
          dutyAreas.push({ name });
        }
      });
  }

  (activeRoster.assignments || []).forEach(ass => {
    const area = ass.dutyArea?.trim();
    if (area && !dutyAreaSet.has(area.toUpperCase())) {
      dutyAreaSet.add(area.toUpperCase());
      dutyAreas.push({ name: area });
    }
  });

  const lines: string[] = [
    `${title}${monthYear ? ` — ${monthYear}` : ''}`,
    period ? `Period: ${period}` : '',
    `Status: ${activeRoster.status}`,
    '',
  ].filter(Boolean);

  dutyAreas.forEach(area => {
    lines.push(`[${area.name.toUpperCase()}]`);
    columns.forEach(col => {
      const shiftTitle = col.title || 'SHIFT';
      const shiftTime =
        col.startTime && col.endTime
          ? ` (${formatTime12h(col.startTime)} – ${formatTime12h(col.endTime)})`
          : '';

      const cellMatches = (activeRoster.assignments || []).filter(ass => {
        const colMatch =
          ass.columnId === col.id ||
          (ass.shiftTitle || '').toUpperCase() === shiftTitle.toUpperCase();
        const areaMatch =
          (ass.dutyArea || '').toUpperCase() === area.name.toUpperCase();
        return colMatch && areaMatch;
      });

      const empMap = new Map<
        string,
        { name: string; phone: string; dates: Set<string> }
      >();
      cellMatches.forEach(ass => {
        const info = getEmpDisplayInfo(ass);
        const dateStrMatch =
          typeof ass.date === 'string'
            ? ass.date.match(/^(\d{4}-\d{2}-\d{2})/)
            : null;
        const dateKey = dateStrMatch
          ? dateStrMatch[1]
          : getLocalDateKey(ass.date);
        const existing = empMap.get(info.empKey) ?? {
          name: info.name,
          phone: info.phone,
          dates: new Set<string>(),
        };
        if (dateKey) {
          existing.dates.add(dateKey);
        }
        empMap.set(info.empKey, existing);
      });

      if (empMap.size === 0) {
        lines.push(`  • ${shiftTitle}${shiftTime}: —`);
        return;
      }

      const staffEntries = Array.from(empMap.values()).map(emp => {
        const sortedDates = Array.from(emp.dates).sort();
        const suffix = buildDateRangesString(sortedDates, allRosterDates);
        const phoneSuffix = emp.phone ? ` (${emp.phone})` : '';
        return `${emp.name}${phoneSuffix}${suffix ? ` ${suffix}` : ''}`;
      });

      lines.push(`  • ${shiftTitle}${shiftTime}: ${staffEntries.join(', ')}`);
    });
    lines.push('');
  });

  if (dutyAreas.length === 0) {
    lines.push('No duty areas or assignments recorded.');
  }

  return lines.join('\n').trim();
}

export async function exportRosterSchedule(
  activeRoster: RosterRecord | null,
): Promise<boolean> {
  if (!activeRoster) {
    return false;
  }
  const message = buildRosterScheduleSummary(activeRoster);
  await Share.share({
    title: activeRoster.title || 'Hospital Duty Roster',
    message,
  });
  return true;
}
