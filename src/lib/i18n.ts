import type { Language, NavSection } from '@/types/astrology';

export function t(lang: Language, ta: string, en: string): string {
  return lang === 'ta' ? ta : en;
}

export const NAV_ITEMS: Array<{
  id: NavSection;
  ta: string;
  en: string;
  icon: string;
}> = [
  { id: 'home', ta: 'முகப்பு', en: 'Home', icon: 'LayoutDashboard' },
  { id: 'kundli', ta: 'என் ஜாதகம்', en: 'My Kundli', icon: 'Compass' },
  { id: 'horoscope', ta: 'ராசி பலன்', en: 'Horoscope', icon: 'Sun' },
  { id: 'match', ta: 'திருமணப் பொருத்தம்', en: 'Marriage Match', icon: 'HeartHandshake' },
  { id: 'dasha', ta: 'திசை & பெயர்ச்சி', en: 'Dasha & Transit', icon: 'Orbit' },
  { id: 'panchangam', ta: 'பஞ்சாங்கம்', en: 'Panchangam', icon: 'CalendarDays' },
  { id: 'ai', ta: 'Astro AI', en: 'Astro AI', icon: 'Sparkles' },
  { id: 'profile', ta: 'என் கணக்கு', en: 'My Profile', icon: 'UserCircle2' },
];

export const DIGNITY_LABELS: Record<string, { ta: string; en: string; tone: string }> = {
  exalted: { ta: 'உச்சம்', en: 'Exalted', tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30' },
  moolatrikona: { ta: 'மூலத்திரிகோணம்', en: 'Moolatrikona', tone: 'text-[#6ee7b7] bg-[#34d399]/15 border-[#34d399]/35' },
  own: { ta: 'ஆட்சி', en: 'Own Sign', tone: 'text-amber-200 bg-amber-500/15 border-amber-400/30' },
  friendly: { ta: 'நட்பு', en: 'Friendly', tone: 'text-sky-200 bg-sky-500/15 border-sky-400/25' },
  neutral: { ta: 'சமம்', en: 'Neutral', tone: 'text-[#c8ccd4] bg-white/5 border-white/15' },
  enemy: { ta: 'பகை', en: 'Enemy', tone: 'text-orange-200 bg-orange-500/15 border-orange-400/25' },
  debilitated: { ta: 'நீசம்', en: 'Debilitated', tone: 'text-rose-200 bg-rose-500/15 border-rose-400/30' },
};

export const CATEGORY_LABELS: Record<string, { ta: string; en: string }> = {
  career: { ta: 'தொழில் & பணி', en: 'Career' },
  finance: { ta: 'நிதி & செல்வம்', en: 'Finance' },
  love: { ta: 'காதல் & உறவு', en: 'Love & Relationships' },
  marriage: { ta: 'திருமணம்', en: 'Marriage' },
  family: { ta: 'குடும்பம்', en: 'Family' },
  health: { ta: 'ஆரோக்கியம்', en: 'Health & Wellness' },
  education: { ta: 'கல்வி', en: 'Education' },
};
