import * as Astronomy from 'astronomy-engine';
import {
  KARANAS,
  NAKSHATRAS,
  RASIS,
  TAMIL_MONTHS,
  TAMIL_YEARS_60,
  TITHIS,
  VARAS,
  YOGAS,
} from '@/data/vedicConstants';
import type {
  GowriSlot,
  HoraSlot,
  MuhurthamDate,
  PanchangamData,
  PanchangamSystem,
  PlanetId,
  TimeWindow,
} from '@/types/astrology';
import { getLahiriAyanamsa, getTropicalLongitude } from './ephemeris';
import { addDays, formatTimeInZone, minutesToTime12h, normalizeDeg } from './utils';

// Rahu Kalam, Yamagandam, Gulikai 8-part segments (1..8 of daylight) by Vara (0=Sun..6=Sat)
const RAHU_SLOT = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SLOT = [5, 4, 3, 2, 1, 7, 6];
const GULIKAI_SLOT = [7, 6, 5, 4, 3, 2, 1];

// Chaldean order for planetary Hora
const HORA_ORDER: PlanetId[] = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
const BENEFIC_HORA: PlanetId[] = ['Jupiter', 'Venus', 'Mercury', 'Moon'];

// Gowri Nalla Neram 8 traditional daytime periods
const GOWRI_LABELS: Array<{ en: string; ta: string; quality: GowriSlot['quality'] }> = [
  { en: 'Uthi', ta: 'உத்தி', quality: 'auspicious' },
  { en: 'Amirtham', ta: 'அமிர்தம்', quality: 'auspicious' },
  { en: 'Rogam', ta: 'ரோகம்', quality: 'avoid' },
  { en: 'Laabam', ta: 'லாபம்', quality: 'auspicious' },
  { en: 'Dhanam', ta: 'தனம்', quality: 'auspicious' },
  { en: 'Sugam', ta: 'சுகம்', quality: 'auspicious' },
  { en: 'Soram', ta: 'சோரம்', quality: 'avoid' },
  { en: 'Visham', ta: 'விஷம்', quality: 'avoid' },
];

// Starting Gowri slot index per weekday (0=Sun..6=Sat)
const GOWRI_DAY_START = [0, 1, 2, 3, 4, 5, 6];

// Traditional Wakya Panchangam offset approximation relative to Thirukanitha (Lahiri)
function getEffectiveAyanamsa(date: Date, system: PanchangamSystem): number {
  const lahiri = getLahiriAyanamsa(date);
  return system === 'wakya' ? lahiri - 1.45 : lahiri;
}

/**
 * Find exact transition UTC time (up to +32h) when a monotonically increasing
 * angular metric (Tithi elongation or Moon sidereal lon) leaves the current bucket.
 */
function findTransitionEndTime(
  startDate: Date,
  spanDeg: number,
  currentIndex: number,
  tz: string,
  evalAngle: (d: Date) => number
): string {
  const stepMs = 30 * 60 * 1000; // 30-min coarse step
  let prev = startDate;
  let next = new Date(startDate.getTime() + stepMs);
  let found = false;

  for (let i = 0; i < 64; i++) {
    const idx = Math.floor(evalAngle(next) / spanDeg);
    if (idx !== currentIndex) {
      found = true;
      break;
    }
    prev = next;
    next = new Date(next.getTime() + stepMs);
  }

  if (!found) return '—';

  // Binary search down to ~1-minute precision
  let lo = prev.getTime();
  let hi = next.getTime();
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2;
    const idx = Math.floor(evalAngle(new Date(mid)) / spanDeg);
    if (idx === currentIndex) lo = mid;
    else hi = mid;
  }

  const endDate = new Date(hi);
  const timeStr = formatTimeInZone(endDate, tz);
  const startDay = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(startDate);
  const endDay = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(endDate);
  return startDay === endDay ? timeStr : `${timeStr} (+1d)`;
}

/**
 * Resolve sunrise & sunset UTC Dates for a local calendar day and geographic location.
 */
function getSunRiseSet(date: Date, lat: number, lon: number, tz: string): {
  sunriseDate: Date;
  sunsetDate: Date;
  sunriseMin: number;
  sunsetMin: number;
} {
  const observer = new Astronomy.Observer(lat, lon, 0);
  // Start slightly before UTC midnight of the date
  const baseUtc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0));

  let sr: Date | null = null;
  let ss: Date | null = null;

  try {
    const riseRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, baseUtc, 1.5);
    const setRes = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, riseRes?.date ?? baseUtc, 1.5);
    sr = riseRes?.date ?? null;
    ss = setRes?.date ?? null;
  } catch {
    sr = null;
    ss = null;
  }

  const getLocalMinutes = (d: Date): number => {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      }).formatToParts(d);
      const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 6) % 24;
      const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
      return h * 60 + m;
    } catch {
      return d.getUTCHours() * 60 + d.getUTCMinutes();
    }
  };

  if (sr && ss && ss.getTime() > sr.getTime()) {
    return {
      sunriseDate: sr,
      sunsetDate: ss,
      sunriseMin: getLocalMinutes(sr),
      sunsetMin: getLocalMinutes(ss),
    };
  }

  // Fallback (~6:00 AM - 6:00 PM)
  const fallbackRise = new Date(baseUtc.getTime() + 0.5 * 3600000);
  const fallbackSet = new Date(baseUtc.getTime() + 12.5 * 3600000);
  return {
    sunriseDate: fallbackRise,
    sunsetDate: fallbackSet,
    sunriseMin: 360,
    sunsetMin: 1080,
  };
}

function getLocalWeekday(date: Date, tz: string): number {
  try {
    const wd = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(date);
    const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return map[wd] ?? date.getDay();
  } catch {
    return date.getDay();
  }
}

function computeSegmentWindow(startMin: number, durationMin: number, slot: number): TimeWindow {
  const seg = durationMin / 8;
  const s = startMin + (slot - 1) * seg;
  return {
    start: minutesToTime12h(s),
    end: minutesToTime12h(s + seg),
  };
}

/**
 * Full Tamil Panchangam computation for a given date & location.
 */
export function calculatePanchangam(
  targetDate: Date,
  location = { city: 'Chennai', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  system: PanchangamSystem = 'thirukanitha'
): PanchangamData {
  // Sample at roughly midday in target location for stable daily values
  const sampleDate = new Date(
    Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 6, 30, 0)
  );
  const ayanamsa = getEffectiveAyanamsa(sampleDate, system);
  const sunSid = normalizeDeg(getTropicalLongitude('Sun', sampleDate) - ayanamsa);
  const moonSid = normalizeDeg(getTropicalLongitude('Moon', sampleDate) - ayanamsa);

  // Vara
  const varaIdx = getLocalWeekday(sampleDate, location.tz);
  const varaMeta = VARAS[varaIdx];

  // Tithi (12° elongation) + exact end-time
  const evalElongation = (d: Date) => {
    const a = getEffectiveAyanamsa(d, system);
    const s = normalizeDeg(getTropicalLongitude('Sun', d) - a);
    const m = normalizeDeg(getTropicalLongitude('Moon', d) - a);
    return normalizeDeg(m - s);
  };
  const diff = normalizeDeg(moonSid - sunSid);
  const tithiIdx = Math.floor(diff / 12) % 30;
  const tithiProgressPct = Math.round(((diff % 12) / 12) * 100);
  const tithiEndTime = findTransitionEndTime(sampleDate, 12, tithiIdx, location.tz, evalElongation);
  const paksha: 'shukla' | 'krishna' = tithiIdx < 15 ? 'shukla' : 'krishna';
  const tithiMeta = TITHIS[tithiIdx];

  // Nakshatra (13°20') + exact end-time
  const evalMoonSid = (d: Date) =>
    normalizeDeg(getTropicalLongitude('Moon', d) - getEffectiveAyanamsa(d, system));
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonSid / nakSpan) % 27;
  const nakProgressPct = Math.round(((moonSid % nakSpan) / nakSpan) * 100);
  const nakEndTime = findTransitionEndTime(sampleDate, nakSpan, nakIdx, location.tz, evalMoonSid);
  const nakMeta = NAKSHATRAS[nakIdx];

  // Yoga (Sun + Moon sidereal / 13°20')
  const yogaSum = normalizeDeg(sunSid + moonSid);
  const yogaIdx = Math.floor(yogaSum / nakSpan) % 27;
  const yogaMeta = YOGAS[yogaIdx];

  // Karana (half tithi = 6°)
  const halfTithiIdx = Math.floor(diff / 6) % 60;
  let karanaIdx: number;
  if (halfTithiIdx === 0) karanaIdx = 10; // Kimstughna
  else if (halfTithiIdx === 57) karanaIdx = 7; // Shakuni
  else if (halfTithiIdx === 58) karanaIdx = 8; // Chatushpada
  else if (halfTithiIdx === 59) karanaIdx = 9; // Naga
  else karanaIdx = (halfTithiIdx - 1) % 7;
  const karanaMeta = KARANAS[karanaIdx];

  // Tamil Solar Month & Approximate Day (Sun's sidereal sign & degree!)
  const tamilMonthIdx = Math.floor(sunSid / 30) % 12;
  const tamilMonthDay = Math.floor(sunSid % 30) + 1;
  const tamilMonthMeta = TAMIL_MONTHS[tamilMonthIdx];

  // 60-year Tamil cycle (1987-1988 was Prabhava index 0)
  const gregorianYear = targetDate.getFullYear();
  const isBeforeTamilNewYear =
    targetDate.getMonth() < 3 || (targetDate.getMonth() === 3 && targetDate.getDate() < 14);
  const tamilYearAnchor = isBeforeTamilNewYear ? gregorianYear - 1 : gregorianYear;
  const yearIdx = (((tamilYearAnchor - 1987) % 60) + 60) % 60;
  const tamilYearMeta = TAMIL_YEARS_60[yearIdx];

  // Sunrise & Sunset
  const { sunriseDate, sunsetDate, sunriseMin, sunsetMin } = getSunRiseSet(
    sampleDate,
    location.lat,
    location.lon,
    location.tz
  );
  const dayLenMin = Math.max(480, sunsetMin - sunriseMin);
  const middayMin = sunriseMin + dayLenMin / 2;

  const rahuKalam = computeSegmentWindow(sunriseMin, dayLenMin, RAHU_SLOT[varaIdx]);
  const yamagandam = computeSegmentWindow(sunriseMin, dayLenMin, YAMA_SLOT[varaIdx]);
  const gulikai = computeSegmentWindow(sunriseMin, dayLenMin, GULIKAI_SLOT[varaIdx]);
  const abhijitMuhurtham: TimeWindow = {
    start: minutesToTime12h(middayMin - 24),
    end: minutesToTime12h(middayMin + 24),
  };
  const brahmaMuhurtham: TimeWindow = {
    start: minutesToTime12h(sunriseMin - 96),
    end: minutesToTime12h(sunriseMin - 48),
  };

  // Traditional Nalla Neram (morning & evening auspicious windows avoiding Rahu/Yama)
  const nallaNeram: TimeWindow[] = [
    { start: minutesToTime12h(sunriseMin + 90), end: minutesToTime12h(sunriseMin + 150) },
    { start: minutesToTime12h(sunsetMin - 105), end: minutesToTime12h(sunsetMin - 45) },
  ];

  // Gowri Nalla Neram (8 daytime segments rotating by weekday)
  const gowriStartIdx = GOWRI_DAY_START[varaIdx];
  const gowriSeg = dayLenMin / 8;
  const gowriNallaNeram: GowriSlot[] = Array.from({ length: 8 }, (_, idx) => {
    const meta = GOWRI_LABELS[(gowriStartIdx + idx) % 8];
    const s = sunriseMin + idx * gowriSeg;
    return {
      slot: idx + 1,
      start: minutesToTime12h(s),
      end: minutesToTime12h(s + gowriSeg),
      name: { en: meta.en, ta: meta.ta },
      quality: meta.quality,
    };
  });

  // 24 Planetary Hora slots (12 day horas + 12 night horas)
  const dayHoraLen = dayLenMin / 12;
  const nightHoraLen = (1440 - dayLenMin) / 12;
  const startPlanetIdx = HORA_ORDER.indexOf(varaMeta.ruler);
  const horas: HoraSlot[] = Array.from({ length: 24 }, (_, idx) => {
    const planet = HORA_ORDER[(startPlanetIdx + idx) % 7];
    const isDay = idx < 12;
    const s = isDay ? sunriseMin + idx * dayHoraLen : sunsetMin + (idx - 12) * nightHoraLen;
    const e = isDay ? s + dayHoraLen : s + nightHoraLen;
    const quality: HoraSlot['quality'] = BENEFIC_HORA.includes(planet)
      ? 'auspicious'
      : planet === 'Saturn' || planet === 'Mars'
      ? 'caution'
      : 'neutral';
    return {
      hourNumber: idx + 1,
      planet,
      start: minutesToTime12h(s),
      end: minutesToTime12h(e),
      isDay,
      quality,
    };
  });

  // Auspicious day evaluation
  const avoidTithis = [3, 7, 8, 13, 18, 22, 23, 28, 29]; // Chaturthi, Ashtami, Navami, Chaturdashi, Amavasai
  const isAuspiciousDay = yogaMeta.auspicious && !avoidTithis.includes(tithiIdx) && varaIdx !== 2;

  return {
    date: targetDate,
    system,
    location,
    vara: { index: varaIdx, ...varaMeta },
    tithi: {
      index: tithiIdx,
      number: (tithiIdx % 15) + 1,
      paksha,
      en: tithiMeta.en,
      ta: tithiMeta.ta,
      progressPct: tithiProgressPct,
      endTime: tithiEndTime,
    },
    nakshatra: {
      index: nakIdx,
      en: nakMeta.en,
      ta: nakMeta.ta,
      lord: nakMeta.lord,
      progressPct: nakProgressPct,
      endTime: nakEndTime,
    },
    yoga: { index: yogaIdx, ...yogaMeta },
    karana: { index: karanaIdx, ...karanaMeta },
    tamilMonth: {
      index: tamilMonthIdx,
      en: tamilMonthMeta.en,
      ta: tamilMonthMeta.ta,
      day: tamilMonthDay,
    },
    tamilYear: tamilYearMeta,
    sunrise: formatTimeInZone(sunriseDate, location.tz),
    sunset: formatTimeInZone(sunsetDate, location.tz),
    rahuKalam,
    yamagandam,
    gulikai,
    abhijitMuhurtham,
    brahmaMuhurtham,
    nallaNeram,
    gowriNallaNeram,
    horas,
    isAuspiciousDay,
    dayQualityNote: isAuspiciousDay
      ? {
          en: `Favorable combination of ${nakMeta.en} star, ${tithiMeta.en} tithi, and ${yogaMeta.en} yoga supports auspicious beginnings.`,
          ta: `${nakMeta.ta} நட்சத்திரம், ${tithiMeta.ta} திதி மற்றும் ${yogaMeta.ta} யோகம் இணைந்த இந்த நாள் சுப காரியங்களுக்கு உகந்தது.`,
        }
      : {
          en: `Better suited for routine work, prayers, and reflection. Schedule major launches during Abhijit Muhurtham (${abhijitMuhurtham.start} – ${abhijitMuhurtham.end}).`,
          ta: `வழக்கமான பணிகள், வழிபாடு மற்றும் திட்டமிடலுக்கு உகந்த நாள். முக்கிய செயல்களுக்கு அபிஜித் முகூர்த்தத்தைத் (${abhijitMuhurtham.start} – ${abhijitMuhurtham.end}) தேர்வு செய்க.`,
        },
  };
}

/**
 * Scan upcoming 45 days for auspicious Muhurtham dates by purpose.
 */
export function findMuhurthamDates(
  startDate: Date,
  purpose: 'marriage' | 'housewarming' | 'business' | 'vehicle' | 'naming',
  location = { city: 'Chennai', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  daysAhead = 45
): MuhurthamDate[] {
  const marriageStars = [3, 4, 11, 12, 14, 16, 18, 20, 21, 22, 25, 26]; // Rohini, Mriga, U.Phalguni, Hasta, Swati, Anuradha, Mula, U.Ashadha, Shravana, Dhanishta, U.Bhadra, Revati
  const goodAllStars = [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 25, 26];
  const preferredStars = purpose === 'marriage' ? marriageStars : goodAllStars;
  const goodVaras = purpose === 'marriage' ? [1, 3, 4, 5] : [0, 1, 3, 4, 5];

  const results: MuhurthamDate[] = [];

  for (let i = 1; i <= daysAhead; i++) {
    const d = addDays(startDate, i);
    const p = calculatePanchangam(d, location);
    if (!goodVaras.includes(p.vara.index)) continue;
    if (!preferredStars.includes(p.nakshatra.index)) continue;
    if (!p.yoga.auspicious) continue;
    if ([3, 7, 8, 13, 18, 22, 23, 28, 29].includes(p.tithi.index)) continue;

    let score = 72;
    if (p.tithi.paksha === 'shukla') score += 10;
    if ([1, 4, 5].includes(p.vara.index)) score += 8;
    if ([3, 12, 16, 21, 25, 26].includes(p.nakshatra.index)) score += 6;
    score = Math.min(96, score);

    const purposes: string[] = [];
    if (marriageStars.includes(p.nakshatra.index) && [1, 3, 4, 5].includes(p.vara.index)) purposes.push('Marriage');
    if (p.tithi.paksha === 'shukla') purposes.push('Griha Pravesham');
    purposes.push('Business', 'Vehicle', 'Naming');

    results.push({
      date: d,
      tamilDateLabel: `${p.tamilMonth.en} ${p.tamilMonth.day} · ${RASIS[p.tamilMonth.index].en}`,
      vara: { en: p.vara.en, ta: p.vara.ta },
      tithi: { en: `${p.tithi.paksha === 'shukla' ? 'Shukla' : 'Krishna'} ${p.tithi.en}`, ta: p.tithi.ta },
      nakshatra: { en: p.nakshatra.en, ta: p.nakshatra.ta },
      score,
      bestWindow: p.nallaNeram[0],
      purposes,
    });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 8);
}
