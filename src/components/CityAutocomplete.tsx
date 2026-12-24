import React, { useMemo, useRef, useState, useEffect } from 'react';
import { MapPin, Globe2, Clock } from 'lucide-react';
import { searchCities } from '@/data/cities';
import type { CityInfo, Language } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface CityAutocompleteProps {
  value: string;
  country: string;
  timezone: string;
  language: Language;
  onSelect: (city: CityInfo) => void;
  error?: string;
}

export const CityAutocomplete: React.FC<CityAutocompleteProps> = ({
  value,
  country,
  timezone,
  language,
  onSelect,
  error,
}) => {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const results = useMemo(() => searchCities(query), [query]);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#34d399]/80 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={t(language, 'நகரத்தைத் தேடவும் (எ.கா. சென்னை, மதுரை)', 'Search city (e.g., Chennai, Madurai, London)')}
          className="w-full rounded-xl bg-[#0c0d10]/80 border border-[#9da3ae]/20 pl-10 pr-4 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#7c828d]/60 focus:outline-none focus:border-[#34d399]/70 focus:ring-2 focus:ring-[#34d399]/20 transition"
        />
      </div>

      {value && (
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#9da3ae]/80">
          <span className="inline-flex items-center gap-1">
            <Globe2 className="h-3 w-3 text-[#34d399]" />
            {country}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#34d399]" />
            {timezone}
          </span>
        </div>
      )}

      {error && <p className="mt-1 text-xs text-rose-300">{error}</p>}

      {open && (
        <div className="absolute z-40 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-[#14161b] border border-[#34d399]/30 shadow-2xl p-1.5">
          {results.length === 0 ? (
            <div className="px-3 py-3 text-xs text-[#9da3ae]/70 text-center">
              {t(language, 'நகரம் கிடைக்கவில்லை. அருகிலுள்ள நகரத்தைத் தேர்ந்தெடுக்கவும்.', 'No matching city found. Try a nearby major city.')}
            </div>
          ) : (
            results.map((city) => (
              <button
                key={`${city.name}-${city.country}`}
                type="button"
                onClick={() => {
                  setQuery(city.name);
                  onSelect(city);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-[#34d399]/15 transition cursor-pointer"
              >
                <div>
                  <div className="font-medium text-[#f7f8f8]">
                    {language === 'ta' && city.nameTa ? `${city.nameTa} · ${city.name}` : city.name}
                  </div>
                  <div className="text-[11px] text-[#9da3ae]/70">
                    {city.state ? `${city.state}, ` : ''}
                    {city.country}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#34d399]/80 shrink-0">{city.tz}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
