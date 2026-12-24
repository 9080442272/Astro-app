import React from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  HeartHandshake,
  Orbit,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import { Badge, SpotlightCard } from '@your-username/nila-ui';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type {
  BirthChart,
  HoroscopeReport,
  Language,
  NavSection,
  TransitSnapshot,
} from '@/types/astrology';
import { formatDateShort, formatDegShort } from '@/lib/utils';
import { t } from '@/lib/i18n';

interface DashboardViewProps {
  chart: BirthChart;
  transits: TransitSnapshot;
  dailyHoroscope: HoroscopeReport;
  language: Language;
  isDemo: boolean;
  onNavigate: (section: NavSection) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  chart,
  transits,
  dailyHoroscope,
  language,
  isDemo,
  onNavigate,
}) => {
  const rasi = RASIS[chart.rasiIndex];
  const nak = NAKSHATRAS[chart.nakshatraIndex];
  const lagna = RASIS[chart.lagnaIndex];
  const maha = chart.currentMahadasha;
  const antar = chart.currentAntardasha;

  const strengthData = chart.planets.map((p) => ({
    name: language === 'ta' ? PLANETS[p.id].shortTa : PLANETS[p.id].shortEn,
    fullName: language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en,
    score: p.strengthScore,
    color: PLANETS[p.id].color,
  }));

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Hero Greeting Card (Nila UI SpotlightCard) */}
      <SpotlightCard variant="featured" size="lg" className="relative overflow-hidden rounded-3xl">
        {/* Decorative Zodiac Emblem */}
        <div className="pointer-events-none absolute -right-10 -bottom-14 flex h-56 w-56 items-center justify-center rounded-full border border-[#34d399]/20 bg-[#34d399]/5 text-[110px] text-[#34d399]/15 select-none">
          {rasi.symbol}
        </div>

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34d399]/15 border border-[#34d399]/35 px-3 py-1 text-[11px] font-medium text-[#6ee7b7]">
                <Star className="h-3 w-3" />
                {t(language, 'இன்றைய ஜோதிடச் சுருக்கம்', "Today's Cosmic Snapshot")}
              </span>
              {isDemo && (
                <Badge variant="primary" size="sm">
                  {t(language, 'டெமோ முறை', 'DEMO DATA')}
                </Badge>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
              {t(language, `வணக்கம், ${chart.details.fullName.replace(' (Demo)', '')}`, `Vanakkam, ${chart.details.fullName.replace(' (Demo)', '')}`)}
            </h1>
            <p className="text-sm text-[#c8ccd4] leading-relaxed">
              {language === 'ta' ? dailyHoroscope.summary.ta : dailyHoroscope.summary.en}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#34d399]/45 bg-[#14161b]/85 shadow-inner">
              <span className="text-3xl leading-none" style={{ color: rasi.colorHex }}>
                {rasi.symbol}
              </span>
              <span className="mt-1 text-[10px] font-semibold text-[#6ee7b7]">
                {language === 'ta' ? rasi.ta : rasi.en}
              </span>
            </div>
            <div className="flex h-20 min-w-[100px] flex-col items-center justify-center rounded-2xl border border-[#9da3ae]/25 bg-[#101114]/80 px-3">
              <span className="text-[10px] uppercase tracking-wider text-[#9da3ae]/80">
                {t(language, 'இன்றைய பலம்', 'Daily Score')}
              </span>
              <span className="font-display text-3xl font-bold gold-gradient-text leading-tight">
                {dailyHoroscope.overallScore}%
              </span>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Core Vedic Identity Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="text-[11px] uppercase tracking-wider text-[#9da3ae]/75">
            {t(language, 'ராசி (சந்திரன்)', 'Moon Sign (Rasi)')}
          </div>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="text-2xl" style={{ color: rasi.colorHex }}>{rasi.symbol}</span>
            <div>
              <div className="font-display text-2xl font-semibold text-[#f7f8f8] leading-tight">
                {language === 'ta' ? rasi.ta : rasi.en}
              </div>
              <div className="text-[11px] text-[#9da3ae]/75">
                {t(language, `அதிபதி: ${PLANETS[rasi.lord].ta}`, `Lord: ${rasi.lord}`)}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="text-[11px] uppercase tracking-wider text-[#9da3ae]/75">
            {t(language, 'ஜென்ம நட்சத்திரம்', 'Birth Star (Nakshatra)')}
          </div>
          <div className="mt-2">
            <div className="font-display text-2xl font-semibold text-[#f7f8f8] leading-tight">
              {language === 'ta' ? nak.ta : nak.en}
            </div>
            <div className="text-[11px] text-[#9da3ae]/75 mt-0.5">
              {t(language, `பாதம் ${chart.nakshatraPada} · அதிபதி: ${PLANETS[nak.lord].ta}`, `Pada ${chart.nakshatraPada} · Lord: ${nak.lord}`)}
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="text-[11px] uppercase tracking-wider text-[#9da3ae]/75">
            {t(language, 'லக்னம் (Ascendant)', 'Ascendant (Lagna)')}
          </div>
          <div className="mt-2">
            <div className="font-display text-2xl font-semibold text-[#f7f8f8] leading-tight">
              {language === 'ta' ? lagna.ta : lagna.en}
            </div>
            <div className="text-[11px] text-[#9da3ae]/75 mt-0.5 font-mono">
              {formatDegShort(chart.lagnaDegree)} · D9: {language === 'ta' ? RASIS[chart.lagnaNavamsaIndex].ta : RASIS[chart.lagnaNavamsaIndex].en}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('dasha')}
          className="glass-panel rounded-2xl p-5 text-left hover:border-[#34d399]/45 transition cursor-pointer"
        >
          <div className="text-[11px] uppercase tracking-wider text-[#9da3ae]/75">
            {t(language, 'நடப்பு திசை / புத்தி', 'Active Dasha Period')}
          </div>
          <div className="mt-2">
            <div className="font-display text-2xl font-semibold gold-gradient-text leading-tight">
              {language === 'ta'
                ? `${PLANETS[maha.lord].ta} – ${PLANETS[antar.lord].ta}`
                : `${maha.lord} – ${antar.lord}`}
            </div>
            <div className="text-[11px] text-[#9da3ae]/75 mt-0.5">
              {t(language, `${formatDateShort(antar.end, 'ta')} வரை`, `Until ${formatDateShort(antar.end, 'en')}`)}
            </div>
          </div>
        </button>
      </div>

      {/* Lucky Elements & Daily Timings */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-[#f7f8f8]">
              {t(language, 'இன்றைய பலன் & அதிர்ஷ்டக் குறிப்புகள்', "Today's Horoscope & Lucky Signs")}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('horoscope')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#34d399] hover:underline cursor-pointer"
            >
              {t(language, 'முழுப் பலன்', 'View Full')}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-sm text-[#c8ccd4] leading-relaxed">
            {language === 'ta' ? dailyHoroscope.headline.ta : dailyHoroscope.headline.en}
          </p>

          <div className="grid grid-cols-3 gap-3">
            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#9da3ae]/75">
                {t(language, 'அதிர்ஷ்ட நிறம்', 'Lucky Color')}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className="h-4 w-4 rounded-full border border-white/25 shrink-0"
                  style={{ backgroundColor: dailyHoroscope.luckyColor.hex }}
                />
                <span className="text-xs font-semibold text-[#f7f8f8] truncate">
                  {language === 'ta' ? dailyHoroscope.luckyColor.ta : dailyHoroscope.luckyColor.en}
                </span>
              </div>
            </div>

            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#9da3ae]/75">
                {t(language, 'அதிர்ஷ்ட எண்', 'Lucky Number')}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#6ee7b7] leading-none">
                {dailyHoroscope.luckyNumber}
              </div>
            </div>

            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#9da3ae]/75">
                {t(language, 'சுப திசை', 'Direction')}
              </div>
              <div className="mt-1.5 text-xs font-semibold text-[#f7f8f8]">
                {language === 'ta' ? dailyHoroscope.luckyDirection.ta : dailyHoroscope.luckyDirection.en}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3 flex items-center gap-3">
              <Clock className="h-4 w-4 text-emerald-300 shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/90">
                  {t(language, 'சுப நேரம் (அபிஜித்)', 'Positive Window (Abhijit)')}
                </div>
                <div className="text-xs font-mono font-semibold text-[#f7f8f8]">
                  {dailyHoroscope.favorableTime}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 flex items-center gap-3">
              <Clock className="h-4 w-4 text-amber-300 shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-amber-300/90">
                  {t(language, 'கவன நேரம் (ராகு காலம்)', 'Caution (Rahu Kalam)')}
                </div>
                <div className="text-xs font-mono font-semibold text-[#f7f8f8]">
                  {dailyHoroscope.challengingTime}
                </div>
              </div>
            </div>
          </div>

          {/* Personalized AI Insight Box */}
          <div className="rounded-2xl bg-gradient-to-r from-[#10211b]/80 to-[#0e1715]/80 border border-[#34d399]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6ee7b7]">
                <Sparkles className="h-3.5 w-3.5" />
                {t(language, 'Astro AI தனிப்பயன் அறிவுரை', 'Astro AI Guidance')}
              </div>
              <p className="text-xs text-[#e5e7eb] leading-relaxed">
                {language === 'ta' ? dailyHoroscope.aiTip.ta : dailyHoroscope.aiTip.en}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="gold-button shrink-0 rounded-xl px-3.5 py-2 text-xs cursor-pointer"
            >
              {t(language, 'கேள்வி கேளுங்கள்', 'Ask Astro AI')}
            </button>
          </div>
        </div>

        {/* Planetary Strength Recharts Visualization */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-2xl font-semibold text-[#f7f8f8]">
              {t(language, 'கிரக பலம்', 'Planetary Strength')}
            </h2>
            <span className="text-[11px] text-[#9da3ae]/75">0–100</span>
          </div>
          <div className="h-[220px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={strengthData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#9da3ae', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(157,163,174,0.2)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#7c828d', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(52,211,153,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#14161b',
                    border: '1px solid rgba(52,211,153,0.4)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f7f8f8',
                  }}
                  formatter={(value: number, _name, item) => [
                    `${value} / 100`,
                    (item?.payload as { fullName?: string })?.fullName ?? '',
                  ]}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {strengthData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} fillOpacity={0.88} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-[11px] text-[#9da3ae]/75">
            {t(
              language,
              'ஆட்சி, உச்சம், திக்பலம், வர்கோத்தமம் & அஸ்தமன நிலைகளின் அடிப்படையில்.',
              'Composite index of dignity, house placement, Digbala, Vargottama & combustion.'
            )}
          </div>
        </div>
      </div>

      {/* Current Transits Strip */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#f7f8f8]">
            {t(language, 'இன்றைய கிரக சஞ்சாரம் (கோசாரம்)', 'Current Planetary Positions')}
          </h2>
          <span className={`rounded-full px-3 py-1 text-[11px] font-medium border ${
            transits.sadeSati.active
              ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
          }`}>
            {transits.sadeSati.active
              ? t(language, 'ஏழரை சனி நடப்பில் உள்ளது', 'Sade Sati Active')
              : t(language, 'ஏழரை சனி இல்லை', 'No Sade Sati')}
          </span>
        </div>

        <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {transits.planets.map((p) => (
            <div key={p.id} className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold flex items-center gap-1" style={{ color: PLANETS[p.id].color }}>
                  <span>{PLANETS[p.id].symbol}</span>
                  <span className="truncate">{language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en}</span>
                </div>
                <div className="text-[11px] text-[#c8ccd4] mt-0.5 truncate">
                  {language === 'ta' ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en} · H{p.moonHouse}
                </div>
              </div>
              <span className="text-[10px] font-mono text-[#9da3ae]/75 shrink-0">
                {Math.floor(p.degreeInSign)}°
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Navigation Tiles */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { id: 'kundli' as NavSection, icon: Compass, ta: 'ராசி & நவாம்சம்', en: 'Open My Kundli' },
          { id: 'horoscope' as NavSection, icon: Sun, ta: 'வார/மாத ராசி பலன்', en: 'Horoscope Forecasts' },
          { id: 'match' as NavSection, icon: HeartHandshake, ta: 'திருமணப் பொருத்தம்', en: 'Marriage Match' },
          { id: 'dasha' as NavSection, icon: Orbit, ta: 'திசை & பெயர்ச்சி', en: 'Dasha & Transits' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="glass-panel rounded-2xl p-4 flex items-center justify-between hover:border-[#34d399]/45 transition group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34d399]/15 text-[#6ee7b7]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-[#f7f8f8]">
                  {language === 'ta' ? item.ta : item.en}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-[#9da3ae] group-hover:translate-x-1 transition" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
