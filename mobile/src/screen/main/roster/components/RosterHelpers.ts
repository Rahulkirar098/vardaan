import type {
  EmployeeRecord,
  RosterAssignmentRecord,
  RosterColumn,
  RosterDutyArea,
  RosterEmployeeRef,
  RosterRecord,
} from '../../../../services/api';
import type { AppSelectOption } from '../../../../components/common';
import { getLocalDateKey, MONTHS_LONG, pad2 } from '../../../../utils';

export const DEFAULT_ROSTER_COLUMNS: RosterColumn[] = [
  { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '14:00', order: 1 },
  { id: 'col-2', title: 'AFTERNOON', startTime: '14:00', endTime: '20:00', order: 2 },
  { id: 'col-3', title: 'NIGHT', startTime: '20:00', endTime: '08:00', order: 3 },
];

export const DEFAULT_ROSTER_DUTY_AREAS: RosterDutyArea[] = [
  { id: 'da-1', name: 'GENERAL WARD FEMALE + MALE + DAY CARE WARD', order: 1 },
  { id: 'da-2', name: 'PRIVATE WARD + LABOUR ROOM (2ND FLOOR)', order: 2 },
  { id: 'da-3', name: 'NICU 2ND FLOOR', order: 3 },
  { id: 'da-4', name: 'PICU', order: 4 },
  { id: 'da-5', name: 'ICU 3RD FLOOR + PRIVATE WARD', order: 5 },
  { id: 'da-6', name: 'OT', order: 6 },
];

export const DEFAULT_TEMPLATE_COLUMNS: RosterColumn[] = [
  { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '16:00', order: 1 },
  { id: 'col-2', title: 'EVENING', startTime: '16:00', endTime: '00:00', order: 2 },
  { id: 'col-3', title: 'NIGHT', startTime: '00:00', endTime: '08:00', order: 3 },
];

export const DEFAULT_TEMPLATE_DUTY_AREAS: RosterDutyArea[] = [
  { id: 'da-1', name: 'ICU', order: 1 },
  { id: 'da-2', name: 'EMERGENCY', order: 2 },
  { id: 'da-3', name: 'OPD', order: 3 },
  { id: 'da-4', name: 'OT', order: 4 },
];

export function createRosterItemId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getRosterDateKey(date?: string | Date | null): string {
  if (!date) return '';
  if (typeof date === 'string') {
    const trimmed = date.trim();
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    if (
      match &&
      (!trimmed.includes('T') ||
        /T(?:00|12):00:00(?:\.000)?Z$/.test(trimmed))
    ) {
      return match[1];
    }
  }
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return getLocalDateKey(parsed);
}

export function parseLocalDateKey(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const key = getRosterDateKey(dateStr);
  const parts = key.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatShortPeriodDate(dateStr?: string | null): string {
  const parsed = parseLocalDateKey(dateStr);
  if (!parsed) return '';
  return `${pad2(parsed.getDate())}/${pad2(parsed.getMonth() + 1)}/${String(
    parsed.getFullYear(),
  ).slice(-2)}`;
}

export function getAssignmentEmployeeName(
  assignment: RosterAssignmentRecord,
): string {
  if (assignment.employeeName) return assignment.employeeName;
  if (assignment.employeeId && typeof assignment.employeeId === 'object') {
    const emp = assignment.employeeId as RosterEmployeeRef;
    const fullName = `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.trim();
    if (fullName) return fullName;
    if (emp.email) return emp.email;
  }
  return 'Assigned Staff';
}

export function getAssignmentEmployeePhone(
  assignment: RosterAssignmentRecord,
): string | null {
  if (assignment.employeeId && typeof assignment.employeeId === 'object') {
    return assignment.employeeId.phone || null;
  }
  return null;
}

export function getEmployeeDisplayLabel(employee: EmployeeRecord): string {
  const fullName = `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim();
  const position = employee.positionId?.name;
  const code = employee.employeeId;
  const parts = [fullName || employee.email];
  if (position) parts.push(position);
  if (code) parts.push(code);
  return parts.join(' • ');
}

export function getRosterBadgeVariant(
  status?: string,
): 'success' | 'warning' | 'neutral' | 'info' {
  const upper = String(status || '').toUpperCase();
  if (upper === 'PUBLISHED') return 'success';
  if (upper === 'DRAFT') return 'warning';
  if (upper === 'ARCHIVED') return 'neutral';
  return 'info';
}

export const ROSTER_MONTH_OPTIONS: AppSelectOption[] = [
  { label: 'All Months', value: '' },
  ...MONTHS_LONG.map((label, idx) => ({
    label,
    value: String(idx + 1),
  })),
];

export function resolveRosterDefaultDate(
  startDate?: string | Date | null,
  endDate?: string | Date | null,
  fallbackToday?: string,
): string {
  const startKey = getRosterDateKey(startDate);
  const endKey = getRosterDateKey(endDate);
  if (!startKey) return fallbackToday || '';
  if (
    fallbackToday &&
    endKey &&
    fallbackToday >= startKey &&
    fallbackToday <= endKey
  ) {
    return fallbackToday;
  }
  return startKey;
}

export function buildMatrixCellKey(
  areaName?: string | null,
  colTitle?: string | null,
): string {
  return `${String(areaName || '').trim().toLowerCase()}__${String(colTitle || '').trim().toLowerCase()}`;
}

export function buildRosterYearOptions(selectedYear?: string): AppSelectOption[] {
  const curYear = new Date().getFullYear();
  const base = [curYear - 2, curYear - 1, curYear, curYear + 1];
  const parsed = Number(selectedYear);
  if (selectedYear && !Number.isNaN(parsed) && !base.includes(parsed)) {
    base.push(parsed);
  }
  return [
    { label: 'All Years', value: '' },
    ...base.sort((a, b) => b - a).map(y => ({ label: String(y), value: String(y) })),
  ];
}

export function filterRostersByQueryAndPeriod(
  rosters: readonly RosterRecord[],
  {
    search = '',
    month = '',
    year = '',
  }: { search?: string; month?: string; year?: string },
): RosterRecord[] {
  const query = search.trim().toLowerCase();
  let winStart = '';
  let winEnd = '';

  if (month) {
    const yNum = year ? Number(year) : new Date().getFullYear();
    const mNum = Number(month);
    const lastDay = new Date(yNum, mNum, 0).getDate();
    winStart = `${yNum}-${pad2(mNum)}-01`;
    winEnd = `${yNum}-${pad2(mNum)}-${pad2(lastDay)}`;
  } else if (year) {
    const yNum = Number(year);
    winStart = `${yNum}-01-01`;
    winEnd = `${yNum}-12-31`;
  }

  return rosters.filter(roster => {
    const matchesTitle =
      !query || String(roster.title || '').toLowerCase().includes(query);
    if (!matchesTitle) return false;
    if (!winStart || !winEnd) return true;

    const startKey = getRosterDateKey(roster.startDate);
    const endKey = getRosterDateKey(roster.endDate) || startKey;
    if (!startKey) return false;
    return startKey <= winEnd && endKey >= winStart;
  });
}
