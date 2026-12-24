import { NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type {
  BirthChart,
  ChevvaiDoshamResult,
  CompatibilityReport,
  GunaMilanItem,
  PlanetId,
  PoruthamItem,
} from '@/types/astrology';

export interface RasiStarInput {
  fullName: string;
  rasiIndex: number;
  nakshatraIndex: number;
  pada: number;
  hasDosham: boolean;
}

function buildMinimalChart(input: RasiStarInput): BirthChart {
  const dosham: ChevvaiDoshamResult = {
    hasDoshamFromLagna: input.hasDosham,
    hasDoshamFromMoon: input.hasDosham,
    hasDoshamFromVenus: false,
    isPresent: input.hasDosham,
    isCancelled: false,
    severity: input.hasDosham ? 'moderate' : 'none',
    marsHouseFromLagna: input.hasDosham ? 7 : 3,
    marsHouseFromMoon: input.hasDosham ? 7 : 3,
    marsHouseFromVenus: 3,
    cancellationReasons: [],
  };
  const now = new Date();
  const placeholderDasha = {
    lord: 'Jupiter' as PlanetId,
    level: 'maha' as const,
    start: now,
    end: now,
    durationYears: 0,
    isCurrent: true,
  };
  return {
    details: {
      fullName: input.fullName.trim() || 'Partner',
      date: '',
      time: '',
      city: 'Rasi & Star Entry',
      country: '',
      latitude: 0,
      longitude: 0,
      timezone: 'Asia/Kolkata',
    },
    utcDate: now,
    ayanamsa: 24.23,
    ascendantLongitude: 0,
    lagnaIndex: input.rasiIndex,
    lagnaDegree: 0,
    lagnaNakshatraIndex: input.nakshatraIndex,
    lagnaPada: input.pada,
    lagnaNavamsaIndex: input.rasiIndex,
    rasiIndex: input.rasiIndex,
    nakshatraIndex: input.nakshatraIndex,
    nakshatraPada: input.pada,
    sunSignIndex: 0,
    planets: [],
    houses: [],
    dashas: [],
    currentMahadasha: placeholderDasha,
    currentAntardasha: placeholderDasha,
    currentPratyantardasha: placeholderDasha,
    dosham,
    calculatedAt: now.toISOString(),
  };
}

/**
 * Direct marriage compatibility calculation from Rasi (Moon sign), Nakshatra (Birth Star),
 * Pada, and optional Chevvai/Manglik Dosham flag — ideal when exact birth time isn't available.
 */
export function calculateCompatibilityFromRasiStar(
  brideInput: RasiStarInput,
  groomInput: RasiStarInput
): CompatibilityReport {
  return calculateMarriageCompatibility(
    buildMinimalChart(brideInput),
    buildMinimalChart(groomInput)
  );
}

// Classic Yoni animal hostility pairs (simplified authentic Vedic pairs)
const YONI_ENEMIES: Array<[string, string]> = [
  ['Cow', 'Tiger'],
  ['Elephant', 'Lion'],
  ['Horse', 'Buffalo'],
  ['Dog', 'Deer'],
  ['Serpent', 'Mongoose'],
  ['Monkey', 'Goat'],
  ['Cat', 'Rat'],
];

const YONI_FRIENDS: Array<[string, string]> = [
  ['Horse', 'Horse'], ['Elephant', 'Elephant'], ['Goat', 'Goat'], ['Serpent', 'Serpent'],
  ['Dog', 'Dog'], ['Cat', 'Cat'], ['Rat', 'Rat'], ['Cow', 'Cow'], ['Buffalo', 'Buffalo'],
  ['Tiger', 'Tiger'], ['Deer', 'Deer'], ['Monkey', 'Monkey'], ['Mongoose', 'Mongoose'], ['Lion', 'Lion'],
  ['Cow', 'Buffalo'], ['Horse', 'Deer'], ['Elephant', 'Monkey'],
];

// Classic Vedha (incompatible) Nakshatra pairs in Tamil astrology (0-indexed)
const VEDHA_PAIRS: Array<[number, number]> = [
  [0, 17],   // Ashwini - Jyeshtha
  [1, 16],   // Bharani - Anuradha
  [2, 15],   // Krittika - Vishakha
  [3, 14],   // Rohini - Swati
  [5, 21],   // Ardra - Shravana
  [6, 20],   // Punarvasu - Uttara Ashadha
  [7, 19],   // Pushya - Purva Ashadha
  [8, 18],   // Ashlesha - Mula
  [9, 26],   // Magha - Revati
  [10, 25],  // Purva Phalguni - Uttara Bhadrapada
  [11, 24],  // Uttara Phalguni - Purva Bhadrapada
  [12, 23],  // Hasta - Shatabhisha
  // Mrigashira (4), Chitra (13), Dhanishta (22) form mutually sensitive Siras triad
];

// Tamil Rasi Vasya pairs (female -> compatible male rasis)
const VASYA_MAP: Record<number, number[]> = {
  0: [4, 7],     // Aries -> Leo, Scorpio
  1: [3, 6],     // Taurus -> Cancer, Libra
  2: [5],        // Gemini -> Virgo
  3: [7, 8],     // Cancer -> Scorpio, Sagittarius
  4: [6],        // Leo -> Libra
  5: [2, 11],    // Virgo -> Gemini, Pisces
  6: [9, 5],     // Libra -> Capricorn, Virgo
  7: [3],        // Scorpio -> Cancer
  8: [11],       // Sagittarius -> Pisces
  9: [0, 10],    // Capricorn -> Aries, Aquarius
  10: [0],       // Aquarius -> Aries
  11: [9],       // Pisces -> Capricorn
};

function getRelationship(p1: PlanetId, p2: PlanetId): 'friend' | 'neutral' | 'enemy' {
  if (p1 === p2) return 'friend';
  if (PLANETS[p1].friends.includes(p2)) return 'friend';
  if (PLANETS[p1].enemies.includes(p2)) return 'enemy';
  return 'neutral';
}

function arePairsMatch(list: Array<[string, string]>, a: string, b: string): boolean {
  return list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function getVarnaRank(rasiIndex: number): number {
  // 4=Brahmin(water), 3=Kshatriya(fire), 2=Vaishya(earth), 1=Shudra(air)
  const el = RASIS[rasiIndex].element;
  if (el === 'water') return 4;
  if (el === 'fire') return 3;
  if (el === 'earth') return 2;
  return 1;
}

/**
 * Compute full Tamil 10 Porutham + 36-point Ashtakoota Guna Milan + Chevvai Dosham comparison.
 */
export function calculateMarriageCompatibility(
  bride: BirthChart,
  groom: BirthChart
): CompatibilityReport {
  const bNakIdx = bride.nakshatraIndex;
  const gNakIdx = groom.nakshatraIndex;
  const bNak = NAKSHATRAS[bNakIdx];
  const gNak = NAKSHATRAS[gNakIdx];
  const bRasi = bride.rasiIndex;
  const gRasi = groom.rasiIndex;

  // Count from bride's star to groom's star (1..27)
  const starCount = ((gNakIdx - bNakIdx + 27) % 27) + 1;
  // Count from bride's Rasi to groom's Rasi (1..12)
  const rasiCount = ((gRasi - bRasi + 12) % 12) + 1;

  // 1. Dinam Porutham
  const dinaMod = starCount % 9;
  const dinamMatch = [2, 4, 6, 8, 9, 0].includes(dinaMod) || starCount === 27;
  // 2. Ganam Porutham
  let ganamStatus: PoruthamItem['status'] = 'match';
  let ganamScore = 1;
  if (bNak.gana === gNak.gana) {
    ganamStatus = 'match';
  } else if (
    (bNak.gana === 'deva' && gNak.gana === 'manushya') ||
    (bNak.gana === 'manushya' && gNak.gana === 'deva')
  ) {
    ganamStatus = 'match';
  } else if (bNak.gana === 'manushya' && gNak.gana === 'rakshasa') {
    ganamStatus = 'partial';
    ganamScore = 0.5;
  } else if (bNak.gana === 'rakshasa' && gNak.gana === 'manushya') {
    ganamStatus = 'partial';
    ganamScore = 0.5;
  } else {
    ganamStatus = 'mismatch';
    ganamScore = 0;
  }

  // 3. Mahendram Porutham
  const mahendramMatch = [4, 7, 10, 13, 16, 19, 22, 25].includes(starCount);

  // 4. Stree Deergam Porutham
  const streeStatus: PoruthamItem['status'] =
    starCount >= 13 ? 'match' : starCount >= 7 ? 'partial' : 'mismatch';
  const streeScore = streeStatus === 'match' ? 1 : streeStatus === 'partial' ? 0.5 : 0;

  // 5. Yoni Porutham
  const yoniIsEnemy = arePairsMatch(YONI_ENEMIES, bNak.yoni, gNak.yoni);
  const yoniIsFriend = arePairsMatch(YONI_FRIENDS, bNak.yoni, gNak.yoni);
  const yoniStatus: PoruthamItem['status'] = yoniIsEnemy
    ? 'mismatch'
    : yoniIsFriend
    ? 'match'
    : 'partial';
  const yoniScore = yoniStatus === 'match' ? 1 : yoniStatus === 'partial' ? 0.75 : 0;

  // 6. Rasi Porutham
  const rasiGood = rasiCount >= 7 || rasiCount === 1 || [3, 4].includes(rasiCount) && bRasi !== gRasi;
  const rasiBad = [2, 5, 6].includes(rasiCount) && bRasi !== gRasi;
  const rasiStatus: PoruthamItem['status'] =
    rasiCount === 7 || rasiCount === 1 || rasiCount >= 9 ? 'match' : rasiBad ? 'mismatch' : 'partial';
  const rasiScore = rasiStatus === 'match' ? 1 : rasiStatus === 'partial' ? 0.5 : 0;
  void rasiGood;

  // 7. Rasi Adhipathi Porutham
  const bLord = RASIS[bRasi].lord;
  const gLord = RASIS[gRasi].lord;
  const rel1 = getRelationship(bLord, gLord);
  const rel2 = getRelationship(gLord, bLord);
  const lordStatus: PoruthamItem['status'] =
    rel1 === 'friend' && rel2 === 'friend'
      ? 'match'
      : rel1 === 'enemy' && rel2 === 'enemy'
      ? 'mismatch'
      : 'partial';
  const lordScore = lordStatus === 'match' ? 1 : lordStatus === 'partial' ? 0.6 : 0;

  // 8. Vasya Porutham
  const vasyaMatch =
    (VASYA_MAP[bRasi]?.includes(gRasi) ?? false) ||
    (VASYA_MAP[gRasi]?.includes(bRasi) ?? false) ||
    bRasi === gRasi;

  // 9. Rajju Porutham (CRITICAL in Tamil astrology)
  const rajjuCompatible = bNak.rajju !== gNak.rajju;

  // 10. Vedhai Porutham (CRITICAL in Tamil astrology)
  const vedhaiHit =
    VEDHA_PAIRS.some(([a, b]) => (a === bNakIdx && b === gNakIdx) || (a === gNakIdx && b === bNakIdx)) ||
    (bNak.rajju === 'siras' && gNak.rajju === 'siras' && bNakIdx !== gNakIdx);
  const vedhaiCompatible = !vedhaiHit;

  const poruthamList: PoruthamItem[] = [
    {
      id: 'dinam',
      name: { en: 'Dinam Porutham', ta: 'தினப் பொருத்தம்' },
      status: dinamMatch ? 'match' : 'mismatch',
      score: dinamMatch ? 1 : 0,
      maxScore: 1,
      explanation: {
        en: dinamMatch
          ? `Star count is ${starCount} — supports daily harmony, health, and mutual wellbeing.`
          : `Star count is ${starCount} — traditionally considered less smooth; mindful communication helps.`,
        ta: dinamMatch
          ? `நட்சத்திர எண்ணிக்கை ${starCount} — ஆரோக்கியம், நிம்மதி மற்றும் அன்றாட ஒற்றுமைக்கு உகந்தது.`
          : `நட்சத்திர எண்ணிக்கை ${starCount} — சாதாரண நிலை; பரஸ்பர புரிதல் அவசியம்.`,
      },
    },
    {
      id: 'ganam',
      name: { en: 'Ganam Porutham', ta: 'கணப் பொருத்தம்' },
      status: ganamStatus,
      score: ganamScore,
      maxScore: 1,
      explanation: {
        en: `Temperament pairing: ${bNak.gana} & ${gNak.gana}. Reflects emotional rhythm and lifestyle outlook.`,
        ta: `குண அமைப்பு: ${bNak.gana} & ${gNak.gana}. மனநிலை மற்றும் வாழ்க்கை அணுகுமுறை ஒற்றுமையைக் குறிக்கும்.`,
      },
    },
    {
      id: 'mahendram',
      name: { en: 'Mahendram Porutham', ta: 'மகேந்திரப் பொருத்தம்' },
      status: mahendramMatch ? 'match' : 'partial',
      score: mahendramMatch ? 1 : 0.3,
      maxScore: 1,
      explanation: {
        en: mahendramMatch
          ? 'Supports family prosperity, growth, and nurturing legacy together.'
          : 'Neutral traditionally; prosperity can still be supported through strong Lagna & 9th house.',
        ta: mahendramMatch
          ? 'வம்ச விருத்தி, குடும்ப வளம் மற்றும் பரஸ்பர ஆதரவிற்கு நல்ல பொருத்தம்.'
          : 'நடுநிலை பொருத்தம்; மற்ற முக்கிய பொருத்தங்கள் நன்றாக இருந்தால் சிறப்பாக அமையும்.',
      },
    },
    {
      id: 'streeDeergam',
      name: { en: 'Stree Deergam', ta: 'ஸ்திரீ தீர்க்கப் பொருத்தம்' },
      status: streeStatus,
      score: streeScore,
      maxScore: 1,
      explanation: {
        en: `Distance from bride to groom star is ${starCount}/27 (13+ is traditionally preferred for lasting comfort).`,
        ta: `பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திர தூரம் ${starCount}/27 (13-க்கு மேல் இருப்பது சிறப்பு).`,
      },
    },
    {
      id: 'yoni',
      name: { en: 'Yoni Porutham', ta: 'யோனிப் பொருத்தம்' },
      status: yoniStatus,
      score: yoniScore,
      maxScore: 1,
      explanation: {
        en: `Symbolic animal pairing: ${bNak.yoni} & ${gNak.yoni}. Relates to physical and emotional affection.`,
        ta: `யோனி அமைப்பு: ${bNak.yoniTa} & ${gNak.yoniTa}. அன்னியோன்யம் மற்றும் பரஸ்பர ஈர்ப்பைக் குறிக்கிறது.`,
      },
    },
    {
      id: 'rasi',
      name: { en: 'Rasi Porutham', ta: 'ராசிப் பொருத்தம்' },
      status: rasiStatus,
      score: rasiScore,
      maxScore: 1,
      explanation: {
        en: `${RASIS[bRasi].en} & ${RASIS[gRasi].en} (house count ${rasiCount}). Indicates shared emotional wavelength.`,
        ta: `${RASIS[bRasi].ta} & ${RASIS[gRasi].ta} (எண்ணிக்கை ${rasiCount}). குடும்ப ஒற்றுமை மற்றும் மனப்பொருத்தத்தைக் காட்டுகிறது.`,
      },
    },
    {
      id: 'rasiAdhipathi',
      name: { en: 'Rasi Adhipathi', ta: 'ராசி அதிபதி பொருத்தம்' },
      status: lordStatus,
      score: lordScore,
      maxScore: 1,
      explanation: {
        en: `Moon sign lords are ${bLord} and ${gLord} (${rel1}/${rel2}). Friendly lords foster mutual respect.`,
        ta: `ராசி அதிபதிகள் ${PLANETS[bLord].ta} & ${PLANETS[gLord].ta}. நட்பு கிரகங்கள் நல்ல புரிதலைத் தரும்.`,
      },
    },
    {
      id: 'vasya',
      name: { en: 'Vasya Porutham', ta: 'வசியப் பொருத்தம்' },
      status: vasyaMatch ? 'match' : 'partial',
      score: vasyaMatch ? 1 : 0.4,
      maxScore: 1,
      explanation: {
        en: vasyaMatch
          ? 'Strong natural magnetism and cooperative bonding between both Moon signs.'
          : 'Neutral magnetism — partnership thrives best with shared goals and appreciation.',
        ta: vasyaMatch
          ? 'இரு ராசிகளுக்கிடையே இயற்கையான ஈர்ப்பும் ஒத்துழைப்பும் காணப்படுகிறது.'
          : 'நடுநிலை ஈர்ப்பு — பொதுவான இலக்குகளும் மரியாதையும் உறவை வலுப்படுத்தும்.',
      },
    },
    {
      id: 'rajju',
      name: { en: 'Rajju Porutham', ta: 'ரஜ்ஜுப் பொருத்தம்' },
      status: rajjuCompatible ? 'match' : 'mismatch',
      score: rajjuCompatible ? 1 : 0,
      maxScore: 1,
      isCritical: true,
      explanation: {
        en: rajjuCompatible
          ? `Different Rajju groups (${bNak.rajju} vs ${gNak.rajju}) — classically favorable for longevity and stability.`
          : `Same Rajju group (${bNak.rajju}). Traditionally reviewed closely by a senior astrologer alongside full birth charts.`,
        ta: rajjuCompatible
          ? `வேறு வேறு ரஜ்ஜு (${bNak.rajju} & ${gNak.rajju}) — மாங்கல்ய பலம் மற்றும் நிலைத்தன்மைக்கு மிக முக்கியமான பொருத்தம் உள்ளது.`
          : `ஒரே ரஜ்ஜு (${bNak.rajju}) — பாரம்பரியமாக முழு ஜாதக ஆய்வை மூத்த ஜோதிடரிடம் கலந்தாலோசிப்பது நல்லது.`,
      },
    },
    {
      id: 'vedhai',
      name: { en: 'Vedhai Porutham', ta: 'வேதைப் பொருத்தம்' },
      status: vedhaiCompatible ? 'match' : 'mismatch',
      score: vedhaiCompatible ? 1 : 0,
      maxScore: 1,
      isCritical: true,
      explanation: {
        en: vedhaiCompatible
          ? 'No Vedha (friction pair) between birth stars — supports smoother understanding.'
          : 'Stars form a traditional Vedha pair — indicates occasional sensitivity requiring patience.',
        ta: vedhaiCompatible
          ? 'நட்சத்திரங்களுக்குள் வேதை தோஷம் இல்லை — கருத்து ஒற்றுமைக்கு சாதகமான அமைப்பு.'
          : 'நட்சத்திரங்களுக்குள் வேதை உள்ளது — பொறுமையும் விட்டுக்கொடுத்தலும் அவசியம்.',
      },
    },
  ];

  const poruthamPassed = poruthamList.filter((p) => p.status === 'match').length;
  const poruthamScore = poruthamList.reduce((acc, p) => acc + p.score, 0);

  // --- Ashtakoota 36-Point Guna Milan ---
  const bVarna = getVarnaRank(bRasi);
  const gVarna = getVarnaRank(gRasi);
  const varnaPts = gVarna >= bVarna ? 1 : 0;

  const vashyaPts = bRasi === gRasi ? 2 : vasyaMatch ? 2 : rel1 === 'friend' ? 1 : 0.5;

  const tara1 = ((((gNakIdx - bNakIdx + 27) % 27) + 1) % 9) || 9;
  const tara2 = ((((bNakIdx - gNakIdx + 27) % 27) + 1) % 9) || 9;
  const badTaras = [3, 5, 7];
  const taraPts = !badTaras.includes(tara1) && !badTaras.includes(tara2) ? 3 : !badTaras.includes(tara1) || !badTaras.includes(tara2) ? 1.5 : 0;

  const yoniPts = yoniIsFriend ? 4 : yoniIsEnemy ? 0 : 2;

  const maitriPts =
    bLord === gLord ? 5
    : rel1 === 'friend' && rel2 === 'friend' ? 5
    : (rel1 === 'friend' && rel2 === 'neutral') || (rel1 === 'neutral' && rel2 === 'friend') ? 4
    : rel1 === 'neutral' && rel2 === 'neutral' ? 3
    : (rel1 === 'friend' && rel2 === 'enemy') || (rel1 === 'enemy' && rel2 === 'friend') ? 1
    : rel1 === 'enemy' && rel2 === 'enemy' ? 0
    : 0.5;

  const ganaPts =
    bNak.gana === gNak.gana ? 6
    : (bNak.gana === 'deva' && gNak.gana === 'manushya') || (bNak.gana === 'manushya' && gNak.gana === 'deva') ? 5
    : bNak.gana === 'manushya' && gNak.gana === 'rakshasa' ? 1
    : bNak.gana === 'rakshasa' && gNak.gana === 'manushya' ? 1
    : 0;

  // Bhakoot (Rasi distance)
  const bhakootBad = [2, 5, 6, 8, 9, 12].includes(rasiCount) && bRasi !== gRasi;
  const bhakootPts = bhakootBad ? (rel1 === 'friend' && rel2 === 'friend' ? 3.5 : 0) : 7;

  // Nadi (different Nadi = 8)
  const nadiPts = bNak.nadi !== gNak.nadi ? 8 : bNakIdx === gNakIdx ? 0 : 2;

  const gunaList: GunaMilanItem[] = [
    { id: 'varna', name: { en: 'Varna', ta: 'வர்ணம்' }, points: varnaPts, maxPoints: 1, explanation: { en: 'Ego & spiritual compatibility', ta: 'ஆன்மீக மற்றும் சிந்தனை ஒற்றுமை' } },
    { id: 'vashya', name: { en: 'Vashya', ta: 'வசியம்' }, points: vashyaPts, maxPoints: 2, explanation: { en: 'Mutual attraction & support', ta: 'பரஸ்பர ஈர்ப்பு மற்றும் ஆதரவு' } },
    { id: 'tara', name: { en: 'Tara / Dina', ta: 'தாரா பலம்' }, points: taraPts, maxPoints: 3, explanation: { en: 'Destiny & wellbeing rhythm', ta: 'நலன் மற்றும் அதிர்ஷ்ட ஒற்றுமை' } },
    { id: 'yoni', name: { en: 'Yoni', ta: 'யோனி' }, points: yoniPts, maxPoints: 4, explanation: { en: 'Intimacy & temperament', ta: 'நெருக்கம் மற்றும் குணப் பொருத்தம்' } },
    { id: 'maitri', name: { en: 'Graha Maitri', ta: 'கிரக மைத்ரி' }, points: maitriPts, maxPoints: 5, explanation: { en: 'Mental friendship between lords', ta: 'ராசி அதிபதிகளின் நட்பு நிலை' } },
    { id: 'gana', name: { en: 'Gana', ta: 'கணம்' }, points: ganaPts, maxPoints: 6, explanation: { en: 'Core emotional nature', ta: 'அடிப்படை குண இயல்பு' } },
    { id: 'bhakoot', name: { en: 'Bhakoot', ta: 'பகூட் / ராசி' }, points: bhakootPts, maxPoints: 7, explanation: { en: 'Family harmony & prosperity', ta: 'குடும்ப வளம் மற்றும் ஒற்றுமை' } },
    { id: 'nadi', name: { en: 'Nadi', ta: 'நாடி' }, points: nadiPts, maxPoints: 8, explanation: { en: 'Energy balance & vitality', ta: 'ஆற்றல் சமநிலை மற்றும் ஆரோக்கியம்' } },
  ];

  const gunaTotal = Number(gunaList.reduce((acc, g) => acc + g.points, 0).toFixed(1));
  const gunaMax = 36;

  // --- Chevvai / Manglik Dosham comparison ---
  const bDosha = bride.dosham.isPresent;
  const gDosha = groom.dosham.isPresent;
  let doshamMatch: CompatibilityReport['doshamMatch'];

  if (!bDosha && !gDosha) {
    doshamMatch = {
      compatible: true,
      status: 'compatible',
      summary: {
        en: 'Neither chart shows active uncancelled Chevvai / Manglik Dosham — well aligned.',
        ta: 'இருவரின் ஜாதகத்திலும் நிவர்த்தியாகாத செவ்வாய் தோஷம் இல்லை — மிகவும் சாதகமான அமைப்பு.',
      },
    };
  } else if (bDosha && gDosha) {
    doshamMatch = {
      compatible: true,
      status: 'neutralized',
      summary: {
        en: 'Both charts carry Chevvai / Manglik Dosham, which classically balances and neutralizes each other.',
        ta: 'இருவரின் ஜாதகத்திலும் செவ்வாய் தோஷம் உள்ளதால் அது ஒன்றையொன்று சமன் செய்து நிவர்த்தியாகிறது.',
      },
    };
  } else {
    doshamMatch = {
      compatible: false,
      status: 'caution',
      summary: {
        en: `${bDosha ? bride.details.fullName : groom.details.fullName}'s chart shows active Chevvai Dosham while the partner's does not. Consult a qualified astrologer to inspect 7th house, D9 Navamsa, and Jupiter aspects in depth.`,
        ta: `${bDosha ? bride.details.fullName : groom.details.fullName} ஜாதகத்தில் செவ்வாய் தோஷம் காணப்படுகிறது. 7-ஆம் வீடு, நவாம்சம் மற்றும் குரு பார்வையை முழுமையாக ஆய்வு செய்வது பரிந்துரைக்கப்படுகிறது.`,
      },
    };
  }

  // Overall balanced score (50% Tamil Porutham + 35% Guna Milan + 15% Dosham)
  const overallScore = Math.round(
    Math.min(
      98,
      Math.max(
        22,
        (poruthamScore / 10) * 50 + (gunaTotal / 36) * 35 + (doshamMatch.compatible ? 15 : 4)
      )
    )
  );

  let verdict: CompatibilityReport['verdict'];
  if (overallScore >= 75 && rajjuCompatible && doshamMatch.compatible) {
    verdict = {
      en: 'Highly Harmonious Match',
      ta: 'மிகச் சிறந்த பொருத்தம்',
      tone: 'excellent',
    };
  } else if (overallScore >= 60 && rajjuCompatible) {
    verdict = {
      en: 'Good & Supportive Match',
      ta: 'நல்ல மற்றும் சாதகமான பொருத்தம்',
      tone: 'good',
    };
  } else if (overallScore >= 46) {
    verdict = {
      en: 'Moderate — Review Full Charts',
      ta: 'நடுத்தர பொருத்தம் — முழு ஜாதக ஆய்வு தேவை',
      tone: 'moderate',
    };
  } else {
    verdict = {
      en: 'Requires Careful Consultation',
      ta: 'கவனமாகக் கலந்தாலோசிக்க வேண்டிய அமைப்பு',
      tone: 'caution',
    };
  }

  const narrative = {
    en: `Based on Moon signs ${RASIS[bRasi].en} (${bNak.en}) and ${RASIS[gRasi].en} (${gNak.en}), this pairing achieves ${poruthamPassed}/10 full Tamil Poruthams (weighted score ${poruthamScore.toFixed(1)}/10) and ${gunaTotal}/36 Ashtakoota Guna points. Traditional compatibility analysis highlights natural strengths and areas needing patience — real-world relationship harmony always grows from mutual respect, communication, and shared values.`,
    ta: `${RASIS[bRasi].ta} (${bNak.ta}) மற்றும் ${RASIS[gRasi].ta} (${gNak.ta}) ஆகியவற்றின் அடிப்படையில் 10-க்கு ${poruthamPassed} முழுத் தமிழ் பொருத்தங்களும் (மொத்த மதிப்பு ${poruthamScore.toFixed(1)}/10), 36-க்கு ${gunaTotal} குண மிலான் புள்ளிகளும் கிடைத்துள்ளன. ஜோதிடம் என்பது பாரம்பரிய வழிகாட்டல் மட்டுமே; ஒரு வெற்றிகரமான திருமண வாழ்க்கைக்கு பரஸ்பர அன்பு, புரிதல் மற்றும் மரியாதையே அடிப்படை.`,
  };

  return {
    bride,
    groom,
    poruthamList,
    poruthamPassed,
    poruthamScore: Number(poruthamScore.toFixed(1)),
    rajjuCompatible,
    vedhaiCompatible,
    gunaList,
    gunaTotal,
    gunaMax,
    doshamMatch,
    overallScore,
    verdict,
    narrative,
  };
}
