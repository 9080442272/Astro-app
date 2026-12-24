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
import {
  calculateCompatibilityFromRasiStar,
  calculateMarriageCompatibility,
  type RasiStarInput,
} from '@/lib/compatibility';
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
  const [matchMode, setMatchMode] = useState<'birth' | 'rasi'>('birth');
  const [bride, setBride] = useState<BirthDetails>(primaryBirthDetails);
  const [groom, setGroom] = useState<BirthDetails>(DEMO_PARTNER_DETAILS);
  const [brideRasiStar, setBrideRasiStar] = useState<RasiStarInput>(() => {
    try {
      const c = calculateBirthChart(primaryBirthDetails);
      return {
        fullName: primaryBirthDetails.fullName,
        rasiIndex: c.rasiIndex,
        nakshatraIndex: c.nakshatraIndex,
        pada: c.nakshatraPada,
        hasDosham: c.dosham.isPresent,
      };
    } catch {
      return { fullName: primaryBirthDetails.fullName, rasiIndex: 1, nakshatraIndex: 3, pada: 1, hasDosham: false };
    }
  });
  const [groomRasiStar, setGroomRasiStar] = useState<RasiStarInput>(() => {
    try {
      const c = calculateBirthChart(DEMO_PARTNER_DETAILS);
      return {
        fullName: DEMO_PARTNER_DETAILS.fullName,
        rasiIndex: c.rasiIndex,
        nakshatraIndex: c.nakshatraIndex,
        pada: c.nakshatraPada,
        hasDosham: c.dosham.isPresent,
      };
    } catch {
      return { fullName: DEMO_PARTNER_DETAILS.fullName, rasiIndex: 3, nakshatraIndex: 7, pada: 2, hasDosham: false };
    }
  });
  const [computed, setComputed] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const brideCalc = useMemo(() => {
    try {
      return calculateBirthChart(bride);
    } catch {
      return null;
    }
  }, [bride]);

  const groomCalc = useMemo(() => {
    try {
      return calculateBirthChart(groom);
    } catch {
      return null;
    }
  }, [groom]);

  const report = useMemo(() => {
    if (!computed) return null;
    try {
      if (matchMode === 'rasi') {
        return calculateCompatibilityFromRasiStar(brideRasiStar, groomRasiStar);
      }
      if (!brideCalc || !groomCalc) return null;
      return calculateMarriageCompatibility(brideCalc, groomCalc);
    } catch {
      return null;
    }
  }, [matchMode, brideRasiStar, groomRasiStar, brideCalc, groomCalc, computed]);

  const switchMode = (next: 'birth' | 'rasi') => {
    if (next === 'rasi' && matchMode === 'birth') {
      if (brideCalc) {
        setBrideRasiStar({
          fullName: bride.fullName,
          rasiIndex: brideCalc.rasiIndex,
          nakshatraIndex: brideCalc.nakshatraIndex,
          pada: brideCalc.nakshatraPada,
          hasDosham: brideCalc.dosham.isPresent,
        });
      }
      if (groomCalc) {
        setGroomRasiStar({
          fullName: groom.fullName,
          rasiIndex: groomCalc.rasiIndex,
          nakshatraIndex: groomCalc.nakshatraIndex,
          pada: groomCalc.nakshatraPada,
          hasDosham: groomCalc.dosham.isPresent,
        });
      }
    }
    setMatchMode(next);
  };

  // Authentic Vedic mapping: derive Rasi from Nakshatra + Pada (9 padas per sign)
  const rasiForStarPada = (nakIdx: number, pada: number) =>
    Math.floor((nakIdx * 4 + (pada - 1)) / 9) % 12;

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
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
            {t(language, 'திருமணப் பொருத்தம் (10 பொருத்தம்)', 'Marriage Compatibility Match')}
          </h1>
          <p className="text-xs sm:text-sm text-[#9da3ae]/85 mt-1">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#9da3ae]/30 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#c8ccd4] hover:border-[#34d399]/45 transition cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#34d399]" />
              {t(language, 'பகிர்க', 'Share Card')}
            </button>
            <button
              type="button"
              onClick={() => {
                const bName = matchMode === 'rasi' ? brideRasiStar.fullName : bride.fullName;
                const gName = matchMode === 'rasi' ? groomRasiStar.fullName : groom.fullName;
                onSaveReport(
                  `${bName} & ${gName} — Compatibility`,
                  `${report.poruthamPassed}/10 Porutham · ${report.gunaTotal}/36 Guna Milan · Score ${report.overallScore}%`
                );
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 2600);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#34d399]/35 bg-[#34d399]/12 px-4 py-2 text-xs font-medium text-[#6ee7b7] hover:bg-[#34d399]/20 transition cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              {savedNotice ? t(language, 'சேமிக்கப்பட்டது!', 'Saved!') : t(language, 'அறிக்கையைச் சேமி', 'Save Report')}
            </button>
          </div>
        )}
      </div>

      {/* Input Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#0c0d10]/85 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => switchMode('birth')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition cursor-pointer ${
              matchMode === 'birth' ? 'bg-[#34d399]/22 text-[#6ee7b7]' : 'text-[#9da3ae] hover:text-[#f7f8f8]'
            }`}
          >
            {t(language, 'பிறப்பு விவரம் மூலம்', 'By Birth Details')}
          </button>
          <button
            type="button"
            onClick={() => switchMode('rasi')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition cursor-pointer ${
              matchMode === 'rasi' ? 'bg-[#34d399]/22 text-[#6ee7b7]' : 'text-[#9da3ae] hover:text-[#f7f8f8]'
            }`}
          >
            {t(language, 'ராசி & நட்சத்திரம் மூலம்', 'By Rasi & Star')}
          </button>
        </div>
        <span className="text-[11px] text-[#9da3ae]/80">
          {matchMode === 'rasi'
            ? t(language, 'பிறந்த நேரம் தெரியாதவர்களுக்கு எளிய முறை', 'No exact birth time needed — select Rasi & Nakshatra directly')
            : t(language, 'ராசி & நட்சத்திரம் தானாக கணிக்கப்படும்', 'Rasi & Star auto-calculate below each birthplace')}
        </span>
      </div>

      {/* Two Person Forms */}
      <div className="grid gap-5 lg:grid-cols-2">
        {[
          {
            label: t(language, 'பெண் விவரங்கள் (Bride)', "Bride's Details"),
            data: bride,
            setter: setBride,
            calc: brideCalc,
            rs: brideRasiStar,
            setRs: setBrideRasiStar,
            accent: 'text-pink-200',
          },
          {
            label: t(language, 'ஆண் விவரங்கள் (Groom)', "Groom's Details"),
            data: groom,
            setter: setGroom,
            calc: groomCalc,
            rs: groomRasiStar,
            setRs: setGroomRasiStar,
            accent: 'text-sky-200',
          },
        ].map((person) => (
          <div key={person.label} className="glass-panel rounded-2xl p-5 space-y-3.5">
            <div className={`font-display text-xl font-semibold ${person.accent}`}>
              {person.label}
            </div>
            <div>
              <label className="block text-[11px] text-[#9da3ae]/80 mb-1">
                {t(language, 'பெயர்', 'Full Name')}
              </label>
              <input
                type="text"
                value={matchMode === 'rasi' ? person.rs.fullName : person.data.fullName}
                onChange={(e) => {
                  if (matchMode === 'rasi') {
                    person.setRs((prev) => ({ ...prev, fullName: e.target.value }));
                  } else {
                    updatePerson(person.setter, { fullName: e.target.value });
                  }
                }}
                className="w-full rounded-xl bg-[#0c0d10]/80 border border-[#9da3ae]/20 px-3.5 py-2 text-sm text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70"
              />
            </div>

            {matchMode === 'birth' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#9da3ae]/80 mb-1">
                      {t(language, 'பிறந்த தேதி', 'Date')}
                    </label>
                    <input
                      type="date"
                      value={person.data.date}
                      onChange={(e) => updatePerson(person.setter, { date: e.target.value })}
                      className="w-full rounded-xl bg-[#0c0d10]/80 border border-[#9da3ae]/20 px-3 py-2 text-xs text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9da3ae]/80 mb-1">
                      {t(language, 'பிறந்த நேரம்', 'Time')}
                    </label>
                    <input
                      type="time"
                      value={person.data.time}
                      onChange={(e) => updatePerson(person.setter, { time: e.target.value })}
                      className="w-full rounded-xl bg-[#0c0d10]/80 border border-[#9da3ae]/20 px-3 py-2 text-xs text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[#9da3ae]/80 mb-1">
                    {t(language, 'பிறந்த இடம்', 'Birthplace')}
                  </label>
                  <CityAutocomplete
                    value={person.data.city}
                    country={person.data.country}
                    timezone={person.data.timezone}
                    latitude={person.data.latitude}
                    longitude={person.data.longitude}
                    language={language}
                    onSelect={(c) => applyCity(person.setter, c)}
                  />
                </div>

                {/* Live Calculated Rasi & Star Section */}
                {person.calc && (
                  <div className="rounded-xl bg-[#0c0d10]/70 border border-[#34d399]/22 p-3 mt-1">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#34d399] font-semibold mb-1.5">
                      <span>{t(language, 'ராசி & நட்சத்திரம் (கணிக்கப்பட்டது)', 'Rasi & Star (Auto-Calculated)')}</span>
                      <button
                        type="button"
                        onClick={() => switchMode('rasi')}
                        className="text-[#9da3ae] hover:text-[#6ee7b7] underline underline-offset-2 normal-case font-normal cursor-pointer"
                      >
                        {t(language, 'நேரடியாக மாற்று', 'Edit manually')}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <div className="text-[10px] text-[#7c828d]">{t(language, 'ராசி', 'Rasi')}</div>
                        <div className="font-semibold text-[#f7f8f8] truncate">
                          {RASIS[person.calc.rasiIndex].symbol} {language === 'ta' ? RASIS[person.calc.rasiIndex].ta : RASIS[person.calc.rasiIndex].en}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#7c828d]">{t(language, 'நட்சத்திரம்', 'Star')}</div>
                        <div className="font-semibold text-[#f7f8f8] truncate">
                          {language === 'ta' ? NAKSHATRAS[person.calc.nakshatraIndex].ta : NAKSHATRAS[person.calc.nakshatraIndex].en}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#7c828d]">{t(language, 'பாதம்', 'Pada')}</div>
                        <div className="font-semibold text-[#6ee7b7]">Pada {person.calc.nakshatraPada}</div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Direct Rasi & Star (Nakshatra) Input Section */
              <div className="space-y-3 rounded-xl bg-[#0c0d10]/70 border border-[#34d399]/22 p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-[#34d399] font-semibold">
                  {t(language, 'ராசி & நட்சத்திர விவரங்கள்', 'Rasi & Star (Nakshatra) Details')}
                </div>

                <div>
                  <label className="block text-[11px] text-[#9da3ae] mb-1">
                    {t(language, 'ஜென்ம நட்சத்திரம் (Birth Star)', 'Birth Star (Nakshatra)')}
                  </label>
                  <select
                    value={person.rs.nakshatraIndex}
                    onChange={(e) => {
                      const nakIdx = Number(e.target.value);
                      person.setRs((prev) => ({
                        ...prev,
                        nakshatraIndex: nakIdx,
                        rasiIndex: rasiForStarPada(nakIdx, prev.pada),
                      }));
                    }}
                    className="w-full rounded-xl bg-[#101114] border border-white/15 px-3 py-2 text-xs text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70 cursor-pointer"
                  >
                    {NAKSHATRAS.map((n) => (
                      <option key={n.index} value={n.index} className="bg-[#101114]">
                        {language === 'ta' ? `${n.ta} (${n.en})` : `${n.en} (${n.ta})`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#9da3ae] mb-1">
                      {t(language, 'பாதம் (Pada)', 'Pada')}
                    </label>
                    <select
                      value={person.rs.pada}
                      onChange={(e) => {
                        const pada = Number(e.target.value);
                        person.setRs((prev) => ({
                          ...prev,
                          pada,
                          rasiIndex: rasiForStarPada(prev.nakshatraIndex, pada),
                        }));
                      }}
                      className="w-full rounded-xl bg-[#101114] border border-white/15 px-3 py-2 text-xs text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70 cursor-pointer"
                    >
                      {[1, 2, 3, 4].map((p) => (
                        <option key={p} value={p} className="bg-[#101114]">
                          Pada {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#9da3ae] mb-1">
                      {t(language, 'ராசி (Moon Sign)', 'Rasi (Moon Sign)')}
                    </label>
                    <select
                      value={person.rs.rasiIndex}
                      onChange={(e) =>
                        person.setRs((prev) => ({ ...prev, rasiIndex: Number(e.target.value) }))
                      }
                      className="w-full rounded-xl bg-[#101114] border border-white/15 px-3 py-2 text-xs text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/70 cursor-pointer"
                    >
                      {RASIS.map((r) => (
                        <option key={r.index} value={r.index} className="bg-[#101114]">
                          {r.symbol} {language === 'ta' ? `${r.ta} (${r.en})` : r.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] border border-white/10 px-3 py-2 text-xs text-[#c8ccd4] cursor-pointer">
                  <span>{t(language, 'செவ்வாய் / மங்கள தோஷம் உள்ளதா?', 'Has Chevvai / Manglik Dosham?')}</span>
                  <input
                    type="checkbox"
                    checked={person.rs.hasDosham}
                    onChange={(e) =>
                      person.setRs((prev) => ({ ...prev, hasDosham: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#34d399] cursor-pointer"
                  />
                </label>
              </div>
            )}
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
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-[#34d399]/70 bg-[#14161b]/90 shadow-[0_0_30px_rgba(52,211,153,0.28)]">
                <div>
                  <div className="font-display text-4xl font-bold gold-gradient-text leading-none">
                    {report.overallScore}%
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9da3ae] mt-1">
                    {t(language, 'மதிப்பு', 'Match')}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-9 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f8f8]">
                  {language === 'ta' ? report.verdict.ta : report.verdict.en}
                </h2>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#c8ccd4]">
                {language === 'ta' ? report.narrative.ta : report.narrative.en}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#9da3ae]/75">{t(language, 'தமிழ் பொருத்தம்', 'Porutham')}</div>
                  <div className="font-bold text-[#6ee7b7] text-sm mt-0.5">{report.poruthamPassed} / 10</div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#9da3ae]/75">{t(language, 'குண மிலான்', 'Guna Milan')}</div>
                  <div className="font-bold text-[#6ee7b7] text-sm mt-0.5">{report.gunaTotal} / 36</div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#9da3ae]/75">{t(language, 'ரஜ்ஜு', 'Rajju')}</div>
                  <div className={`font-bold text-sm mt-0.5 ${report.rajjuCompatible ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {report.rajjuCompatible ? t(language, 'உண்டு', 'Match') : t(language, 'இல்லை', 'Review')}
                  </div>
                </div>
                <div className="glass-subtle rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] text-[#9da3ae]/75">{t(language, 'செவ்வாய் தோஷம்', 'Dosham')}</div>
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
                  <div className="text-[#9da3ae]/75">{label} · {c.details.fullName}</div>
                  <div className="text-sm font-semibold text-[#f7f8f8] mt-0.5">
                    {language === 'ta' ? RASIS[c.rasiIndex].ta : RASIS[c.rasiIndex].en} · {language === 'ta' ? NAKSHATRAS[c.nakshatraIndex].ta : NAKSHATRAS[c.nakshatraIndex].en} (P{c.nakshatraPada})
                  </div>
                </div>
                <span className="text-2xl">{RASIS[c.rasiIndex].symbol}</span>
              </div>
            ))}
          </div>

          {/* 10 Tamil Porutham Grid */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-2xl font-semibold text-[#f7f8f8] mb-4">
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
                        ? 'bg-[#111c18]/60 border-[#34d399]/30'
                        : 'bg-[#0c0d10]/55 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#f7f8f8]">
                        <Icon className={`h-4 w-4 ${tone} shrink-0`} />
                        <span>{language === 'ta' ? item.name.ta : item.name.en}</span>
                        {item.isCritical && (
                          <span className="rounded bg-[#34d399]/20 px-1.5 py-0.5 text-[9px] text-[#6ee7b7]">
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
                    <p className="text-xs text-[#9da3ae] leading-relaxed">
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
                <h3 className="font-display text-2xl font-semibold text-[#f7f8f8]">
                  {t(language, 'அஷ்டகூட குண மிலான் (36 புள்ளிகள்)', 'Ashtakoota Guna Milan (36 pts)')}
                </h3>
                <span className="font-mono text-sm font-bold text-[#6ee7b7]">
                  {report.gunaTotal} / 36
                </span>
              </div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gunaChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: '#9da3ae', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#7c828d', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14161b',
                        border: '1px solid rgba(52,211,153,0.4)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="max" fill="rgba(157,163,174,0.18)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="points" fill="#34d399" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 lg:col-span-5 space-y-3 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#f7f8f8] mb-2">
                  {t(language, 'செவ்வாய் / மங்கள தோஷ ஆய்வு', 'Chevvai / Manglik Analysis')}
                </h3>
                <p className="text-xs leading-relaxed text-[#c8ccd4]">
                  {language === 'ta' ? report.doshamMatch.summary.ta : report.doshamMatch.summary.en}
                </p>
              </div>

              <div className="rounded-xl bg-[#0c0d10]/70 border border-white/10 p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#9da3ae]">{bride.fullName}</span>
                  <span className={report.bride.dosham.isPresent ? 'text-amber-300 font-semibold' : 'text-emerald-300'}>
                    {report.bride.dosham.isPresent ? t(language, 'தோஷம் உண்டு', 'Active') : t(language, 'தோஷம் இல்லை', 'Clear')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9da3ae]">{groom.fullName}</span>
                  <span className={report.groom.dosham.isPresent ? 'text-amber-300 font-semibold' : 'text-emerald-300'}>
                    {report.groom.dosham.isPresent ? t(language, 'தோஷம் உண்டு', 'Active') : t(language, 'தோஷம் இல்லை', 'Clear')}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#34d399]/10 border border-[#34d399]/25 p-3 flex items-start gap-2 text-[11px] text-[#c8ccd4]">
                <Info className="h-4 w-4 text-[#34d399] shrink-0 mt-0.5" />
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
            title: `${(matchMode === 'rasi' ? brideRasiStar.fullName : bride.fullName).split(' ')[0]} & ${(matchMode === 'rasi' ? groomRasiStar.fullName : groom.fullName).split(' ')[0]}`,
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
