/**
 * Centralized Date & Time Utilities (aligned with mobile/src/utils/date.ts)
 */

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
];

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
];

export function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * Safely parse YYYY-MM-DD or ISO string into a local Date object.
 * If YYYY-MM-DD, parses as local midnight (not UTC midnight).
 */
export const parseLocalDateStr = (dateStr) => {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return dateStr;

  if (typeof dateStr === 'string') {
    const trimmed = dateStr.trim();
    const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match && !trimmed.includes('T')) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const day = parseInt(match[3], 10);
      return new Date(year, month, day);
    }
    const d = new Date(trimmed);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
};

/** Returns local `YYYY-MM-DD` date key, preserving date-only ISO strings cleanly. */
export function getLocalDateKey(input = new Date()) {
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

/** Alias kept for web callers */
export const getTodayDateStr = (dateInput = new Date()) => {
  const d = typeof dateInput === 'string' ? parseLocalDateStr(dateInput) : dateInput;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/** Formats a local date as `DD MMM YYYY` (e.g. `15 Apr 2026`). */
export function formatDisplayDate(input) {
  if (!input) {
    return '—';
  }
  const date = input instanceof Date ? input : parseLocalDateStr(input);
  if (!date || Number.isNaN(date.getTime())) {
    return '—';
  }
  return `${pad2(date.getDate())} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** Returns canonical calendar `YYYY-MM-DD` key from a Date or ISO date string without timezone day-shifting. */
export function getCalendarDateKey(input) {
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

/** Parses a calendar date (`YYYY-MM-DD` or UTC boundary ISO string) into a local midnight Date. */
export const parseCalendarDateStr = (input) => {
  const key = getCalendarDateKey(input);
  return key ? parseLocalDateStr(key) : null;
};

/** Formats a UTC date string as `DD MMM YYYY` (e.g. `01 Jan 2026`). */
export function formatUtcDisplayDate(input) {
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
export function formatUtcShortDate(input) {
  if (!input) {
    return '—';
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return `${pad2(date.getUTCDate())} ${MONTHS_SHORT[date.getUTCMonth()]}`;
}

/** Format a date string (YYYY-MM-DD or ISO) into local date format (e.g., "Sep 30, 2026") */
export const formatDate = (
  dateInput,
  options = { month: 'short', day: 'numeric', year: 'numeric' },
) => {
  if (!dateInput) return '—';
  try {
    const d = parseLocalDateStr(dateInput);
    if (!d || Number.isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString('en-US', options);
  } catch {
    return String(dateInput);
  }
};

/** Format a canonical calendar date string (`YYYY-MM-DD` or UTC boundary ISO) without local TZ day shifts */
export const formatCalendarDate = (
  dateInput,
  options = { month: 'short', day: 'numeric', year: 'numeric' },
) => {
  const key = getCalendarDateKey(dateInput);
  if (!key) return dateInput ? String(dateInput) : '—';
  return formatDate(key, options);
};

/** Format date to full day display (e.g., "Wednesday, September 30, 2026") */
export const formatDayFull = (dateInput) =>
  formatDate(dateInput, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

/** Formats an ISO timestamp, Date, or `HH:mm` 24-hour string into `hh:mm AM/PM`. */
export function formatTime12h(input) {
  if (!input) {
    return '—';
  }

  if (
    input instanceof Date ||
    (typeof input === 'string' && (input.includes('T') || input.includes('Z')))
  ) {
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }
    const rawHours = date.getHours();
    const minutes = pad2(date.getMinutes());
    const suffix = rawHours >= 12 ? 'PM' : 'AM';
    const hour12 = rawHours % 12 || 12;
    return `${pad2(hour12)}:${minutes} ${suffix}`;
  }

  if (typeof input === 'string' && input.includes(':')) {
    const [rawHour, rawMinute = '00'] = input.trim().split(':');
    const parsedHour = parseInt(rawHour, 10);
    if (Number.isNaN(parsedHour)) {
      return input;
    }
    const suffix = parsedHour >= 12 ? 'PM' : 'AM';
    const hour12 = parsedHour % 12 || 12;
    return `${pad2(hour12)}:${rawMinute.slice(0, 2)} ${suffix}`;
  }

  return String(input);
}

/** Formats elapsed milliseconds as `HHh MMm SSs`. */
export function formatTimerHms(elapsedMs) {
  const safeSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
}

/** Formats a total minute count as `Xh MMm`. */
export function formatHoursMinutes(totalMinutes) {
  if (!totalMinutes || totalMinutes <= 0) {
    return '0h 00m';
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${pad2(minutes)}m`;
}

/** Formats an ISO timestamp into local `DD MMM YYYY, hh:mm AM/PM`. */
export function formatDateTimeDisplay(input) {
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

/** Web-compatible alias for Date & 12h Time string */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    const dateFormatted = d.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const timeFormatted = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${dateFormatted}, ${timeFormatted}`;
  } catch {
    return String(dateStr);
  }
};

/** Calculate compact duration from minutes (e.g., "8h 30m") */
export const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
};
