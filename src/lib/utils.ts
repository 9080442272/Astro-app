import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Language } from '@/types/astrology';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalize angle into [0, 360)
 */
export function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Format degrees inside a sign as DD°MM'SS"
 */
export function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const minFloat = (deg - d) * 60;
  const m = Math.floor(minFloat);
  const s = Math.floor((minFloat - m) * 60);
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

export function formatDegShort(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}'`;
}

/**
 * Convert a local wall-clock date + time in a given IANA timezone to exact UTC Date.
 * Uses Intl.DateTimeFormat offset resolution (handles DST accurately with zero external libs).
 */
export function zonedDateTimeToUtc(dateStr: string, timeStr: string, timeZone: string): Date {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const [h, mi] = timeStr.split(':').map(Number);
  const safeYear = Number.isFinite(y) ? y : 1996;
  const safeMonth = Number.isFinite(mo) ? mo : 1;
  const safeDay = Number.isFinite(d) ? d : 1;
  const safeHour = Number.isFinite(h) ? h : 12;
  const safeMin = Number.isFinite(mi) ? mi : 0;

  // Treat the wall-clock time as if it were UTC first
  const utcGuess = Date.UTC(safeYear, safeMonth - 1, safeDay, safeHour, safeMin, 0);

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const getOffsetMs = (ts: number) => {
      const parts = formatter.formatToParts(new Date(ts));
      const map: Record<string, number> = {};
      for (const p of parts) {
        if (p.type !== 'literal') map[p.type] = Number(p.value);
      }
      const hourVal = map.hour === 24 ? 0 : map.hour;
      const asUtc = Date.UTC(
        map.year,
        map.month - 1,
        map.day,
        hourVal,
        map.minute,
        map.second
      );
      return asUtc - ts;
    };

    const offset1 = getOffsetMs(utcGuess);
    const refined = utcGuess - offset1;
    const offset2 = getOffsetMs(refined);
    return new Date(utcGuess - offset2);
  } catch {
    // Fallback to IST (+05:30) if invalid timezone string
    return new Date(utcGuess - 5.5 * 60 * 60 * 1000);
  }
}

export function formatTimeInZone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}

export function formatDateShort(date: Date, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateRange(start: Date, end: Date, lang: Language): string {
  return `${formatDateShort(start, lang)} – ${formatDateShort(end, lang)}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function minutesToTime12h(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
