import React, { useState } from 'react';
import { BookmarkCheck, Download, Edit3, Share2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { VedicChartGrid } from '@/components/VedicChartGrid';
import { ShareCardModal, type ShareCardPayload } from '@/components/ShareCardModal';
import { HOUSE_SIGNIFICATIONS, NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type { BirthChart, ChartStyle, Language } from '@/types/astrology';
import { formatDateShort, formatDeg } from '@/lib/utils';
import { DIGNITY_LABELS, t } from '@/lib/i18n';

interface KundliViewProps {
  chart: BirthChart;
  chartStyle: ChartStyle;
  language: Language;
  onChangeStyle: (style: ChartStyle) => void;
  onEditBirthDetails: () => void;
  onSaveReport: (title: string, summary: string) => void;
}

export const KundliView: React.FC<KundliViewProps> = ({
  chart,
  chartStyle,
  language,
  onChangeStyle,
  onEditBirthDetails,
  onSaveReport,
}) => {
  const [division, setDivision] = useState<'D1' | 'D9' | 'both'>('both');
  const [savedNotice, setSavedNotice] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const sharePayload: ShareCardPayload = {
    kind: 'kundli',
    title: chart.details.fullName.replace(' (Demo)', ''),
    subtitle: `${chart.details.date} · ${chart.details.city}, ${chart.details.country}`,
    symbol: RASIS[chart.rasiIndex].symbol,
    badge: 'Vedic Birth Chart Snapshot',
    primaryStatLabel: 'Moon Sign (Rasi)',
    primaryStatValue: `${RASIS[chart.rasiIndex].en} · ${NAKSHATRAS[chart.nakshatraIndex].en}`,
    rows: [
      { label: 'Lagna (Ascendant)', value: `${RASIS[chart.lagnaIndex].en} ${chart.lagnaDegree.toFixed(1)}°` },
      { label: 'Birth Star & Pada', value: `${NAKSHATRAS[chart.nakshatraIndex].en} · P${chart.nakshatraPada}` },
      { label: 'Navamsa Lagna (D9)', value: RASIS[chart.lagnaNavamsaIndex].en },
      { label: 'Current Mahadasha', value: `${chart.currentMahadasha.lord} Dasha` },
      { label: 'Current Antardasha', value: `${chart.currentAntardasha.lord} Bhukti` },
    ],
    footerNote: 'Traditional Vedic interpretation for reflection & cultural guidance.',
    copyText: `My Vedic Birth Chart on AstroGlow:\nRasi: ${RASIS[chart.rasiIndex].en}\nNakshatra: ${NAKSHATRAS[chart.nakshatraIndex].en} (Pada ${chart.nakshatraPada})\nLagna: ${RASIS[chart.lagnaIndex].en}\nActive Dasha: ${chart.currentMahadasha.lord} – ${chart.currentAntardasha.lord}`,
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSave = () => {
    onSaveReport(
      `${chart.details.fullName} — Kundli (${RASIS[chart.rasiIndex].en})`,
      `Lagna: ${RASIS[chart.lagnaIndex].en} · Rasi: ${RASIS[chart.rasiIndex].en} · Nakshatra: ${NAKSHATRAS[chart.nakshatraIndex].en} Pada ${chart.nakshatraPada}`
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <div className="space-y-6 animate-fade-in-up print-dark-text">
      {/* Header Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f5f1fa]">
            {t(language, 'என் ஜாதகம் (Kundli)', 'My Vedic Birth Chart (Kundli)')}
          </h1>
          <p className="text-xs sm:text-sm text-[#b9a1e8]/85 mt-1">
            {chart.details.fullName} · {chart.details.date} · {chart.details.time} · {chart.details.city}, {chart.details.country} (Lahiri {chart.ayanamsa.toFixed(2)}°)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={onEditBirthDetails}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#f5f1fa] hover:border-[#D8B45A]/45 transition cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#D8B45A]" />
            {t(language, 'விவரத்தை மாற்று', 'Edit Birth')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#b9a1e8]/30 bg-white/5 px-3 py-2 text-xs font-medium text-[#dcd0f6] hover:border-[#D8B45A]/45 transition cursor-pointer"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-[#D8B45A]" />
            {savedNotice ? t(language, 'சேமிக்கப்பட்டது!', 'Saved!') : t(language, 'சேமி', 'Save Report')}
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#b9a1e8]/30 bg-white/5 px-3 py-2 text-xs font-medium text-[#dcd0f6] hover:border-[#D8B45A]/45 transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5 text-[#D8B45A]" />
            {t(language, 'பகிர்க', 'Share Card')}
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="gold-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t(language, 'PDF பதிவிறக்கம்', 'Download PDF')}
          </button>
        </div>
      </div>

      {/* Format & Division Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="inline-flex rounded-xl bg-[#0e1026]/80 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => onChangeStyle('south')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              chartStyle === 'south' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
            }`}
          >
            {t(language, 'தென்னிந்திய கட்டம்', 'South Indian')}
          </button>
          <button
            type="button"
            onClick={() => onChangeStyle('north')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              chartStyle === 'north' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
            }`}
          >
            {t(language, 'வடஇந்திய கட்டம்', 'North Indian')}
          </button>
        </div>

        <div className="inline-flex rounded-xl bg-[#0e1026]/80 p-1 border border-white/10">
          {([
            { id: 'both', ta: 'D1 + D9', en: 'D1 + D9' },
            { id: 'D1', ta: 'ராசி (D1)', en: 'Rasi (D1)' },
            { id: 'D9', ta: 'நவாம்சம் (D9)', en: 'Navamsa (D9)' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDivision(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                division === item.id ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {language === 'ta' ? item.ta : item.en}
            </button>
          ))}
        </div>
      </div>

      {/* Print-only Header Banner */}
      <div className="hidden print-only border-b border-gray-300 pb-3 mb-4">
        <h2 className="text-xl font-bold">AstroGlow — Vedic Kundli Report</h2>
        <p className="text-xs">
          {chart.details.fullName} | DOB: {chart.details.date} {chart.details.time} | {chart.details.city}, {chart.details.country} ({chart.details.timezone}) | Generated {formatDateShort(new Date(), 'en')}
        </p>
      </div>

      {/* Interactive Charts */}
      <div className={`grid gap-6 ${division === 'both' ? 'lg:grid-cols-2' : 'max-w-xl mx-auto'}`}>
        {(division === 'both' || division === 'D1') && (
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <VedicChartGrid chart={chart} style={chartStyle} division="D1" language={language} />
          </div>
        )}
        {(division === 'both' || division === 'D9') && (
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <VedicChartGrid chart={chart} style={chartStyle} division="D9" language={language} />
          </div>
        )}
      </div>

      {/* Key Ascendant & Chevvai Dosham Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-display text-xl font-semibold text-[#f5f1fa] mb-3">
            {t(language, 'லக்னம் & அடிப்படை விவரம்', 'Ascendant & Core Attributes')}
          </h3>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'லக்னம்', 'Lagna')}</dt>
              <dd className="font-semibold text-[#f2d98d] mt-0.5">
                {language === 'ta' ? RASIS[chart.lagnaIndex].ta : RASIS[chart.lagnaIndex].en} ({formatDeg(chart.lagnaDegree)})
              </dd>
            </div>
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'லக்ன நட்சத்திரம்', 'Lagna Star')}</dt>
              <dd className="font-semibold text-[#f5f1fa] mt-0.5">
                {language === 'ta' ? NAKSHATRAS[chart.lagnaNakshatraIndex].ta : NAKSHATRAS[chart.lagnaNakshatraIndex].en} · P{chart.lagnaPada}
              </dd>
            </div>
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'ராசி (சந்திரன்)', 'Moon Sign (Rasi)')}</dt>
              <dd className="font-semibold text-[#f5f1fa] mt-0.5">
                {language === 'ta' ? RASIS[chart.rasiIndex].ta : RASIS[chart.rasiIndex].en}
              </dd>
            </div>
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'பிறந்த நட்சத்திரம்', 'Birth Nakshatra')}</dt>
              <dd className="font-semibold text-[#f5f1fa] mt-0.5">
                {language === 'ta' ? NAKSHATRAS[chart.nakshatraIndex].ta : NAKSHATRAS[chart.nakshatraIndex].en} · P{chart.nakshatraPada}
              </dd>
            </div>
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'சூரிய ராசி', 'Sun Sign (Sidereal)')}</dt>
              <dd className="font-semibold text-[#f5f1fa] mt-0.5">
                {language === 'ta' ? RASIS[chart.sunSignIndex].ta : RASIS[chart.sunSignIndex].en}
              </dd>
            </div>
            <div>
              <dt className="text-[#b9a1e8]/75">{t(language, 'நவாம்ச லக்னம்', 'Navamsa Lagna')}</dt>
              <dd className="font-semibold text-[#f5f1fa] mt-0.5">
                {language === 'ta' ? RASIS[chart.lagnaNavamsaIndex].ta : RASIS[chart.lagnaNavamsaIndex].en}
              </dd>
            </div>
          </dl>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-xl font-semibold text-[#f5f1fa]">
              {t(language, 'செவ்வாய் / மங்கள தோஷ ஆய்வு', 'Chevvai / Manglik Dosham')}
            </h3>
            {chart.dosham.isPresent ? (
              <ShieldAlert className="h-5 w-5 text-amber-300" />
            ) : (
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#d6c9ee]">
            {chart.dosham.isPresent
              ? t(
                  language,
                  `செவ்வாய் தோஷம் காணப்படுகிறது (தீவிரம்: ${chart.dosham.severity}). லக்னத்திற்கு ${chart.dosham.marsHouseFromLagna}-ஆம் வீடு, சந்திரனுக்கு ${chart.dosham.marsHouseFromMoon}-ஆம் வீடு, சுக்கிரனுக்கு ${chart.dosham.marsHouseFromVenus}-ஆம் வீடு.`,
                  `Active Chevvai / Manglik Dosham detected (${chart.dosham.severity}). Mars occupies house ${chart.dosham.marsHouseFromLagna} from Lagna, ${chart.dosham.marsHouseFromMoon} from Moon, and ${chart.dosham.marsHouseFromVenus} from Venus.`
                )
              : chart.dosham.isCancelled
              ? t(
                  language,
                  'செவ்வாய் தோஷ அமைப்பு இருந்தாலும் பாரம்பரிய விதிகளின்படி அது நிவர்த்தியாகிறது.',
                  'Classical cancellation rules neutralize the Mars placement in this chart.'
                )
              : t(
                  language,
                  `செவ்வாய் தோஷம் இல்லை. செவ்வாய் லக்னத்திற்கு ${chart.dosham.marsHouseFromLagna}-ஆம் வீட்டிலும், ராசிக்கு ${chart.dosham.marsHouseFromMoon}-ஆம் வீட்டிலும் உள்ளார்.`,
                  `No active Chevvai / Manglik Dosham. Mars sits in house ${chart.dosham.marsHouseFromLagna} from Lagna and ${chart.dosham.marsHouseFromMoon} from Moon.`
                )}
          </p>
          {chart.dosham.cancellationReasons.length > 0 && (
            <ul className="mt-2.5 space-y-1 text-[11px] text-emerald-200/90">
              {chart.dosham.cancellationReasons.map((r, i) => (
                <li key={i}>• {language === 'ta' ? r.ta : r.en}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Planetary Positions Table */}
      <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
        <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-4">
          {t(language, 'கிரக நிலைகள் & வலிமை', 'Planetary Positions & Strength')}
        </h3>
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#b9a1e8]/75">
              <th className="py-2.5 pr-3">{t(language, 'கிரகம்', 'Planet')}</th>
              <th className="py-2.5 pr-3">{t(language, 'ராசி (D1)', 'Rasi (D1)')}</th>
              <th className="py-2.5 pr-3">{t(language, 'பாகை', 'Degree')}</th>
              <th className="py-2.5 pr-3">{t(language, 'நட்சத்திரம் & பாதம்', 'Nakshatra & Pada')}</th>
              <th className="py-2.5 pr-3">{t(language, 'பாவம்', 'House')}</th>
              <th className="py-2.5 pr-3">{t(language, 'நவாம்சம் (D9)', 'D9 Sign')}</th>
              <th className="py-2.5 pr-3">{t(language, 'நிலை', 'Dignity')}</th>
              <th className="py-2.5 text-right">{t(language, 'வலிமை', 'Strength')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {chart.planets.map((p) => {
              const dig = DIGNITY_LABELS[p.dignity];
              return (
                <tr key={p.id} className="hover:bg-white/[0.03] transition">
                  <td className="py-3 pr-3 font-semibold" style={{ color: PLANETS[p.id].color }}>
                    <span className="mr-1.5">{PLANETS[p.id].symbol}</span>
                    {language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en}
                    {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' && (
                      <span className="ml-1.5 rounded bg-purple-500/20 px-1 py-0.5 text-[9px] text-purple-200">R</span>
                    )}
                    {p.isCombust && (
                      <span className="ml-1 rounded bg-orange-500/20 px-1 py-0.5 text-[9px] text-orange-200">C</span>
                    )}
                    {p.isVargottama && (
                      <span className="ml-1 rounded bg-[#D8B45A]/20 px-1 py-0.5 text-[9px] text-[#f2d98d]">V</span>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-[#f5f1fa]">
                    {language === 'ta' ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en}
                  </td>
                  <td className="py-3 pr-3 font-mono text-[#dcd0f6]">{formatDeg(p.degreeInSign)}</td>
                  <td className="py-3 pr-3 text-[#d4c6ee]">
                    {language === 'ta' ? NAKSHATRAS[p.nakshatraIndex].ta : NAKSHATRAS[p.nakshatraIndex].en} · {p.pada}
                  </td>
                  <td className="py-3 pr-3 font-mono text-[#f2d98d]">{p.house}</td>
                  <td className="py-3 pr-3 text-[#cfc2ea]">
                    {language === 'ta' ? RASIS[p.navamsaIndex].ta : RASIS[p.navamsaIndex].en}
                  </td>
                  <td className="py-3 pr-3">
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${dig.tone}`}>
                      {language === 'ta' ? dig.ta : dig.en}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${p.strengthScore}%`,
                            background: p.strengthScore >= 70 ? '#D8B45A' : p.strengthScore >= 50 ? '#B9A1E8' : '#e06c65',
                          }}
                        />
                      </div>
                      <span className="font-mono w-6 text-right text-[#f5f1fa]">{p.strengthScore}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 12 Houses Grid */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-4">
          {t(language, '12 பாவங்கள் (Houses)', '12 Bhavas (Whole-Sign Houses)')}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {chart.houses.map((h) => (
            <div key={h.number} className="glass-subtle rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#f2d98d]">
                  {t(language, `${h.number}-ஆம் வீடு`, `House ${h.number}`)}
                </span>
                <span className="text-[11px] text-[#b9a1e8]">
                  {language === 'ta' ? RASIS[h.rasiIndex].ta : RASIS[h.rasiIndex].en}
                </span>
              </div>
              <div className="text-[11px] text-[#d4c6ee]">
                {language === 'ta' ? HOUSE_SIGNIFICATIONS[h.number - 1].shortTa : HOUSE_SIGNIFICATIONS[h.number - 1].shortEn}
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/8 text-[10px]">
                <span className="text-[#b9a1e8]/75">
                  {t(language, 'அதிபதி', 'Lord')}: {language === 'ta' ? PLANETS[h.lord].ta : h.lord}
                </span>
                <span className="text-[#f5f1fa] font-medium">
                  {h.planets.length > 0
                    ? h.planets.map((id) => (language === 'ta' ? PLANETS[id].shortTa : PLANETS[id].shortEn)).join(', ')
                    : '—'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {shareOpen && (
        <ShareCardModal payload={sharePayload} language={language} onClose={() => setShareOpen(false)} />
      )}
    </div>
  );
};
