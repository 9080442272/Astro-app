import React, { useState } from 'react';
import { HOUSE_SIGNIFICATIONS, NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type { BirthChart, ChartStyle, Language, PlanetId } from '@/types/astrology';
import { formatDegShort } from '@/lib/utils';
import { t } from '@/lib/i18n';

interface VedicChartGridProps {
  chart: BirthChart;
  style: ChartStyle;
  division: 'D1' | 'D9';
  language: Language;
  title?: string;
  compact?: boolean;
}

// South Indian 4x4 grid mapping: [row, col] -> Rasi index (0=Aries..11=Pisces)
const SOUTH_CELLS: Array<{ rasi: number; row: number; col: number }> = [
  { rasi: 11, row: 0, col: 0 }, { rasi: 0, row: 0, col: 1 }, { rasi: 1, row: 0, col: 2 }, { rasi: 2, row: 0, col: 3 },
  { rasi: 10, row: 1, col: 0 },                                                            { rasi: 3, row: 1, col: 3 },
  { rasi: 9, row: 2, col: 0 },                                                             { rasi: 4, row: 2, col: 3 },
  { rasi: 8, row: 3, col: 0 },  { rasi: 7, row: 3, col: 1 }, { rasi: 6, row: 3, col: 2 }, { rasi: 5, row: 3, col: 3 },
];

// North Indian Diamond chart polygon paths (viewBox 0 0 400 400) for houses 1..12
const NORTH_HOUSE_POLYS: Array<{ house: number; points: string; cx: number; cy: number; rasiX: number; rasiY: number }> = [
  { house: 1, points: '200,0 100,100 200,200 300,100', cx: 200, cy: 96, rasiX: 200, rasiY: 162 },
  { house: 2, points: '0,0 200,0 100,100', cx: 100, cy: 40, rasiX: 100, rasiY: 78 },
  { house: 3, points: '0,0 100,100 0,200', cx: 40, cy: 100, rasiX: 76, rasiY: 104 },
  { house: 4, points: '100,100 0,200 100,300 200,200', cx: 96, cy: 200, rasiX: 162, rasiY: 205 },
  { house: 5, points: '0,200 100,300 0,400', cx: 40, cy: 300, rasiX: 76, rasiY: 304 },
  { house: 6, points: '0,400 100,300 200,400', cx: 100, cy: 360, rasiX: 100, rasiY: 326 },
  { house: 7, points: '200,200 100,300 200,400 300,300', cx: 200, cy: 304, rasiX: 200, rasiY: 244 },
  { house: 8, points: '200,400 300,300 400,400', cx: 300, cy: 360, rasiX: 300, rasiY: 326 },
  { house: 9, points: '300,300 400,200 400,400', cx: 360, cy: 300, rasiX: 324, rasiY: 304 },
  { house: 10, points: '200,200 300,100 400,200 300,300', cx: 304, cy: 200, rasiX: 238, rasiY: 205 },
  { house: 11, points: '400,0 400,200 300,100', cx: 360, cy: 100, rasiX: 324, rasiY: 104 },
  { house: 12, points: '200,0 400,0 300,100', cx: 300, cy: 40, rasiX: 300, rasiY: 78 },
];

export const VedicChartGrid: React.FC<VedicChartGridProps> = ({
  chart,
  style,
  division,
  language,
  title,
  compact = false,
}) => {
  const [selectedRasi, setSelectedRasi] = useState<number | null>(null);
  const lagnaSign = division === 'D1' ? chart.lagnaIndex : chart.lagnaNavamsaIndex;

  const getPlanetsInSign = (rasiIdx: number) =>
    chart.planets.filter((p) => (division === 'D1' ? p.rasiIndex : p.navamsaIndex) === rasiIdx);

  const labelForPlanet = (id: PlanetId, isRetro: boolean) => {
    const short = language === 'ta' ? PLANETS[id].shortTa : PLANETS[id].shortEn;
    return isRetro && id !== 'Rahu' && id !== 'Ketu' ? `${short}(R)` : short;
  };

  const chartLabel =
    title ??
    (division === 'D1'
      ? t(language, 'ராசி (D1)', 'Rasi Chart (D1)')
      : t(language, 'நவாம்சம் (D9)', 'Navamsa (D9)'));

  const selectedHouseNum = selectedRasi !== null ? ((selectedRasi - lagnaSign + 12) % 12) + 1 : null;
  const selectedPlanets = selectedRasi !== null ? getPlanetsInSign(selectedRasi) : [];

  return (
    <div className="space-y-3">
      {style === 'south' ? (
        <div className="relative mx-auto w-full max-w-[460px] aspect-square rounded-2xl border border-[#34d399]/35 bg-[#101114]/90 p-1.5 shadow-[inset_0_0_40px_rgba(52,211,153,0.06)]">
          <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-1">
            {SOUTH_CELLS.map(({ rasi, row, col }) => {
              const occupants = getPlanetsInSign(rasi);
              const isLagna = rasi === lagnaSign;
              const isMoon = division === 'D1' && rasi === chart.rasiIndex;
              const isSelected = selectedRasi === rasi;
              const houseNo = ((rasi - lagnaSign + 12) % 12) + 1;

              return (
                <button
                  key={rasi}
                  type="button"
                  onClick={() => setSelectedRasi(isSelected ? null : rasi)}
                  style={{ gridColumnStart: col + 1, gridRowStart: row + 1 }}
                  className={`relative flex flex-col justify-between rounded-lg p-1.5 text-left transition cursor-pointer border ${
                    isSelected
                      ? 'bg-[#34d399]/22 border-[#34d399] shadow-[0_0_16px_rgba(52,211,153,0.3)]'
                      : isLagna
                      ? 'bg-[#111c18]/95 border-[#34d399]/55 hover:border-[#34d399]'
                      : 'bg-[#14161b]/80 border-[#9da3ae]/18 hover:border-[#9da3ae]/45'
                  }`}
                >
                  {/* Lagna diagonal corner mark */}
                  {isLagna && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#34d399] rounded-tr-lg"
                    />
                  )}

                  <div className="flex items-start justify-between gap-0.5 leading-none">
                    <span className="text-[9px] font-medium text-[#9da3ae]/80 truncate">
                      {language === 'ta' ? RASIS[rasi].ta.slice(0, 4) : RASIS[rasi].en.slice(0, 3)}
                    </span>
                    <span className="text-[9px] font-mono text-[#34d399]/70">{houseNo}</span>
                  </div>

                  <div className="flex flex-wrap gap-1 items-center content-center my-auto py-0.5">
                    {isLagna && (
                      <span className="inline-flex items-center rounded px-1 py-0.5 text-[10px] font-bold bg-[#34d399]/25 text-[#6ee7b7] border border-[#34d399]/45">
                        {language === 'ta' ? 'லக்' : 'Asc'}
                      </span>
                    )}
                    {occupants.map((p) => (
                      <span
                        key={p.id}
                        title={`${PLANETS[p.id].en} ${formatDegShort(p.degreeInSign)}`}
                        className="inline-flex items-center rounded px-1 py-0.5 text-[10px] font-semibold bg-white/6 border border-white/12"
                        style={{ color: PLANETS[p.id].color }}
                      >
                        {labelForPlanet(p.id, p.isRetrograde)}
                      </span>
                    ))}
                    {!isLagna && occupants.length === 0 && (
                      <span className="text-[10px] text-[#9da3ae]/25">—</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[8px] leading-none text-[#9da3ae]/60">
                    <span>{RASIS[rasi].symbol}</span>
                    {isMoon && <span className="text-[#dce4f7] font-semibold">{language === 'ta' ? 'ராசி' : 'Rasi'}</span>}
                  </div>
                </button>
              );
            })}

            {/* Center 2x2 Mandala Box */}
            <div className="col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center rounded-xl border border-[#34d399]/25 bg-[radial-gradient(circle_at_center,rgba(20,30,27,0.75)_0%,rgba(12,13,16,0.92)_100%)] p-3 text-center">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#34d399]/90 font-semibold">
                {division}
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-[#f7f8f8] leading-tight">
                {chartLabel}
              </div>
              {!compact && (
                <>
                  <div className="mt-1.5 text-[11px] text-[#9da3ae]/85 truncate max-w-full">
                    {chart.details.fullName}
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-[10px]">
                    <span className="rounded-full bg-[#34d399]/15 border border-[#34d399]/30 px-2 py-0.5 text-[#6ee7b7]">
                      {t(language, 'லக்னம்', 'Lagna')}: {language === 'ta' ? RASIS[lagnaSign].ta : RASIS[lagnaSign].en}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] text-[#9da3ae]/70">
                    {t(language, 'ராசி', 'Moon')}: {language === 'ta' ? RASIS[chart.rasiIndex].ta : RASIS[chart.rasiIndex].en}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* North Indian Diamond Chart */
        <div className="relative mx-auto w-full max-w-[460px] aspect-square rounded-2xl border border-[#34d399]/35 bg-[#101114]/90 p-2 shadow-[inset_0_0_40px_rgba(52,211,153,0.06)]">
          <svg viewBox="0 0 400 400" className="h-full w-full">
            {NORTH_HOUSE_POLYS.map(({ house, points, cx, cy, rasiX, rasiY }) => {
              const rasiIdx = (lagnaSign + house - 1) % 12;
              const occupants = getPlanetsInSign(rasiIdx);
              const isSelected = selectedRasi === rasiIdx;
              const isLagna = house === 1;

              return (
                <g
                  key={house}
                  onClick={() => setSelectedRasi(isSelected ? null : rasiIdx)}
                  className="cursor-pointer transition-opacity"
                >
                  <polygon
                    points={points}
                    fill={
                      isSelected
                        ? 'rgba(52,211,153,0.24)'
                        : isLagna
                        ? 'rgba(20,30,27,0.72)'
                        : 'rgba(16,17,20,0.78)'
                    }
                    stroke={isSelected ? '#6ee7b7' : 'rgba(52,211,153,0.48)'}
                    strokeWidth={isSelected ? 2 : 1.25}
                  />
                  {/* Rasi Number (1..12) */}
                  <text
                    x={rasiX}
                    y={rasiY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="rgba(52,211,153,0.82)"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {rasiIdx + 1}
                  </text>

                  {/* Planets inside house */}
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Inter, Noto Sans Tamil, sans-serif"
                  >
                    {isLagna && (
                      <tspan x={cx} dy={occupants.length > 0 ? -10 : 0} fill="#6ee7b7" fontSize="11">
                        {language === 'ta' ? 'லக்' : 'Asc'}
                      </tspan>
                    )}
                    {occupants.length > 0 &&
                      occupants.reduce<React.ReactNode[]>((rows, p, idx) => {
                        if (idx % 2 === 0) {
                          const next = occupants[idx + 1];
                          const dy = isLagna && idx === 0 ? 14 : idx === 0 ? -((Math.ceil(occupants.length / 2) - 1) * 7) : 14;
                          rows.push(
                            <tspan key={p.id} x={cx} dy={dy} fill={PLANETS[p.id].color}>
                              {labelForPlanet(p.id, p.isRetrograde)}
                              {next ? `  ${labelForPlanet(next.id, next.isRetrograde)}` : ''}
                            </tspan>
                          );
                        }
                        return rows;
                      }, [])}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute top-2 left-3 text-[10px] uppercase tracking-widest text-[#34d399]/80 font-semibold">
            {division} · {chartLabel}
          </div>
        </div>
      )}

      {/* Interactive Sign / House Inspector */}
      {selectedRasi !== null && selectedHouseNum !== null && !compact && (
        <div className="glass-subtle rounded-xl p-3.5 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{RASIS[selectedRasi].symbol}</span>
              <div>
                <div className="text-sm font-semibold text-[#6ee7b7]">
                  {t(language, `${selectedHouseNum}-ஆம் வீடு · ${RASIS[selectedRasi].ta}`, `House ${selectedHouseNum} · ${RASIS[selectedRasi].en}`)}
                </div>
                <div className="text-xs text-[#9da3ae]/80">
                  {t(language, HOUSE_SIGNIFICATIONS[selectedHouseNum - 1].ta, HOUSE_SIGNIFICATIONS[selectedHouseNum - 1].en)}
                </div>
              </div>
            </div>
            <span className="text-[11px] rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-[#c8ccd4]">
              {t(language, 'அதிபதி', 'Lord')}: {language === 'ta' ? PLANETS[RASIS[selectedRasi].lord].ta : RASIS[selectedRasi].lord}
            </span>
          </div>

          {selectedPlanets.length > 0 ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {selectedPlanets.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg bg-[#0c0d10]/70 border border-white/10 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold" style={{ color: PLANETS[p.id].color }}>
                      {PLANETS[p.id].symbol} {language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en}
                      {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? ' (R)' : ''}
                    </span>
                    <div className="text-[10px] text-[#9da3ae]/75">
                      {language === 'ta' ? NAKSHATRAS[p.nakshatraIndex].ta : NAKSHATRAS[p.nakshatraIndex].en} · P{p.pada}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] text-[#f7f8f8]">
                    {formatDegShort(p.degreeInSign)}
                    <div className="text-[10px] text-[#34d399]/80">{p.strengthScore}/100</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-2.5 text-xs text-[#9da3ae]/70">
              {t(
                language,
                'இந்த ராசியில் கிரகங்கள் இல்லை. இதன் அதிபதியின் நிலையைப் பார்க்கவும்.',
                'No planets occupy this sign. Its strength flows through its ruling lord.'
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
