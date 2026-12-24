import * as Astronomy from 'astronomy-engine';
import {
  NAKSHATRAS,
  PLANETS,
  PLANET_ORDER,
  RASIS,
  VIMSHOTTARI_ORDER,
} from '@/data/vedicConstants';
import type {
  BirthChart,
  BirthDetails,
  ChevvaiDoshamResult,
  DashaPeriod,
  Dignity,
  HouseInfo,
  PlanetId,
  PlanetPosition,
  TransitSnapshot,
} from '@/types/astrology';
import { normalizeDeg, zonedDateTimeToUtc } from './utils';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const NAKSHATRA_SPAN = 360 / 27; // 13°20'
const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20'
const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

/**
 * Julian Day from JS Date (UTC)
 */
export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees.
 * Anchored to Spica = 180° sidereal (J2000.0 value = 23°51'25.532").
 */
export function getLahiriAyanamsa(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  // High-precision precession polynomial aligned with Indian Ephemeris / Swiss Ephemeris Lahiri
  return 23.857092 + 1.39697128 * T + 0.0003086 * T * T;
}

/**
 * Mean obliquity of the ecliptic (degrees)
 */
function getObliquityDeg(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  return 23.4392911 - 0.013004167 * T - 0.000000164 * T * T;
}

/**
 * Mean Lunar Node (Rahu) tropical longitude in degrees
 */
function getMeanRahuTropical(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  const omega =
    125.04455501 -
    1934.1361849 * T +
    0.0020762 * T * T +
    (T * T * T) / 467410 -
    (T * T * T * T) / 60616000;
  return normalizeDeg(omega);
}

/**
 * Tropical geocentric ecliptic longitude of date for a Navagraha.
 */
export function getTropicalLongitude(planet: PlanetId, date: Date): number {
  const time = Astronomy.MakeTime(date);
  switch (planet) {
    case 'Sun':
      return normalizeDeg(Astronomy.SunPosition(time).elon);
    case 'Moon':
      return normalizeDeg(Astronomy.EclipticGeoMoon(time).lon);
    case 'Rahu':
      return getMeanRahuTropical(date);
    case 'Ketu':
      return normalizeDeg(getMeanRahuTropical(date) + 180);
    default: {
      const bodyMap: Record<'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn', Astronomy.Body> = {
        Mars: Astronomy.Body.Mars,
        Mercury: Astronomy.Body.Mercury,
        Jupiter: Astronomy.Body.Jupiter,
        Venus: Astronomy.Body.Venus,
        Saturn: Astronomy.Body.Saturn,
      };
      const vec = Astronomy.GeoVector(bodyMap[planet], time, true);
      const ecl = Astronomy.Ecliptic(vec);
      return normalizeDeg(ecl.elon);
    }
  }
}

/**
 * Shortest signed angular difference a - b in [-180, 180]
 */
function signedAngleDiff(a: number, b: number): number {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/**
 * Sidereal Ascendant (Lagna) longitude in degrees [0, 360)
 */
export function getSiderealAscendant(date: Date, latDeg: number, lonDeg: number): number {
  const time = Astronomy.MakeTime(date);
  const gastHours = Astronomy.SiderealTime(time);
  const lstDeg = normalizeDeg(gastHours * 15 + lonDeg);
  const theta = lstDeg * DEG2RAD;
  const eps = getObliquityDeg(date) * DEG2RAD;
  const phi = Math.max(-65, Math.min(65, latDeg)) * DEG2RAD;

  const y = Math.cos(theta);
  const x = -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(theta));
  const tropAsc = normalizeDeg(Math.atan2(y, x) * RAD2DEG);
  const ayanamsa = getLahiriAyanamsa(date);
  return normalizeDeg(tropAsc - ayanamsa);
}

/**
 * Exact Parashari Navamsa (D9) sign index (0..11) from sidereal longitude
 */
export function getNavamsaSignIndex(siderealLon: number): number {
  const totalNavamsas = Math.floor(normalizeDeg(siderealLon) / (30 / 9));
  // Classic rule: each Navamsa of 3°20' advances sequentially from Aries!
  return totalNavamsas % 12;
}

/**
 * Nakshatra index (0..26) and Pada (1..4) from sidereal longitude
 */
export function getNakshatraInfo(siderealLon: number): { index: number; pada: number; fractionElapsed: number } {
  const norm = normalizeDeg(siderealLon);
  const index = Math.floor(norm / NAKSHATRA_SPAN) % 27;
  const within = norm - index * NAKSHATRA_SPAN;
  const pada = Math.min(4, Math.floor(within / PADA_SPAN) + 1);
  return { index, pada, fractionElapsed: within / NAKSHATRA_SPAN };
}

/**
 * Determine planetary dignity in a sign
 */
export function getDignity(planet: PlanetId, rasiIndex: number): Dignity {
  const meta = PLANETS[planet];
  if (rasiIndex === meta.exaltedRasi) return 'exalted';
  if (rasiIndex === meta.debilitatedRasi) return 'debilitated';
  if (rasiIndex === meta.moolatrikonaRasi) return 'moolatrikona';
  if (meta.ownRasis.includes(rasiIndex)) return 'own';

  const signLord = RASIS[rasiIndex].lord;
  if (meta.friends.includes(signLord)) return 'friendly';
  if (meta.enemies.includes(signLord)) return 'enemy';
  return 'neutral';
}

/**
 * Shadbala-inspired composite strength score (0..100)
 */
function calculateStrengthScore(
  planet: PlanetId,
  dignity: Dignity,
  house: number,
  isCombust: boolean,
  isRetrograde: boolean,
  isVargottama: boolean,
  degreeInSign: number
): number {
  const baseByDignity: Record<Dignity, number> = {
    exalted: 90,
    moolatrikona: 82,
    own: 76,
    friendly: 64,
    neutral: 52,
    enemy: 40,
    debilitated: 28,
  };

  let score = baseByDignity[dignity];

  // Kendra/Trikona positional boost
  if ([1, 4, 7, 10].includes(house)) score += 6;
  else if ([5, 9].includes(house)) score += 5;
  else if ([11].includes(house)) score += 3;
  else if ([6, 8, 12].includes(house)) score -= 5;

  // Digbala (directional strength)
  if ((planet === 'Sun' || planet === 'Mars') && house === 10) score += 6;
  if ((planet === 'Jupiter' || planet === 'Mercury') && house === 1) score += 6;
  if ((planet === 'Moon' || planet === 'Venus') && house === 4) score += 6;
  if (planet === 'Saturn' && house === 7) score += 6;

  // Vargottama bonus
  if (isVargottama) score += 5;

  // Retrograde Cheshta Bala bonus for outer/non-node planets
  if (isRetrograde && planet !== 'Rahu' && planet !== 'Ketu') score += 4;

  // Sandhi (sign edge) slight reduction
  if (degreeInSign < 1 || degreeInSign > 29) score -= 4;

  // Combustion penalty
  if (isCombust) score -= 12;

  return Math.max(18, Math.min(98, Math.round(score)));
}

/**
 * Compute all 9 sidereal planet positions at a given UTC Date
 */
export function computePlanets(
  utcDate: Date,
  lagnaIndex: number,
  natalMoonIndex?: number
): PlanetPosition[] {
  const ayanamsa = getLahiriAyanamsa(utcDate);
  const prevDate = new Date(utcDate.getTime() - 12 * 60 * 60 * 1000);
  const nextDate = new Date(utcDate.getTime() + 12 * 60 * 60 * 1000);

  const sunTrop = getTropicalLongitude('Sun', utcDate);
  const sunSid = normalizeDeg(sunTrop - ayanamsa);
  const moonSid = normalizeDeg(getTropicalLongitude('Moon', utcDate) - ayanamsa);
  const refMoonRasi = natalMoonIndex ?? Math.floor(moonSid / 30);

  return PLANET_ORDER.map((id) => {
    const trop = getTropicalLongitude(id, utcDate);
    const sid = normalizeDeg(trop - ayanamsa);
    const prevTrop = getTropicalLongitude(id, prevDate);
    const nextTrop = getTropicalLongitude(id, nextDate);
    const speedDegPerDay = signedAngleDiff(nextTrop, prevTrop); // over 24h

    const rasiIndex = Math.floor(sid / 30) % 12;
    const degreeInSign = sid - rasiIndex * 30;
    const navamsaIndex = getNavamsaSignIndex(sid);
    const nak = getNakshatraInfo(sid);
    const house = ((rasiIndex - lagnaIndex + 12) % 12) + 1;
    const moonHouse = ((rasiIndex - refMoonRasi + 12) % 12) + 1;

    const isRetrograde = id === 'Rahu' || id === 'Ketu' ? true : speedDegPerDay < 0;
    const orb = PLANETS[id].combustOrb;
    const isCombust =
      orb > 0 && id !== 'Sun' ? Math.abs(signedAngleDiff(sid, sunSid)) <= orb : false;
    const isVargottama = rasiIndex === navamsaIndex;
    const dignity = getDignity(id, rasiIndex);
    const strengthScore = calculateStrengthScore(
      id,
      dignity,
      house,
      isCombust,
      isRetrograde,
      isVargottama,
      degreeInSign
    );

    return {
      id,
      longitude: sid,
      tropicalLongitude: trop,
      degreeInSign,
      rasiIndex,
      navamsaIndex,
      nakshatraIndex: nak.index,
      pada: nak.pada,
      house,
      moonHouse,
      isRetrograde,
      isCombust,
      isVargottama,
      speedDegPerDay,
      dignity,
      strengthScore,
    };
  });
}

/**
 * Build Vimshottari Dasha sub-periods (recursive helper)
 */
function buildSubPeriods(
  parentLord: PlanetId,
  parentStart: Date,
  parentYears: number,
  level: 'antar' | 'pratyantar',
  now: Date
): DashaPeriod[] {
  const startIdx = VIMSHOTTARI_ORDER.indexOf(parentLord);
  const periods: DashaPeriod[] = [];
  let cursor = parentStart.getTime();

  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const years = (parentYears * PLANETS[lord].vimshottariYears) / 120;
    const endMs = cursor + years * MS_PER_YEAR;
    const start = new Date(cursor);
    const end = new Date(endMs);
    const isCurrent = now.getTime() >= cursor && now.getTime() < endMs;

    const period: DashaPeriod = {
      lord,
      level,
      start,
      end,
      durationYears: years,
      isCurrent,
    };

    if (level === 'antar' && isCurrent) {
      period.subPeriods = buildSubPeriods(lord, start, years, 'pratyantar', now);
    }

    periods.push(period);
    cursor = endMs;
  }

  return periods;
}

/**
 * Calculate complete 120-year Vimshottari Dasha timeline anchored to birth Moon longitude.
 */
export function calculateVimshottariDasha(
  moonSiderealLon: number,
  birthUtc: Date,
  referenceNow: Date = new Date()
): {
  dashas: DashaPeriod[];
  currentMahadasha: DashaPeriod;
  currentAntardasha: DashaPeriod;
  currentPratyantardasha: DashaPeriod;
} {
  const nak = getNakshatraInfo(moonSiderealLon);
  const birthLord = NAKSHATRAS[nak.index].lord;
  const startIdx = VIMSHOTTARI_ORDER.indexOf(birthLord);
  const fullYears = PLANETS[birthLord].vimshottariYears;
  const remainingFraction = 1 - nak.fractionElapsed;
  const balanceYears = fullYears * remainingFraction;

  // Theoretical start of the birth Mahadasha before birth
  const firstTheoreticalStartMs = birthUtc.getTime() - nak.fractionElapsed * fullYears * MS_PER_YEAR;

  const dashas: DashaPeriod[] = [];
  let cursor = birthUtc.getTime();

  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const years = i === 0 ? balanceYears : PLANETS[lord].vimshottariYears;
    const endMs = cursor + years * MS_PER_YEAR;
    const start = new Date(cursor);
    const end = new Date(endMs);
    const isCurrent = referenceNow.getTime() >= cursor && referenceNow.getTime() < endMs;

    const subBaseStart = i === 0 ? new Date(firstTheoreticalStartMs) : start;
    const subBaseYears = i === 0 ? fullYears : years;
    // Build Antardashas for all Mahadashas; clip display to birth date for the first Mahadasha
    const rawAntars = buildSubPeriods(lord, subBaseStart, subBaseYears, 'antar', referenceNow);
    const antars =
      i === 0
        ? rawAntars
            .filter((p) => p.end.getTime() > birthUtc.getTime())
            .map((p) => {
              const clippedStart = p.start.getTime() < birthUtc.getTime() ? birthUtc : p.start;
              const clippedCurrent =
                referenceNow.getTime() >= clippedStart.getTime() &&
                referenceNow.getTime() < p.end.getTime();
              return {
                ...p,
                start: clippedStart,
                isCurrent: clippedCurrent,
                subPeriods: clippedCurrent
                  ? buildSubPeriods(p.lord, p.start, p.durationYears, 'pratyantar', referenceNow)
                  : undefined,
              };
            })
        : rawAntars;

    dashas.push({
      lord,
      level: 'maha',
      start,
      end,
      durationYears: years,
      isCurrent,
      subPeriods: antars,
    });

    cursor = endMs;
  }

  const currentMahadasha = dashas.find((d) => d.isCurrent) ?? dashas[0];
  const currentAntardasha =
    currentMahadasha.subPeriods?.find((a) => a.isCurrent) ??
    currentMahadasha.subPeriods?.[0] ??
    currentMahadasha;
  const currentPratyantardasha =
    currentAntardasha.subPeriods?.find((p) => p.isCurrent) ??
    currentAntardasha.subPeriods?.[0] ??
    currentAntardasha;

  return { dashas, currentMahadasha, currentAntardasha, currentPratyantardasha };
}

/**
 * Evaluate Chevvai / Manglik Dosham with classic cancellation rules.
 */
export function evaluateChevvaiDosham(planets: PlanetPosition[]): ChevvaiDoshamResult {
  const mars = planets.find((p) => p.id === 'Mars')!;
  const moon = planets.find((p) => p.id === 'Moon')!;
  const venus = planets.find((p) => p.id === 'Venus')!;
  const jupiter = planets.find((p) => p.id === 'Jupiter')!;

  const marsFromLagna = mars.house;
  const marsFromMoon = ((mars.rasiIndex - moon.rasiIndex + 12) % 12) + 1;
  const marsFromVenus = ((mars.rasiIndex - venus.rasiIndex + 12) % 12) + 1;

  const doshaHouses = [1, 2, 4, 7, 8, 12];
  const hasDoshamFromLagna = doshaHouses.includes(marsFromLagna);
  const hasDoshamFromMoon = doshaHouses.includes(marsFromMoon);
  const hasDoshamFromVenus = doshaHouses.includes(marsFromVenus);

  const rawPresent = hasDoshamFromLagna || hasDoshamFromMoon || hasDoshamFromVenus;
  const cancellationReasons: Array<{ en: string; ta: string }> = [];

  if (rawPresent) {
    if (mars.dignity === 'own' || mars.dignity === 'exalted') {
      cancellationReasons.push({
        en: 'Mars is in its own or exalted sign (Aries, Scorpio, or Capricorn), neutralizing harsh effects.',
        ta: 'செவ்வாய் ஆட்சி அல்லது உச்ச வீட்டில் (மேஷம், விருச்சிகம், மகரம்) உள்ளதால் தோஷம் நிவர்த்தியாகிறது.',
      });
    }
    if (mars.rasiIndex === jupiter.rasiIndex) {
      cancellationReasons.push({
        en: 'Jupiter conjoins Mars (Guru Mangala Yoga), softening and neutralizing dosham.',
        ta: 'குருவும் செவ்வாயும் இணைந்துள்ளதால் (குரு மங்கள யோகம்) தோஷம் தணிகிறது.',
      });
    }
    const jupAspectHouses = [
      jupiter.rasiIndex,
      (jupiter.rasiIndex + 4) % 12,
      (jupiter.rasiIndex + 6) % 12,
      (jupiter.rasiIndex + 8) % 12,
    ];
    if (jupAspectHouses.includes(mars.rasiIndex) && mars.rasiIndex !== jupiter.rasiIndex) {
      cancellationReasons.push({
        en: 'Benefic aspect of Jupiter falls on Mars, granting protection and harmony.',
        ta: 'குரு பகவானின் சுப பார்வை செவ்வாய் மீது படுவதால் தோஷ வலிமை குறைகிறது.',
      });
    }
    if (marsFromLagna === 2 && (mars.rasiIndex === 2 || mars.rasiIndex === 5)) {
      cancellationReasons.push({
        en: 'Mars in 2nd house in Gemini or Virgo is classically exempt from dosham.',
        ta: 'மிதுனம் அல்லது கன்னியில் 2-ஆம் வீட்டில் செவ்வாய் இருப்பதால் தோஷ விலக்கு உண்டு.',
      });
    }
    if (marsFromLagna === 12 && (mars.rasiIndex === 1 || mars.rasiIndex === 6)) {
      cancellationReasons.push({
        en: 'Mars in 12th house in Taurus or Libra receives classical cancellation.',
        ta: 'ரிஷபம் அல்லது துலாம் ராசியில் 12-ஆம் வீட்டில் செவ்வாய் இருப்பதால் தோஷ நிவர்த்தி.',
      });
    }
  }

  const isCancelled = rawPresent && cancellationReasons.length > 0;
  const effectiveHits = [hasDoshamFromLagna, hasDoshamFromMoon, hasDoshamFromVenus].filter(Boolean).length;

  let severity: ChevvaiDoshamResult['severity'] = 'none';
  if (rawPresent && !isCancelled) {
    if (hasDoshamFromLagna && [7, 8].includes(marsFromLagna)) severity = 'strong';
    else if (effectiveHits >= 2) severity = 'moderate';
    else severity = 'mild';
  } else if (rawPresent && isCancelled) {
    severity = 'mild';
  }

  return {
    hasDoshamFromLagna,
    hasDoshamFromMoon,
    hasDoshamFromVenus,
    isPresent: rawPresent && !isCancelled,
    isCancelled,
    severity,
    marsHouseFromLagna: marsFromLagna,
    marsHouseFromMoon: marsFromMoon,
    marsHouseFromVenus: marsFromVenus,
    cancellationReasons,
  };
}

/**
 * Full Vedic Birth Chart calculation from BirthDetails
 */
export function calculateBirthChart(details: BirthDetails, referenceNow: Date = new Date()): BirthChart {
  const utcDate = zonedDateTimeToUtc(details.date, details.time, details.timezone);
  const ayanamsa = getLahiriAyanamsa(utcDate);
  const ascendantLongitude = getSiderealAscendant(utcDate, details.latitude, details.longitude);
  const lagnaIndex = Math.floor(ascendantLongitude / 30) % 12;
  const lagnaDegree = ascendantLongitude - lagnaIndex * 30;
  const lagnaNak = getNakshatraInfo(ascendantLongitude);
  const lagnaNavamsaIndex = getNavamsaSignIndex(ascendantLongitude);

  const planets = computePlanets(utcDate, lagnaIndex);
  const moon = planets.find((p) => p.id === 'Moon')!;
  const sun = planets.find((p) => p.id === 'Sun')!;

  const houses: HouseInfo[] = Array.from({ length: 12 }, (_, idx) => {
    const number = idx + 1;
    const rasiIndex = (lagnaIndex + idx) % 12;
    return {
      number,
      rasiIndex,
      lord: RASIS[rasiIndex].lord,
      planets: planets.filter((p) => p.rasiIndex === rasiIndex).map((p) => p.id),
    };
  });

  const dashaData = calculateVimshottariDasha(moon.longitude, utcDate, referenceNow);
  const dosham = evaluateChevvaiDosham(planets);

  return {
    details,
    utcDate,
    ayanamsa,
    ascendantLongitude,
    lagnaIndex,
    lagnaDegree,
    lagnaNakshatraIndex: lagnaNak.index,
    lagnaPada: lagnaNak.pada,
    lagnaNavamsaIndex,
    rasiIndex: moon.rasiIndex,
    nakshatraIndex: moon.nakshatraIndex,
    nakshatraPada: moon.pada,
    sunSignIndex: sun.rasiIndex,
    planets,
    houses,
    ...dashaData,
    dosham,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Current Planetary Transits (Gocharam) relative to a natal chart
 */
export function calculateTransits(natalChart: BirthChart, date: Date = new Date()): TransitSnapshot {
  const ayanamsa = getLahiriAyanamsa(date);
  const planets = computePlanets(date, natalChart.lagnaIndex, natalChart.rasiIndex);

  const saturn = planets.find((p) => p.id === 'Saturn')!;
  const jupiter = planets.find((p) => p.id === 'Jupiter')!;
  const rahu = planets.find((p) => p.id === 'Rahu')!;
  const ketu = planets.find((p) => p.id === 'Ketu')!;

  const satH = saturn.moonHouse;
  let phase: TransitSnapshot['sadeSati']['phase'] = 'none';
  let active = false;
  let descEn = '';
  let descTa = '';
  let remEn = '';
  let remTa = '';

  if (satH === 12) {
    active = true;
    phase = 'rising';
    descEn = `Saturn transits ${RASIS[saturn.rasiIndex].en} (12th from your Moon). Rising phase (விரய சனி) encourages patience, mindful spending, and restructuring priorities.`;
    descTa = `சனி பகவான் உங்கள் சந்திர ராசிக்கு 12-ஆம் வீடான ${RASIS[saturn.rasiIndex].ta} ராசியில் சஞ்சரிக்கிறார். இது ஏழரை சனியின் முதல் கட்டம் (விரய சனி). செலவுகளில் நிதானமும், திட்டமிடலும் நன்மை தரும்.`;
    remEn = 'Offer sesame oil lamps on Saturdays, stay organized with finances, and practice steady discipline.';
    remTa = 'சனிக்கிழமைகளில் எள் தீபம் ஏற்றுதல், நிதி ஒழுக்கம், மற்றும் தியானம் மன அமைதியைத் தரும்.';
  } else if (satH === 1) {
    active = true;
    phase = 'peak';
    descEn = `Saturn transits your natal Moon sign ${RASIS[saturn.rasiIndex].en} (ஜென்ம சனி). Peak phase focuses on maturity, responsibility, health routines, and inner resilience.`;
    descTa = `சனி பகவான் உங்கள் ஜென்ம ராசியான ${RASIS[saturn.rasiIndex].ta} ராசியில் (ஜென்ம சனி) சஞ்சரிக்கிறார். பொறுமையும், கடின உழைப்பும், ஆரோக்கிய அக்கறையும் சிறந்த வளர்ச்சிக்கு வழிவகுக்கும்.`;
    remEn = 'Honor commitments, care for sleep and joints, and cultivate humility and service.';
    remTa = 'அதிக வேலைப்பளுவைத் தவிர்த்து, ஆஞ்சநேயர்/சிவ வழிபாடும் முறையான ஓய்வும் மேற்கொள்ளுங்கள்.';
  } else if (satH === 2) {
    active = true;
    phase = 'setting';
    descEn = `Saturn transits ${RASIS[saturn.rasiIndex].en} (2nd from Moon, பாத சனி). Setting phase brings stabilization in family speech, savings, and long-term foundations.`;
    descTa = `சனி பகவான் உங்கள் ராசிக்கு 2-ஆம் வீடான ${RASIS[saturn.rasiIndex].ta} ராசியில் (பாத சனி) உள்ளார். ஏழரை சனியின் நிறைவுக் கட்டம் — பேச்சில் நிதானமும் சேமிப்பும் பலன் தரும்.`;
    remEn = 'Speak gently within family, build consistent savings, and stay patient through transitions.';
    remTa = 'குடும்பத்தில் இனிமையான பேச்சு, திட்டமிட்ட சேமிப்பு, மற்றும் சனிக்கிழமை தானம் உதவும்.';
  } else if (satH === 8) {
    phase = 'ashtama';
    descEn = `Saturn transits ${RASIS[saturn.rasiIndex].en} (8th from Moon, அஷ்டம சனி). A transformative cycle favoring careful agreements, wellness checks, and avoiding impulsive risks.`;
    descTa = `சனி பகவான் உங்கள் ராசிக்கு 8-ஆம் வீடான ${RASIS[saturn.rasiIndex].ta} ராசியில் (அஷ்டம சனி) உள்ளார். புதிய முதலீடுகளிலும் ஒப்பந்தங்களிலும் கூடுதல் கவனம் தேவை.`;
    remEn = 'Prioritize steady routines, review documents carefully, and avoid speculative shortcuts.';
    remTa = 'அவசர முடிவுகளைத் தவிர்த்து, ஆரோக்கிய பரிசோதனை மற்றும் பொறுமையான செயல்பாடு நலம் பயக்கும்.';
  } else if (satH === 4) {
    phase = 'kantaka';
    descEn = `Saturn transits ${RASIS[saturn.rasiIndex].en} (4th from Moon, அர்த்தாஷ்டம சனி). Calls for balance between work responsibilities and home comfort.`;
    descTa = `சனி பகவான் உங்கள் ராசிக்கு 4-ஆம் வீடான ${RASIS[saturn.rasiIndex].ta} ராசியில் (அர்த்தாஷ்டம சனி) சஞ்சரிக்கிறார். வீடு, தாய் நலன் மற்றும் பணி சமநிலையில் கவனம் செலுத்தவும்.`;
    remEn = 'Create peaceful rest at home and balance professional ambition with emotional care.';
    remTa = 'குடும்பத்துடன் நேரம் செலவிடுவதும், மன அழுத்தத்தைக் குறைப்பதும் நன்மை அளிக்கும்.';
  } else {
    descEn = `You are currently free from Sade Sati. Saturn transits the ${satH}th house from your Moon sign (${RASIS[saturn.rasiIndex].en}), supporting steady practical progress.`;
    descTa = `தற்போது உங்களுக்கு ஏழரை சனி இல்லை. சனி பகவான் உங்கள் ராசிக்கு ${satH}-ஆம் வீடான ${RASIS[saturn.rasiIndex].ta} ராசியில் சஞ்சரிப்பது சீரான முன்னேற்றத்தை ஆதரிக்கிறது.`;
    remEn = 'Use this steady period to build long-term skills, savings, and meaningful habits.';
    remTa = 'நீண்ட காலத் திட்டங்கள், திறமை வளர்ப்பு மற்றும் சேமிப்பிற்கு இது சிறந்த காலமாகும்.';
  }

  const jupFavorable = [2, 5, 7, 9, 11].includes(jupiter.moonHouse);

  return {
    date,
    ayanamsa,
    planets,
    sadeSati: {
      active,
      phase,
      saturnHouseFromMoon: satH,
      saturnRasiIndex: saturn.rasiIndex,
      description: { en: descEn, ta: descTa },
      remedies: { en: remEn, ta: remTa },
    },
    jupiterTransit: {
      houseFromMoon: jupiter.moonHouse,
      houseFromLagna: jupiter.house,
      rasiIndex: jupiter.rasiIndex,
      favorable: jupFavorable,
      summary: {
        en: jupFavorable
          ? `Guru transits the auspicious ${jupiter.moonHouse}th house from your Moon (${RASIS[jupiter.rasiIndex].en}), amplifying wisdom, growth, alliances, and opportunities.`
          : `Guru transits the ${jupiter.moonHouse}th house from your Moon (${RASIS[jupiter.rasiIndex].en}), inviting thoughtful preparation, learning, and selective expansion.`,
        ta: jupFavorable
          ? `குரு பகவான் உங்கள் ராசிக்கு சுபமான ${jupiter.moonHouse}-ஆம் வீடான ${RASIS[jupiter.rasiIndex].ta} ராசியில் சஞ்சரிப்பதால் வளர்ச்சி, புதிய வாய்ப்புகள் மற்றும் சுபகாரிய ஆதரவு கிடைக்கும்.`
          : `குரு பகவான் உங்கள் ராசிக்கு ${jupiter.moonHouse}-ஆம் வீடான ${RASIS[jupiter.rasiIndex].ta} ராசியில் உள்ளதால், சிந்தித்து செயல்படுதலும் திறன் மேம்பாடும் நன்மை தரும்.`,
      },
    },
    rahuKetuTransit: {
      rahuHouseFromMoon: rahu.moonHouse,
      ketuHouseFromMoon: ketu.moonHouse,
      rahuRasiIndex: rahu.rasiIndex,
      ketuRasiIndex: ketu.rasiIndex,
      summary: {
        en: `Rahu energizes your ${rahu.moonHouse}th house (${RASIS[rahu.rasiIndex].en}) bringing ambition and novelty, while Ketu in the ${ketu.moonHouse}th house (${RASIS[ketu.rasiIndex].en}) deepens intuition and detachment.`,
        ta: `ராகு உங்கள் ராசிக்கு ${rahu.moonHouse}-ஆம் வீட்டில் (${RASIS[rahu.rasiIndex].ta}) புதிய முயற்சிகளையும், கேது ${ketu.moonHouse}-ஆம் வீட்டில் (${RASIS[ketu.rasiIndex].ta}) ஆழ்ந்த சிந்தனையையும் ஆன்மீகத் தெளிவையும் தருகின்றனர்.`,
      },
    },
  };
}
