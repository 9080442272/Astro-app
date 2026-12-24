import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Coins,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { generateHoroscopeReport } from '@/lib/horoscope';
import { CATEGORY_LABELS, t } from '@/lib/i18n';
import type {
  BirthChart,
  HoroscopeCategoryKey,
  HoroscopePeriod,
  Language,
  TransitSnapshot,
} from '@/types/astrology';

interface HoroscopeViewProps {
  chart: BirthChart;
  transits: TransitSnapshot;
  language: Language;
}

const CATEGORY_ICONS: Record<HoroscopeCategoryKey, React.FC<{ className?: string }>> = {
  career: Briefcase,
  finance: Coins,
  love: Heart,
  marriage: Users,
  family: Home,
  health: HeartPulse,
  education: GraduationCap,
};

export const HoroscopeView: React.FC<HoroscopeViewProps> = ({
  chart,
  transits,
  language,
}) => {
  const [period, setPeriod] = useState<HoroscopePeriod>('daily');
  const report = useMemo(
    () => generateHoroscopeReport(chart, transits, period),
    [chart, transits, period]
  );

  const radarData = report.categories.map((c) => ({
    subject: language === 'ta' ? CATEGORY_LABELS[c.key].ta.split(' ')[0] : CATEGORY_LABELS[c.key].en.split(' ')[0],
    score: c.score,
  }));

  const periods: Array<{ id: HoroscopePeriod; ta: string; en: string }> = [
    { id: 'daily', ta: 'தினசரி', en: 'Daily' },
    { id: 'weekly', ta: 'வாராந்திரம்', en: 'Weekly' },
    { id: 'monthly', ta: 'மாதாந்திரம்', en: 'Monthly' },
    { id: 'yearly', ta: 'வருடாந்திரம்', en: 'Yearly' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
            {t(language, 'தனிப்பயன் ராசி பலன்', 'Personalized Horoscope')}
          </h1>
          <p className="text-xs sm:text-sm text-[#9da3ae]/85 mt-1">
            {language === 'ta' ? report.dateRangeLabel.ta : report.dateRangeLabel.en}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#0c0d10]/80 p-1 border border-white/10">
          {periods.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                period === p.id ? 'bg-[#34d399]/22 text-[#6ee7b7]' : 'text-[#9da3ae] hover:text-[#f7f8f8]'
              }`}
            >
              {language === 'ta' ? p.ta : p.en}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Banner + Radar Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel-gold rounded-3xl p-6 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#34d399]/15 border border-[#34d399]/30 px-3 py-1 text-xs text-[#6ee7b7]">
              <Sparkles className="h-3.5 w-3.5" />
              {t(language, 'கோசாரம் + நடப்பு திசை கணிப்பு', 'Calculated from Gochara & Active Dasha')}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f8f8]">
              {language === 'ta' ? report.headline.ta : report.headline.en}
            </h2>
            <p className="text-sm leading-relaxed text-[#c8ccd4]">
              {language === 'ta' ? report.summary.ta : report.summary.en}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase text-[#9da3ae]/75">{t(language, 'மொத்த மதிப்பு', 'Overall')}</div>
              <div className="font-display text-2xl font-bold gold-gradient-text">{report.overallScore}%</div>
            </div>
            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase text-[#9da3ae]/75">{t(language, 'நிறம்', 'Lucky Color')}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#f7f8f8]">
                <span className="h-3 w-3 rounded-full border border-white/25" style={{ background: report.luckyColor.hex }} />
                <span className="truncate">{language === 'ta' ? report.luckyColor.ta : report.luckyColor.en}</span>
              </div>
            </div>
            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase text-[#9da3ae]/75">{t(language, 'எண்', 'Lucky No.')}</div>
              <div className="font-display text-2xl font-bold text-[#6ee7b7]">{report.luckyNumber}</div>
            </div>
            <div className="glass-subtle rounded-xl p-3">
              <div className="text-[10px] uppercase text-[#9da3ae]/75">{t(language, 'சுப திசை', 'Direction')}</div>
              <div className="mt-1 text-xs font-semibold text-[#f7f8f8]">
                {language === 'ta' ? report.luckyDirection.ta : report.luckyDirection.en}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-5 flex flex-col">
          <div className="text-sm font-semibold text-[#f7f8f8] mb-2">
            {t(language, 'வாழ்க்கை துறை சமநிலை', 'Life Domain Balance')}
          </div>
          <div className="h-[240px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(157,163,174,0.22)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#c8ccd4', fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14161b',
                    border: '1px solid rgba(52,211,153,0.4)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Radar
                  dataKey="score"
                  stroke="#34d399"
                  strokeWidth={2}
                  fill="#34d399"
                  fillOpacity={0.28}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 7 Life Categories */}
      <div className="grid gap-4 md:grid-cols-2">
        {report.categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.key];
          const tone =
            cat.trend === 'positive'
              ? 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
              : cat.trend === 'mixed'
              ? 'text-[#6ee7b7] bg-[#34d399]/15 border-[#34d399]/30'
              : 'text-amber-200 bg-amber-500/15 border-amber-400/30';

          return (
            <div key={cat.key} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34d399]/15 border border-[#34d399]/25 text-[#6ee7b7]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#f7f8f8]">
                    {language === 'ta' ? CATEGORY_LABELS[cat.key].ta : CATEGORY_LABELS[cat.key].en}
                  </h3>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold font-mono ${tone}`}>
                  {cat.score}%
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#34d399] to-[#34d399]"
                  style={{ width: `${cat.score}%` }}
                />
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[#c8ccd4]">
                {language === 'ta' ? cat.text.ta : cat.text.en}
              </p>

              <div className="text-[11px] text-[#6ee7b7]/90 pt-2 border-t border-white/8">
                ✦ {language === 'ta' ? cat.guidance.ta : cat.guidance.en}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
