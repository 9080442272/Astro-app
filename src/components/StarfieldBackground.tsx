import React, { useMemo } from 'react';

export const StarfieldBackground: React.FC = () => {
  const stars = useMemo(() => {
    const list: Array<{ cx: number; cy: number; r: number; o: number; delay: number }> = [];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 80; i++) {
      list.push({
        cx: Math.round(rand() * 1440),
        cy: Math.round(rand() * 900),
        r: Number((0.5 + rand() * 1.25).toFixed(2)),
        o: Number((0.12 + rand() * 0.42).toFixed(2)),
        delay: Number((rand() * 6).toFixed(1)),
      });
    }
    return list;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 no-print" aria-hidden="true">
      {/* Nila UI subtle SVG fractal noise texture */}
      <div className="absolute inset-0 bg-noise opacity-60" />

      {/* Emerald Mint ambient atmospheric glows */}
      <div
        className="absolute -top-40 left-1/4 h-[520px] w-[620px] rounded-full blur-[150px] animate-pulse-aura"
        style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.11) 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full blur-[140px]"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)' }}
      />

      {/* Crisp minimal starfield */}
      <svg className="absolute inset-0 h-full w-full opacity-75" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {stars.map((s, idx) => (
          <circle
            key={idx}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill={idx % 8 === 0 ? '#6ee7b7' : '#e5e7eb'}
            opacity={s.o}
          >
            {idx % 6 === 0 && (
              <animate
                attributeName="opacity"
                values={`${s.o};${Math.max(0.06, s.o * 0.25)};${s.o}`}
                dur={`${3.8 + (s.delay % 3)}s`}
                begin={`${s.delay}s`}
                repeatCount="indefinite"
              />
            )}
          </circle>
        ))}
      </svg>
    </div>
  );
};
