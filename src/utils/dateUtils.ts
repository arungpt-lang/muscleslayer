/**
 * Timezone-safe local-date utilities.
 * Always compares calendar days at 00:00:00.000 local time so expiry countdowns
 * never drift due to UTC conversion.
 */

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

export function getTodayISO(): string {
  return toLocalDateKey(getTodayLocal());
}

export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return getTodayLocal();
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return getTodayLocal();
  }
  const [y, m, d] = parts;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addDaysLocal(dateStr: string, days: number): string {
  const base = parseLocalDate(dateStr);
  const target = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days, 0, 0, 0, 0);
  return toLocalDateKey(target);
}

/**
 * Returns whole calendar days from `fromDateStr` to `toDateStr` (to - from) at 00:00 local time.
 * Uses Math.round to guard cleanly against DST 23/25-hour transitions.
 */
export function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

export function daysRemainingFromToday(expiryDateStr: string): number {
  return diffCalendarDays(getTodayISO(), expiryDateStr);
}

export function calculateAge(dobStr: string): number {
  if (!dobStr) return 0;
  const today = getTodayLocal();
  const dob = parseLocalDate(dobStr);
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function isBirthdayToday(dobStr: string): boolean {
  if (!dobStr) return false;
  const today = getTodayLocal();
  const dob = parseLocalDate(dobStr);
  return today.getMonth() === dob.getMonth() && today.getDate() === dob.getDate();
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = parseLocalDate(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[d.getMonth()];
  return `${day} ${mon} ${d.getFullYear()}`;
}

export function formatSlashDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = parseLocalDate(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const mon = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${mon}/${d.getFullYear()}`;
}

export function formatShortDayMonth(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatCurrencyINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

export function formatPhoneIN(raw: string): string {
  const d = sanitizePhone(raw);
  if (d.length !== 10) return raw;
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

export function buildTelUrl(phone: string): string {
  const d = sanitizePhone(phone);
  return `tel:+91${d}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const d = sanitizePhone(phone);
  return `https://wa.me/91${d}?text=${encodeURIComponent(message)}`;
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function getCountdownLabel(daysRemaining: number): string {
  if (daysRemaining === 0) return 'EXPIRES TODAY (0 DAYS)';
  if (daysRemaining === 1) return '1 DAY REMAINING';
  if (daysRemaining > 1) return `${daysRemaining} DAYS REMAINING`;
  const ago = Math.abs(daysRemaining);
  if (ago === 1) return 'EXPIRED 1 DAY AGO';
  return `EXPIRED ${ago} DAYS AGO`;
}

export function interpolateTemplate(
  template: string,
  vars: {
    name: string;
    id: string;
    scheme: string;
    expiryDate: string;
    gymName: string;
    daysRemaining: number;
  }
): string {
  return template
    .replaceAll('{name}', vars.name)
    .replaceAll('{id}', vars.id)
    .replaceAll('{scheme}', vars.scheme)
    .replaceAll('{expiryDate}', vars.expiryDate)
    .replaceAll('{gymName}', vars.gymName)
    .replaceAll('{daysRemaining}', String(Math.max(0, vars.daysRemaining)));
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatRelativeTime(isoString?: string): string {
  if (!isoString) return '';
  const dt = new Date(isoString);
  const now = new Date();
  const diffMin = Math.floor((now.getTime() - dt.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  return `${diffDay}d ago`;
}
