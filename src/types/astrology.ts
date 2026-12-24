export type Language = 'ta' | 'en';

export type ChartStyle = 'south' | 'north';

export type NavSection =
  | 'home'
  | 'kundli'
  | 'horoscope'
  | 'match'
  | 'dasha'
  | 'panchangam'
  | 'ai'
  | 'profile';

export type PlanetId =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type Dignity =
  | 'exalted'
  | 'moolatrikona'
  | 'own'
  | 'friendly'
  | 'neutral'
  | 'enemy'
  | 'debilitated';

export interface CityInfo {
  name: string;
  nameTa?: string;
  state?: string;
  country: string;
  lat: number;
  lon: number;
  tz: string; // IANA timezone
}

export interface BirthDetails {
  fullName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  gender?: 'male' | 'female' | 'other' | '';
}

export interface PlanetPosition {
  id: PlanetId;
  longitude: number; // Sidereal 0..360
  tropicalLongitude: number;
  degreeInSign: number; // 0..30
  rasiIndex: number; // 0=Aries .. 11=Pisces
  navamsaIndex: number; // D9 sign index 0..11
  nakshatraIndex: number; // 0=Ashwini .. 26=Revati
  pada: number; // 1..4
  house: number; // 1..12 from Lagna
  moonHouse: number; // 1..12 from Moon
  isRetrograde: boolean;
  isCombust: boolean;
  isVargottama: boolean;
  speedDegPerDay: number;
  dignity: Dignity;
  strengthScore: number; // 0..100
}

export interface HouseInfo {
  number: number; // 1..12
  rasiIndex: number;
  lord: PlanetId;
  planets: PlanetId[];
}

export interface DashaPeriod {
  lord: PlanetId;
  level: 'maha' | 'antar' | 'pratyantar';
  start: Date;
  end: Date;
  durationYears: number;
  isCurrent: boolean;
  subPeriods?: DashaPeriod[];
}

export interface BirthChart {
  details: BirthDetails;
  utcDate: Date;
  ayanamsa: number;
  ascendantLongitude: number;
  lagnaIndex: number;
  lagnaDegree: number;
  lagnaNakshatraIndex: number;
  lagnaPada: number;
  lagnaNavamsaIndex: number;
  rasiIndex: number; // Moon sign
  nakshatraIndex: number; // Birth star
  nakshatraPada: number;
  sunSignIndex: number;
  planets: PlanetPosition[];
  houses: HouseInfo[];
  dashas: DashaPeriod[];
  currentMahadasha: DashaPeriod;
  currentAntardasha: DashaPeriod;
  currentPratyantardasha: DashaPeriod;
  dosham: ChevvaiDoshamResult;
  calculatedAt: string;
}

export interface ChevvaiDoshamResult {
  hasDoshamFromLagna: boolean;
  hasDoshamFromMoon: boolean;
  hasDoshamFromVenus: boolean;
  isPresent: boolean;
  isCancelled: boolean;
  severity: 'none' | 'mild' | 'moderate' | 'strong';
  marsHouseFromLagna: number;
  marsHouseFromMoon: number;
  marsHouseFromVenus: number;
  cancellationReasons: Array<{ en: string; ta: string }>;
}

export interface TransitSnapshot {
  date: Date;
  ayanamsa: number;
  planets: PlanetPosition[];
  sadeSati: {
    active: boolean;
    phase: 'none' | 'rising' | 'peak' | 'setting' | 'ashtama' | 'kantaka';
    saturnHouseFromMoon: number;
    saturnRasiIndex: number;
    description: { en: string; ta: string };
    remedies: { en: string; ta: string };
  };
  jupiterTransit: {
    houseFromMoon: number;
    houseFromLagna: number;
    rasiIndex: number;
    favorable: boolean;
    summary: { en: string; ta: string };
  };
  rahuKetuTransit: {
    rahuHouseFromMoon: number;
    ketuHouseFromMoon: number;
    rahuRasiIndex: number;
    ketuRasiIndex: number;
    summary: { en: string; ta: string };
  };
}

export type HoroscopePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type HoroscopeCategoryKey =
  | 'career'
  | 'finance'
  | 'love'
  | 'marriage'
  | 'family'
  | 'health'
  | 'education';

export interface HoroscopeCategoryPrediction {
  key: HoroscopeCategoryKey;
  score: number; // 35..96
  trend: 'positive' | 'mixed' | 'cautious';
  text: { en: string; ta: string };
  guidance: { en: string; ta: string };
}

export interface HoroscopeReport {
  period: HoroscopePeriod;
  dateRangeLabel: { en: string; ta: string };
  overallScore: number;
  headline: { en: string; ta: string };
  summary: { en: string; ta: string };
  luckyColor: { en: string; ta: string; hex: string };
  luckyNumber: number;
  luckyDirection: { en: string; ta: string };
  favorableTime: string;
  challengingTime: string;
  categories: HoroscopeCategoryPrediction[];
  aiTip: { en: string; ta: string };
}

export interface PoruthamItem {
  id: string;
  name: { en: string; ta: string };
  status: 'match' | 'partial' | 'mismatch';
  score: number;
  maxScore: number;
  isCritical?: boolean;
  explanation: { en: string; ta: string };
}

export interface GunaMilanItem {
  id: string;
  name: { en: string; ta: string };
  points: number;
  maxPoints: number;
  explanation: { en: string; ta: string };
}

export interface CompatibilityReport {
  bride: BirthChart;
  groom: BirthChart;
  poruthamList: PoruthamItem[];
  poruthamPassed: number;
  poruthamScore: number;
  rajjuCompatible: boolean;
  vedhaiCompatible: boolean;
  gunaList: GunaMilanItem[];
  gunaTotal: number;
  gunaMax: number;
  doshamMatch: {
    compatible: boolean;
    status: 'compatible' | 'neutralized' | 'caution';
    summary: { en: string; ta: string };
  };
  overallScore: number; // 0..100
  verdict: { en: string; ta: string; tone: 'excellent' | 'good' | 'moderate' | 'caution' };
  narrative: { en: string; ta: string };
}

export interface TimeWindow {
  start: string;
  end: string;
}

export interface HoraSlot {
  hourNumber: number;
  planet: PlanetId;
  start: string;
  end: string;
  isDay: boolean;
  quality: 'auspicious' | 'neutral' | 'caution';
}

export type PanchangamSystem = 'thirukanitha' | 'wakya';

export interface GowriSlot {
  slot: number;
  start: string;
  end: string;
  name: { en: string; ta: string };
  quality: 'auspicious' | 'neutral' | 'avoid';
}

export interface PanchangamData {
  date: Date;
  system: PanchangamSystem;
  location: { city: string; country: string; lat: number; lon: number; tz: string };
  vara: { index: number; en: string; ta: string; ruler: PlanetId };
  tithi: {
    index: number;
    number: number;
    paksha: 'shukla' | 'krishna';
    en: string;
    ta: string;
    progressPct: number;
    endTime: string;
  };
  nakshatra: {
    index: number;
    en: string;
    ta: string;
    lord: PlanetId;
    progressPct: number;
    endTime: string;
  };
  yoga: { index: number; en: string; ta: string; auspicious: boolean };
  karana: { index: number; en: string; ta: string };
  tamilMonth: { index: number; en: string; ta: string; day: number };
  tamilYear: { en: string; ta: string };
  sunrise: string;
  sunset: string;
  rahuKalam: TimeWindow;
  yamagandam: TimeWindow;
  gulikai: TimeWindow;
  abhijitMuhurtham: TimeWindow;
  brahmaMuhurtham: TimeWindow;
  nallaNeram: TimeWindow[];
  gowriNallaNeram: GowriSlot[];
  horas: HoraSlot[];
  isAuspiciousDay: boolean;
  dayQualityNote: { en: string; ta: string };
}

export interface MuhurthamDate {
  date: Date;
  tamilDateLabel: string;
  vara: { en: string; ta: string };
  tithi: { en: string; ta: string };
  nakshatra: { en: string; ta: string };
  score: number;
  bestWindow: TimeWindow;
  purposes: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'live-ai' | 'chart-engine';
  topics?: string[];
  flagged?: boolean;
  flagReason?: string;
}

export interface SavedReport {
  id: string;
  type: 'kundli' | 'compatibility' | 'horoscope' | 'ai_chat';
  title: string;
  createdAt: string;
  summary: string;
  data?: unknown;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  provider: 'email' | 'google' | 'demo';
  preferredLanguage: Language;
  chartStyle: ChartStyle;
  subscriptionTier: 'free' | 'gold' | 'pro';
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  rahuKalamAlert: boolean;
  dashaShiftAlert: boolean;
  primaryChart: BirthDetails | null;
  secondaryCharts: BirthDetails[];
}
