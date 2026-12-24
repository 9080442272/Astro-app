import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  HeartHandshake,
  Info,
  Share2,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CityAutocomplete } from '@/components/CityAutocomplete';
import { ShareCardModal, type ShareCardPayload } from '@/components/ShareCardModal';
import { NAKSHATRAS, RASIS } from '@/data/vedicConstants';
import { calculateBirthChart } from '@/lib/ephemeris';
import { calculateMarriageCompatibility } from '@/lib/compatibility';
import { DEMO_PARTNER_DETAILS } from '@/services/supabase';
import type { BirthDetails, CityInfo, Language } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface MarriageMatchViewProps {
  primaryBirthDetails: BirthDetails;
  language: Language;
  onSaveReport: (title: string, summary: string) => void;
}

export const MarriageMatchView: React.FC<MarriageMatchViewProps> = ({
  primaryBirthDetails,
  language,
  onSaveReport,
}) => {
  const [bride, setBride] = useState<BirthDetails>(primaryBirthDetails);
  const [groom, setGroom] = useState<BirthDetails>(DEMO_PARTNER_DETAILS);
  const [computed, setComputed] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const report = useMemo(() => {
    if (!computed) return null;
    try {
      const bChart = calculateBirthChart(bride);
      const gChart = calculateBirthChart(groom);
      return calculateMarriageCompatibility(bChart, gChart);
    } catch {
      return null;
    }
  }, [bride, groom, computed]);

  const updatePerson = (
    setter: React.Dispatch<React.SetStateAction<BirthDetails>>,
    patch: Partial<BirthDetails>
  ) => {
    setter((prev) => ({ ...prev, ...patch }));
  };

  const applyCity = (
    setter: React.Dispatch<React.SetStateAction<BirthDetails>>,
    c: CityInfo
  ) => {
    setter((prev) => ({
      ...prev,
      city: c.name,
      country: c.country,
      latitude: c.lat,
      longitude: c.lon,
      timezone: c.tz,
    }));
  };

  const gunaChartData = report
    ? report.gunaList.map((g) => ({
        name: language === 'ta' ? g.name.ta.split(' ')[0] : g.name.en.split(' ')[0],
        points: g.points,
        max: g.maxPoints,
      }))
    : [];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f5f1fa]">
            {t(language, 'திருமணப் பொருத்தம் (10 பொருத்தம்)', 'Marriage Compatibility Match')}
          </h1>
          <p className="text-xs sm:text-sm text-[#b9a1e8]/85 mt-1">
            {t(
              language,
              'தமிழ் தச பொருத்தம், 36 புள்ளி அஷ்டகூட குண மிலான் & செவ்வாய் தோஷ ஆய்வு',
              'Tamil 10 Porutham, 36-point Ashtakoota Guna Milan & Chevvai Dosham analysis'
            )}
          </p>
        </div>
        {report && (
          <div className="flex flex-wrap items-center gap-2 self-start">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#b9a1e8]/30 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#dcd0f6] hover:border-[#D8B45A]/45 transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#D8B45A]" />
              {t(language, 'பகிர்க', 'Share Card')}
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveReport(
                  `${bride.fullName} & ${groom.fullName} — Compatibility`,
                  `${report.poruthamPassed}/10 Porutham · ${report.gunaTotal}/36 Guna Milan · Score ${report.overallScore}%`
                );
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 2600);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8B45A]/35 bg-[#D8B45A]/12 px-4 py-2 text-xs font-medium text-[#f2d98d] hover:bg-[#D8B45A]/20 transition cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              {savedNotice ? t(language, 'சேமிக்கப்பட்டது!', 'Saved!') : t(language, 'அறிக்கையைச் சேமி', 'Save Report')}
            </button>
          </div>
        )}
      </div>

      {/* Two Person Forms */}
      <div className="grid gap-5 lg:grid-cols-2">
        {[
          {
            label: t(language, 'பெண் விவரங்கள் (Bride)', "Bride's Birth Details"),
            data: bride,
            setter: setBride,
            accent: 'text-pink-200',
          },
          {
            label: t(language, 'ஆண் விவரங்கள் (Groom)', "Groom's Birth Details"),
            data: groom,
            setter: setGroom,
            accent: 'text-sky-200',
          },
        ].map((person) => (
          <div key={person.label} className="glass-panel rounded-2xl p-5 space-y-3.5">
            <div className={`font-display text-xl font-semibold ${person.accent}`}>
              {person.label}
            </div>
            <div>
              <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
                {t(language, 'பெயர்', 'Full Name')}
              </label>
              <input
                type="text"
                value={person.data.fullName}
                onChange={(e) => updatePerson(person.setter, { fullName: e.target.value })}
                className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 px-3.5 py-2 text-sm text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
                  {t(language, 'பிறந்த தேதி', 'Date')}
                </label>
                <input
                  type="date"
                  value={person.data.date}
                  onChange={(e) => updatePerson(person.setter, { date: e.target.value })}
                  className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 px-3 py-2 text-xs text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
                  {t(language, 'பிறந்த நேரம்', 'Time')}
                </label>
                <input
                  type="time"
                  value={person.data.time}
                  onChange={(e) => updatePerson(person.setter, { time: e.target.value })}
                  className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 px-3 py-2 text-xs text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
                {t(language, 'பிறந்த இடம்', 'Birthplace')}
              </label>
              <CityAutocomplete
                value={person.data.city}
                country={person.data.country}
                timezone={person.data.timezone}
                language={language}
                onSelect={(c) => applyCity(person.setter, c)}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setComputed(true)}
          className="gold-button inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm cursor-pointer"
        >
          <HeartHandshake className="h-4 w-4" />
          {t(language, 'பொருத்தம் கணிக்க', 'Compare Compatibility')}
        </button>
      </div>

      {report && (
        <div className="space-y-6">
          {/* Score Hero Banner */}
          <div className="glass-panel-gold rounded-3xl p-6 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-3 flex flex-col items-center justify-center text-center">
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-[#D8B45A]/70 bg-[#1a1033]/90 shadow-[0_0_30px_rgba(216,180,90,0.28)]">
                <div>
                  <div className="font-display text-4xl font-bold gold-gradient-text leading-none">
                    {report.overallScore}%
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#b9a1e8] mt-1">
                    {t(language, 'மதிப்பு', 'Match')}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-9 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8f4ff]">
                  {language === 'ta' ? report.verdict.ta : report.verdict.en}
                </h2>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#d6c9ee]">
                {language === 'ta' ? report.narrative.ta : report.narrative.en}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'தமிழ் பொருத்தம்', 'Porutham')}</div>
                  <div className="font-bold text-[#f2d98d] text-sm mt-0.5">{report.poruthamPassed} / 10</div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'குண மிலான்', 'Guna Milan')}</div>
                  <div className="font-bold text-[#f2d98d] text-sm mt-0.5">{report.gunaTotal} / 36</div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'ரஜ்ஜு', 'Rajju')}</div>
                  <div className={`font-bold text-sm mt-0.5 ${report.rajjuCompatible ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {report.rajjuCompatible ? t(language, 'உண்டு', 'Match') : t(language, 'இல்லை', 'Review')}
                  </div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'செவ்வாய் தோஷம்', 'Dosham')}</div>
                  <div className={`font-bold text-sm mt-0.5 ${report.doshamMatch.compatible ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {report.doshamMatch.compatible ? t(language, 'சமநிலை', 'Aligned') : t(language, 'கவனம்', 'Caution')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rasi & Nakshatra Comparison Strip */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: t(language, 'பெண்', 'Bride'), c: report.bride },
              { label: t(language, 'ஆண்', 'Groom'), c: report.groom },
            ].map(({ label, c }) => (
              <div key={label} className="glass-panel rounded-2xl p-4 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[#b9a1e8]/75">{label} · {c.details.fullName}</div>
                  <div className="text-sm font-semibold text-[#f5f1fa] mt-0.5">
                    {language === 'ta' ? RASIS[c.rasiIndex].ta : RASIS[c.rasiIndex].en} · {language === 'ta' ? NAKSHATRAS[c.nakshatraIndex].ta : NAKSHATRAS[c.nakshatraIndex].en} (P{c.nakshatraPada})
                  </div>
                </div>
                <span className="text-2xl">{RASIS[c.rasiIndex].symbol}</span>
              </div>
            ))}
          </div>

          {/* 10 Tamil Porutham Grid */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-4">
              {t(language, 'தச பொருத்தம் (10 Tamil Poruthams)', '10 Tamil Porutham Breakdown')}
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {report.poruthamList.map((item) => {
                const Icon =
                  item.status === 'match'
                    ? CheckCircle2
                    : item.status === 'partial'
                    ? AlertTriangle
                    : XCircle;
                const tone =
                  item.status === 'match'
                    ? 'text-emerald-300'
                    : item.status === 'partial'
                    ? 'text-amber-300'
                    : 'text-rose-300';

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      item.isCritical
                        ? 'bg-[#2a1848]/60 border-[#D8B45A]/30'
                        : 'bg-[#0e1026]/55 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#f5f1fa]">
                        <Icon className={`h-4 w-4 ${tone} shrink-0`} />
                        <span>{language === 'ta' ? item.name.ta : item.name.en}</span>
                        {item.isCritical && (
                          <span className="rounded bg-[#D8B45A]/20 px-1.5 py-0.5 text-[9px] text-[#f2d98d]">
                            {t(language, 'முக்கியம்', 'Key')}
                          </span>
                        )}
                      </div>
                      <span className={`text-[11px] font-semibold ${tone}`}>
                        {item.status === 'match'
                          ? t(language, 'உண்டு', 'Match')
                          : item.status === 'partial'
                          ? t(language, 'மத்திமம்', 'Partial')
                          : t(language, 'இல்லை', 'No Match')}
                      </span>
                    </div>
                    <p className="text-xs text-[#cfc2ea] leading-relaxed">
                      {language === 'ta' ? item.explanation.ta : item.explanation.en}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 36-Point Guna Milan Chart & Chevvai Dosham */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 lg:col-span-7">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-2xl font-semibold text-[#f5f1fa]">
                  {t(language, 'அஷ்டகூட குண மிலான் (36 புள்ளிகள்)', 'Ashtakoota Guna Milan (36 pts)')}
                </h3>
                <span className="font-mono text-sm font-bold text-[#f2d98d]">
                  {report.gunaTotal} / 36
                </span>
              </div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gunaChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: '#c6b7e2', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9c8db8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#181232',
                        border: '1px solid rgba(216,180,90,0.4)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="max" fill="rgba(185,161,232,0.18)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="points" fill="#D8B45A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 lg:col-span-5 space-y-3 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-2">
                  {t(language, 'செவ்வாய் / மங்கள தோஷ ஆய்வு', 'Chevvai / Manglik Analysis')}
                </h3>
                <p className="text-xs leading-relaxed text-[#d6c9ee]">
                  {language === 'ta' ? report.doshamMatch.summary.ta : report.doshamMatch.summary.en}
                </p>
              </div>

              <div className="rounded-xl bg-[#0e1026]/70 border border-white/10 p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#b9a1e8]">{bride.fullName}</span>
                  <span className={report.bride.dosham.isPresent ? 'text-amber-300 font-semibold' : 'text-emerald-300'}>
                    {report.bride.dosham.isPresent ? t(language, 'தோஷம் உண்டு', 'Active') : t(language, 'தோஷம் இல்லை', 'Clear')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#b9a1e8]">{groom.fullName}</span>
                  <span className={report.groom.dosham.isPresent ? 'text-amber-300 font-semibold' : 'text-emerald-300'}>
                    {report.groom.dosham.isPresent ? t(language, 'தோஷம் உண்டு', 'Active') : t(language, 'தோஷம் இல்லை', 'Clear')}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#B9A1E8]/10 border border-[#B9A1E8]/25 p-3 flex items-start gap-2 text-[11px] text-[#dcd0f6]">
                <Info className="h-4 w-4 text-[#D8B45A] shrink-0 mt-0.5" />
                <span>
                  {t(
                    language,
                    'ஜோதிடம் திருமண வெற்றியை உறுதியளிக்க முடியாது. அன்பு, நம்பிக்கை மற்றும் பரஸ்பர புரிதலே மிக முக்கியமானவை.',
                    'Astrology cannot guarantee marriage outcomes. Mutual respect, trust, and communication remain the true foundation of lasting harmony.'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {shareOpen && report && (
        <ShareCardModal
          language={language}
          onClose={() => setShareOpen(false)}
          payload={{
            kind: 'compatibility',
            title: `${bride.fullName.split(' ')[0]} & ${groom.fullName.split(' ')[0]}`,
            subtitle: `${RASIS[report.bride.rasiIndex].en} × ${RASIS[report.groom.rasiIndex].en}`,
            symbol: '♥',
            badge: 'Marriage Compatibility Snapshot',
            primaryStatLabel: 'Overall Match Score',
            primaryStatValue: `${report.overallScore}%`,
            rows: [
              { label: 'Tamil Porutham', value: `${report.poruthamPassed} / 10 full` },
              { label: 'Ashtakoota Guna Milan', value: `${report.gunaTotal} / 36 pts` },
              { label: 'Rajju Porutham', value: report.rajjuCompatible ? 'Matched' : 'Needs Review' },
              { label: 'Vedhai Porutham', value: report.vedhaiCompatible ? 'Clear' : 'Review' },
              { label: 'Chevvai / Manglik', value: report.doshamMatch.compatible ? 'Aligned' : 'Caution' },
            ],
            footerNote: 'Astrology cannot guarantee marriage outcomes; mutual respect matters most.',
            copyText: `AstroGlow Marriage Compatibility:\n${bride.fullName} (${RASIS[report.bride.rasiIndex].en}) & ${groom.fullName} (${RASIS[report.groom.rasiIndex].en})\nScore: ${report.overallScore}% | ${report.poruthamPassed}/10 Porutham | ${report.gunaTotal}/36 Guna Milan`,
          } satisfies ShareCardPayload}
        />
      )}
    </div>
  );
};
