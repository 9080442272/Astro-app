import React, { useMemo } from 'react';

export const StarfieldBackground: React.FC = () => {
  const stars = useMemo(() => {
    // Deterministic starfield so renders never jump
    const list: Array<{ cx: number; cy: number; r: number; o: number; delay: number }> = [];
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 88; i++) {
      list.push({
        cx: Math.round(rand() * 1440),
        cy: Math.round(rand() * 900),
        r: Number((0.55 + rand() * 1.45).toFixed(2)),
        o: Number((0.2 + rand() * 0.65).toFixed(2)),
        delay: Number((rand() * 6).toFixed(1)),
      });
    }
    return list;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 no-print" aria-hidden="true">
      {/* Subtle Nebula Glows */}
      <div
        className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full blur-[130px] animate-pulse-aura"
        style={{ background: 'radial-gradient(circle, rgba(114,66,196,0.28) 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/4 -right-32 h-[480px] w-[480px] rounded-full blur-[140px]"
        style={{ background: 'radial-gradient(circle, rgba(216,180,90,0.12) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-[-120px] left-1/3 h-[420px] w-[620px] rounded-full blur-[140px]"
        style={{ background: 'radial-gradient(circle, rgba(36,54,122,0.34) 0%, transparent 70%)' }}
      />

      {/* Crisp SVG Starfield */}
      <svg className="absolute inset-0 h-full w-full opacity-80" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {stars.map((s, idx) => (
          <circle
            key={idx}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill={idx % 9 === 0 ? '#f2d98d' : idx % 5 === 0 ? '#d8c9f7' : '#ffffff'}
            opacity={s.o}
          >
            {idx % 6 === 0 && (
              <animate
                attributeName="opacity"
                values={`${s.o};${Math.max(0.1, s.o * 0.25)};${s.o}`}
                dur={`${3.5 + (s.delay % 3)}s`}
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
