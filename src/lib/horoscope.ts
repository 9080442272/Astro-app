import { NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type {
  BirthChart,
  HoroscopeCategoryKey,
  HoroscopeCategoryPrediction,
  HoroscopePeriod,
  HoroscopeReport,
  TransitSnapshot,
} from '@/types/astrology';
import { addDays, formatDateRange, formatDateShort, hashSeed } from './utils';
import { calculatePanchangam } from './panchangam';

// Classic Gochara favorable houses from natal Moon sign
const FAVORABLE_FROM_MOON: Record<string, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

function clampScore(v: number): number {
  return Math.max(38, Math.min(96, Math.round(v)));
}

function trendFromScore(score: number): 'positive' | 'mixed' | 'cautious' {
  if (score >= 70) return 'positive';
  if (score >= 54) return 'mixed';
  return 'cautious';
}

/**
 * Generates personalized Daily / Weekly / Monthly / Yearly horoscope predictions
 * directly from Gochara (actual planetary transits relative to natal Moon sign),
 * Lagna, current Vimshottari Mahadasha/Antardasha, and Panchangam timings.
 */
export function generateHoroscopeReport(
  chart: BirthChart,
  transits: TransitSnapshot,
  period: HoroscopePeriod
): HoroscopeReport {
  const now = transits.date;
  const moonRasi = RASIS[chart.rasiIndex];
  const birthNak = NAKSHATRAS[chart.nakshatraIndex];
  const maha = chart.currentMahadasha.lord;
  const antar = chart.currentAntardasha.lord;

  const getPlanetMoonHouse = (id: string) =>
    transits.planets.find((p) => p.id === id)?.moonHouse ?? 1;

  const isFav = (id: string) =>
    FAVORABLE_FROM_MOON[id]?.includes(getPlanetMoonHouse(id)) ?? false;

  // Base transit bonus per domain using authentic Vedic significators
  const jupH = getPlanetMoonHouse('Jupiter');
  const satH = getPlanetMoonHouse('Saturn');
  const venH = getPlanetMoonHouse('Venus');
  const merH = getPlanetMoonHouse('Mercury');
  const marH = getPlanetMoonHouse('Mars');
  const sunH = getPlanetMoonHouse('Sun');
  const moonH = getPlanetMoonHouse('Moon');

  const dashaBonus = (relevantLords: string[]) =>
    relevantLords.includes(maha) ? 9 : relevantLords.includes(antar) ? 6 : 0;

  const periodShift = (key: string) => {
    const h = hashSeed(`${chart.rasiIndex}-${period}-${key}-${now.getFullYear()}-${now.getMonth()}`);
    return (h % 7) - 3;
  };

  const domainScores: Record<HoroscopeCategoryKey, number> = {
    career: clampScore(58 + (isFav('Sun') ? 10 : -3) + (isFav('Saturn') ? 12 : -4) + (isFav('Jupiter') ? 9 : 0) + dashaBonus(['Saturn', 'Sun', 'Mercury', 'Jupiter']) + periodShift('career')),
    finance: clampScore(56 + (isFav('Jupiter') ? 14 : -4) + (isFav('Venus') ? 8 : 0) + (isFav('Mercury') ? 7 : -2) + dashaBonus(['Jupiter', 'Venus', 'Mercury']) + periodShift('finance')),
    love: clampScore(58 + (isFav('Venus') ? 14 : -5) + (isFav('Moon') ? 8 : -2) + (isFav('Jupiter') ? 6 : 0) + dashaBonus(['Venus', 'Moon']) + periodShift('love')),
    marriage: clampScore(57 + (isFav('Jupiter') ? 13 : -3) + (isFav('Venus') ? 11 : -3) + (transits.sadeSati.active ? -5 : 4) + dashaBonus(['Venus', 'Jupiter']) + periodShift('marriage')),
    family: clampScore(60 + (isFav('Moon') ? 9 : -3) + (isFav('Jupiter') ? 10 : -2) + (isFav('Saturn') ? 6 : -4) + dashaBonus(['Moon', 'Jupiter', 'Venus']) + periodShift('family')),
    health: clampScore(62 + (isFav('Sun') ? 9 : -3) + (isFav('Mars') ? 7 : -3) + (transits.sadeSati.active ? -7 : 5) + dashaBonus(['Sun', 'Mars', 'Jupiter']) + periodShift('health')),
    education: clampScore(59 + (isFav('Mercury') ? 13 : -3) + (isFav('Jupiter') ? 12 : -3) + dashaBonus(['Mercury', 'Jupiter', 'Ketu']) + periodShift('education')),
  };

  const periodLabelMap: Record<HoroscopePeriod, { en: string; ta: string }> = {
    daily: { en: formatDateShort(now, 'en'), ta: formatDateShort(now, 'ta') },
    weekly: {
      en: formatDateRange(now, addDays(now, 6), 'en'),
      ta: formatDateRange(now, addDays(now, 6), 'ta'),
    },
    monthly: {
      en: new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(now),
      ta: new Intl.DateTimeFormat('ta-IN', { month: 'long', year: 'numeric' }).format(now),
    },
    yearly: {
      en: `${now.getFullYear()} – ${now.getFullYear() + 1}`,
      ta: `${now.getFullYear()} – ${now.getFullYear() + 1} வருடப் பலன்`,
    },
  };

  const periodEn = period === 'daily' ? 'today' : period === 'weekly' ? 'this week' : period === 'monthly' ? 'this month' : 'this year';
  const periodTa = period === 'daily' ? 'இன்று' : period === 'weekly' ? 'இந்த வாரம்' : period === 'monthly' ? 'இந்த மாதம்' : 'இந்த வருடம்';

  const panchang = calculatePanchangam(now, {
    city: chart.details.city,
    country: chart.details.country,
    lat: chart.details.latitude,
    lon: chart.details.longitude,
    tz: chart.details.timezone,
  });

  const categories: HoroscopeCategoryPrediction[] = [
    {
      key: 'career',
      score: domainScores.career,
      trend: trendFromScore(domainScores.career),
      text: {
        en: `With Saturn in the ${satH}th and Sun in the ${sunH}th from ${moonRasi.en}, ${periodEn} highlights ${domainScores.career >= 70 ? 'recognition, visible momentum, and steady advancement' : 'disciplined execution and patient groundwork'} under ${maha}–${antar} Dasha.`,
        ta: `${moonRasi.ta} ராசிக்கு சனி ${satH}-ஆம் வீட்டிலும் சூரியன் ${sunH}-ஆம் வீட்டிலும் உள்ளதால் ${periodTa} ${domainScores.career >= 70 ? 'பணி முன்னேற்றம் மற்றும் பாராட்டு கிடைக்கும்' : 'பொறுமையான திட்டமிடலும் கவனமான உழைப்பும் நல்ல பலன் தரும்'} (${PLANETS[maha].ta}–${PLANETS[antar].ta} திசை).`,
      },
      guidance: {
        en: 'Focus on structured milestones and clear communication with mentors or leadership.',
        ta: 'தெளிவான இலக்குகளுடனும் மேலதிகாரிகளுடன் இணக்கமாகவும் செயல்படுங்கள்.',
      },
    },
    {
      key: 'finance',
      score: domainScores.finance,
      trend: trendFromScore(domainScores.finance),
      text: {
        en: `Jupiter's transit through your ${jupH}th Moon house and Mercury in the ${merH}th house ${isFav('Jupiter') ? 'supports smart savings, income growth, and balanced investments' : 'favors cautious budgeting and reviewing recurring expenses'}.`,
        ta: `குரு ${jupH}-ஆம் வீட்டிலும் புதன் ${merH}-ஆம் வீட்டிலும் சஞ்சரிப்பதால் ${isFav('Jupiter') ? 'வருமான வரவும் திட்டமிட்ட சேமிப்பும் மேம்படும்' : 'தேவையற்ற செலவுகளைத் தவிர்த்து பட்ஜெட்டைப் பராமரிப்பது நன்மை தரும்'}.`,
      },
      guidance: {
        en: 'Verify financial terms carefully; prioritize steady compounding over impulse moves.',
        ta: 'அவசர முதலீடுகளைத் தவிர்த்து, ஆவணங்களைச் சரிபார்த்த பின் முடிவெடுக்கவும்.',
      },
    },
    {
      key: 'love',
      score: domainScores.love,
      trend: trendFromScore(domainScores.love),
      text: {
        en: `Venus transiting your ${venH}th house from ${moonRasi.en} colors relationships with ${isFav('Venus') ? 'warmth, affection, and pleasant conversations' : 'reflection — give space and listen deeply to avoid misunderstandings'}.`,
        ta: `சுக்கிரன் உங்கள் ராசிக்கு ${venH}-ஆம் வீட்டில் இருப்பதால் ${isFav('Venus') ? 'அன்பும் புரிதலும் இனிமையான உரையாடல்களும் நிறைந்திருக்கும்' : 'மன உணர்வுகளை அமைதியாகப் பகிர்ந்து கொள்வது கருத்து வேறுபாட்டைத் தவிர்க்கும்'}.`,
      },
      guidance: {
        en: 'Express appreciation openly and keep expectations gentle and transparent.',
        ta: 'மனம் திறந்த பேச்சும் பரஸ்பர மரியாதையும் உறவை வலுப்படுத்தும்.',
      },
    },
    {
      key: 'marriage',
      score: domainScores.marriage,
      trend: trendFromScore(domainScores.marriage),
      text: {
        en: `${isFav('Jupiter') ? 'Benefic Guru transit blesses partnership discussions and harmony in married life.' : 'Steady mutual patience and family support strengthen marital harmony.'} Moon transits your ${moonH}th house today.`,
        ta: `${isFav('Jupiter') ? 'குருவின் சுப சஞ்சாரம் திருமணப் பேச்சுவார்த்தைகள் மற்றும் தம்பதியர் ஒற்றுமைக்கு வலு சேர்க்கிறது.' : 'குடும்ப பெரியோரின் ஆலோசனையும் பொறுமையும் இல்லற அமைதியை மேம்படுத்தும்.'}`,
      },
      guidance: {
        en: 'Traditional astrology offers timing insight; lasting harmony grows through empathy and shared effort.',
        ta: 'ஜோதிடம் வழிகாட்டல் மட்டுமே; அன்பும் விட்டுக்கொடுத்தலுமே நீடித்த மகிழ்ச்சிக்கு அடிப்படை.',
      },
    },
    {
      key: 'family',
      score: domainScores.family,
      trend: trendFromScore(domainScores.family),
      text: {
        en: `Family bonds benefit from ${isFav('Moon') || isFav('Jupiter') ? 'supportive conversations, celebrations, and domestic warmth' : 'calm listening and balancing work commitments with time at home'}.`,
        ta: `குடும்ப சூழலில் ${isFav('Moon') || isFav('Jupiter') ? 'மகிழ்ச்சியான செய்திகளும் ஒற்றுமையும் காணப்படும்' : 'நிதானமான பேச்சும் குடும்பத்தினருடன் நேரம் செலவிடுவதும் அமைதி தரும்'}.`,
      },
      guidance: {
        en: 'Honor elders’ advice and plan a small shared ritual or meal together.',
        ta: 'பெரியோர்களின் ஆசியையும் குடும்ப ஒற்றுமையையும் பேணிப் பாதுகாக்கவும்.',
      },
    },
    {
      key: 'health',
      score: domainScores.health,
      trend: trendFromScore(domainScores.health),
      text: {
        en: `Mars in your ${marH}th house ${transits.sadeSati.active ? 'alongside Saturn transit calls for consistent sleep, gentle exercise, and pacing energy' : 'encourages steady vitality, hydration, and active routines'}.`,
        ta: `செவ்வாய் ${marH}-ஆம் வீட்டில் உள்ளதால் ${transits.sadeSati.active ? 'உரிய ஓய்வு, சரிவிகித உணவு மற்றும் மன அழுத்தக் குறைப்பு முக்கியம்' : 'சுறுசுறுப்பான அன்றாடப் பழக்கங்கள் நல்ல ஆரோக்கியத்தைக் காக்கும்'}.`,
      },
      guidance: {
        en: 'For any medical symptoms, always consult a qualified healthcare professional.',
        ta: 'உடல் நலக் குறைபாடுகளுக்குத் தகுந்த மருத்துவரை அணுகி ஆலோசனை பெறுங்கள்.',
      },
    },
    {
      key: 'education',
      score: domainScores.education,
      trend: trendFromScore(domainScores.education),
      text: {
        en: `Mercury in your ${merH}th house paired with Guru in the ${jupH}th ${isFav('Mercury') || isFav('Jupiter') ? 'sharpens focus, exam readiness, analytical skill, and curiosity' : 'rewards steady revision schedules and avoiding distractions'}.`,
        ta: `புதன் ${merH}-ஆம் வீட்டிலும் குரு ${jupH}-ஆம் வீட்டிலும் இருப்பதால் ${isFav('Mercury') || isFav('Jupiter') ? 'கல்வி, தேர்வு தயாரிப்பு மற்றும் புதிய திறன்களைக் கற்பதில் சிறப்பான முன்னேற்றம் உண்டு' : 'திட்டமிட்ட திருப்புதலும் கவனச்சிதறலைத் தவிர்ப்பதும் வெற்றிக்கு உதவும்'}.`,
      },
      guidance: {
        en: 'Morning study sessions during Brahma or Abhijit hours aid retention.',
        ta: 'அதிகாலை நேரப் படிப்பும் குறிப்பெடுப்பும் நினைவாற்றலை அதிகரிக்கும்.',
      },
    },
  ];

  const overallScore = clampScore(
    categories.reduce((acc, c) => acc + c.score, 0) / categories.length
  );

  const headline =
    overallScore >= 72
      ? {
          en: `A supportive cosmic window for ${moonRasi.en} (${birthNak.en})`,
          ta: `${moonRasi.ta} (${birthNak.ta}) ராசியினருக்கு ஆதரவான கிரக நிலை`,
        }
      : overallScore >= 58
      ? {
          en: `Balanced momentum with mindful pacing for ${moonRasi.en}`,
          ta: `${moonRasi.ta} ராசிக்கு சமநிலையான மற்றும் நிதானமான காலம்`,
        }
      : {
          en: `Reflective cycle — prioritize patience and essentials`,
          ta: `நிதானமும் திட்டமிடலும் தேவைப்படும் காலம்`,
        };

  const summary = {
    en: `Calculated from your natal Moon in ${moonRasi.en} (${birthNak.en}, Pada ${chart.nakshatraPada}) under ${maha} Mahadasha / ${antar} Antardasha. Today's Moon is in your ${moonH}th house, Guru in your ${jupH}th, and Saturn in your ${satH}th house.`,
    ta: `உங்கள் ஜென்ம ராசி ${moonRasi.ta} (${birthNak.ta} - பாதம் ${chart.nakshatraPada}) மற்றும் நடப்பு ${PLANETS[maha].ta} மகாதிசை / ${PLANETS[antar].ta} புத்தியின் அடிப்படையில் கணிக்கப்பட்டுள்ளது. இன்று சந்திரன் ${moonH}-ஆம் வீட்டிலும், குரு ${jupH}-ஆம் வீட்டிலும், சனி ${satH}-ஆம் வீட்டிலும் உள்ளனர்.`,
  };

  return {
    period,
    dateRangeLabel: periodLabelMap[period],
    overallScore,
    headline,
    summary,
    luckyColor: moonRasi.luckyColor,
    luckyNumber: moonRasi.luckyNumber,
    luckyDirection: moonRasi.direction,
    favorableTime: `${panchang.abhijitMuhurtham.start} – ${panchang.abhijitMuhurtham.end}`,
    challengingTime: `${panchang.rahuKalam.start} – ${panchang.rahuKalam.end}`,
    categories,
    aiTip: {
      en: `During ${PLANETS[maha].en}–${PLANETS[antar].en} Dasha, ${isFav('Jupiter') ? 'take confident steps on learning, partnerships, and long-term planning' : 'consolidate existing commitments and nurture calm routines'}.`,
      ta: `${PLANETS[maha].ta}–${PLANETS[antar].ta} திசை நடப்பில் உள்ளதால், ${isFav('Jupiter') ? 'புதிய கற்றல் மற்றும் நீண்ட காலத் திட்டங்களில் நம்பிக்கையுடன் முன்னேறலாம்' : 'தற்போதுள்ள பணிகளைச் செம்மைப்படுத்தி அமைதியாகச் செயல்படுவது சிறந்தது'}.`,
    },
  };
}
