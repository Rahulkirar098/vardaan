export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Returns local `YYYY-MM-DD` date key, preserving date-only ISO strings cleanly. */
export function getLocalDateKey(input: Date | string = new Date()): string {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    const isoPrefix = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoPrefix && !trimmed.includes('T')) {
      return isoPrefix[1];
    }
  }

  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Formats a local date as `DD MMM YYYY` (e.g. `15 Apr 2026`). */
export function formatDisplayDate(input?: string | Date | null): string {
  if (!input) {
    return '—';
  }
  let date: Date;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match && !trimmed.includes('T')) {
      date = new Date(
        parseInt(match[1], 10),
        parseInt(match[2], 10) - 1,
        parseInt(match[3], 10),
      );
    } else {
      date = new Date(trimmed);
    }
  } else {
    date = input;
  }
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return `${pad2(date.getDate())} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** Returns canonical calendar `YYYY-MM-DD` key from a Date or ISO date string without timezone day-shifting. */
export function getCalendarDateKey(input?: Date | string | null): string {
  if (!input) {
    return '';
  }
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      return '';
    }
    return `${input.getUTCFullYear()}-${pad2(input.getUTCMonth() + 1)}-${pad2(input.getUTCDate())}`;
  }
  const trimmed = String(input).trim();
  const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return `${parsed.getUTCFullYear()}-${pad2(parsed.getUTCMonth() + 1)}-${pad2(parsed.getUTCDate())}`;
}

/** Formats a canonical calendar date (`YYYY-MM-DD` or UTC boundary ISO) as `DD MMM YYYY`. */
export function formatCalendarDisplayDate(input?: string | Date | null): string {
  const key = getCalendarDateKey(input);
  if (!key) {
    return '—';
  }
  return formatDisplayDate(key);
}

/** Formats a UTC date string as `DD MMM YYYY` (e.g. `01 Jan 2026`). */
export function formatUtcDisplayDate(input?: string | null): string {
  if (!input) {
    return '—';
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return `${pad2(date.getUTCDate())} ${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Formats a UTC date string as `DD MMM` (e.g. `05 Apr`). */
export function formatUtcShortDate(input?: string | null): string {
  if (!input) {
    return '—';
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return `${pad2(date.getUTCDate())} ${MONTHS_SHORT[date.getUTCMonth()]}`;
}

/** Formats an ISO timestamp or `HH:mm` 24-hour string into `hh:mm AM/PM`. */
export function formatTime12h(input?: string | null): string {
  if (!input) {
    return '—';
  }

  if (input.includes('T') || input.includes('Z')) {
    const date = new Date(input);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }
    const rawHours = date.getHours();
    const minutes = pad2(date.getMinutes());
    const suffix = rawHours >= 12 ? 'PM' : 'AM';
    const hour12 = rawHours % 12 || 12;
    return `${pad2(hour12)}:${minutes} ${suffix}`;
  }

  if (input.includes(':')) {
    const [rawHour, rawMinute = '00'] = input.trim().split(':');
    const parsedHour = parseInt(rawHour, 10);
    if (Number.isNaN(parsedHour)) {
      return input;
    }
    const suffix = parsedHour >= 12 ? 'PM' : 'AM';
    const hour12 = parsedHour % 12 || 12;
    return `${pad2(hour12)}:${rawMinute.slice(0, 2)} ${suffix}`;
  }

  return input;
}

/** Formats elapsed milliseconds as `HHh MMm SSs`. */
export function formatTimerHms(elapsedMs: number): string {
  const safeSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
}

/** Formats a total minute count as `Xh MMm` (or `—` if empty when requested). */
export function formatHoursMinutes(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) {
    return '0h 00m';
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${pad2(minutes)}m`;
}

/** Formats an ISO timestamp into local `DD MMM YYYY, hh:mm AM/PM`. */
export function formatDateTimeDisplay(input?: string | null): string {
  if (!input) {
    return '—';
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  const rawHours = date.getHours();
  const minutes = pad2(date.getMinutes());
  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 || 12;
  return `${formatDisplayDate(date)}, ${pad2(hour12)}:${minutes} ${suffix}`;
}
