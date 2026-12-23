import { MONTHS_LONG, pad2 } from '../../../../utils/date';

export const ROSTER_MONTH_OPTIONS = [
  { value: '', label: 'All Months' },
  ...MONTHS_LONG.map((label, idx) => ({ value: idx + 1, label })),
];

export function getRosterPeriodDateKey(dateValue) {
  if (!dateValue) return '';
  if (typeof dateValue === 'string') {
    const match = dateValue.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  const d = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function resolveRosterDefaultDate(startDate, endDate, fallbackToday) {
  const startKey = getRosterPeriodDateKey(startDate);
  const endKey = getRosterPeriodDateKey(endDate);
  if (!startKey) return fallbackToday || '';
  if (fallbackToday && endKey && fallbackToday >= startKey && fallbackToday <= endKey) {
    return fallbackToday;
  }
  return startKey;
}

export function buildMatrixCellKey(areaName, colTitle) {
  return `${String(areaName || '').trim().toLowerCase()}__${String(colTitle || '').trim().toLowerCase()}`;
}

export function buildRosterYearOptions(selectedYear) {
  const curYear = new Date().getFullYear();
  const base = [curYear - 2, curYear - 1, curYear, curYear + 1];
  if (selectedYear && !base.includes(Number(selectedYear))) {
    base.push(Number(selectedYear));
  }
  return [
    { value: '', label: 'All Years' },
    ...base.sort((a, b) => b - a).map((y) => ({ value: y, label: String(y) })),
  ];
}

export function filterRostersByQueryAndPeriod(
  rosters,
  { search = '', month = '', year = '' },
) {
  const query = search.trim().toLowerCase();
  const hasMonth = month !== '' && month !== null && month !== undefined;
  const hasYear = year !== '' && year !== null && year !== undefined;

  let winStart = '';
  let winEnd = '';
  if (hasMonth) {
    const yNum = hasYear ? Number(year) : new Date().getFullYear();
    const mNum = Number(month);
    const lastDay = new Date(yNum, mNum, 0).getDate();
    winStart = `${yNum}-${pad2(mNum)}-01`;
    winEnd = `${yNum}-${pad2(mNum)}-${pad2(lastDay)}`;
  } else if (hasYear) {
    const yNum = Number(year);
    winStart = `${yNum}-01-01`;
    winEnd = `${yNum}-12-31`;
  }

  return (rosters || []).filter((roster) => {
    const matchesTitle =
      !query || String(roster.title || '').toLowerCase().includes(query);
    if (!matchesTitle) return false;
    if (!winStart || !winEnd) return true;

    const startKey = getRosterPeriodDateKey(roster.startDate);
    const endKey = getRosterPeriodDateKey(roster.endDate) || startKey;
    if (!startKey) return false;
    return startKey <= winEnd && endKey >= winStart;
  });
}
