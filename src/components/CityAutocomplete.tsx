import React, { useEffect, useRef, useState } from 'react';
import { Clock, Globe2, Loader2, LocateFixed, MapPin, SlidersHorizontal } from 'lucide-react';
import { searchCities } from '@/data/cities';
import { detectCurrentLocation, searchLocationsWorldwide } from '@/lib/location';
import type { CityInfo, Language } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface CityAutocompleteProps {
  value: string;
  country: string;
  timezone: string;
  latitude?: number;
  longitude?: number;
  language: Language;
  onSelect: (city: CityInfo) => void;
  error?: string;
}

export const CityAutocomplete: React.FC<CityAutocompleteProps> = ({
  value,
  country,
  timezone,
  latitude,
  longitude,
  language,
  onSelect,
  error,
}) => {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<CityInfo[]>(() => searchCities(value));
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<'local' | 'live'>('local');
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [manualLat, setManualLat] = useState(String(latitude ?? ''));
  const [manualLon, setManualLon] = useState(String(longitude ?? ''));
  const [manualTz, setManualTz] = useState(timezone || 'Asia/Kolkata');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    if (latitude !== undefined) setManualLat(String(latitude));
    if (longitude !== undefined) setManualLon(String(longitude));
    if (timezone) setManualTz(timezone);
  }, [latitude, longitude, timezone]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Debounced live worldwide geocoding search
  useEffect(() => {
    if (!open) return;
    const immediate = searchCities(query);
    setResults(immediate);
    setSource('local');

    if (query.trim().length < 2) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await searchLocationsWorldwide(query, controller.signal);
      if (!controller.signal.aborted) {
        setResults(res.results);
        setSource(res.source);
        setLoading(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const handleUseCurrentLocation = async () => {
    setGpsError('');
    setLocating(true);
    try {
      const city = await detectCurrentLocation();
      setQuery(city.name);
      onSelect(city);
      setOpen(false);
    } catch (err) {
      setGpsError(
        err instanceof Error
          ? err.message
          : t(language, 'இருப்பிடத்தைக் கண்டறிய முடியவில்லை.', 'Could not access your current location.')
      );
    } finally {
      setLocating(false);
    }
  };

  const applyManualCoords = () => {
    const lat = Number(manualLat);
    const lon = Number(manualLon);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
      setGpsError(t(language, 'சரியான அட்சரேகை/தீர்க்கரேகையை உள்ளிடவும்.', 'Enter valid latitude (-90..90) and longitude (-180..180).'));
      return;
    }
    setGpsError('');
    onSelect({
      name: query.trim() || value || 'Custom Location',
      country: country || 'Custom',
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
      tz: manualTz.trim() || 'UTC',
    });
    setShowManual(false);
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#34d399]/80 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setGpsError('');
            }}
            placeholder={t(language, 'எந்த நகரம் / ஊரையும் தேடவும்...', 'Search any city, town, or village worldwide...')}
            className="w-full rounded-xl bg-[#0c0d10]/85 border border-[#9da3ae]/20 pl-10 pr-9 py-2.5 text-sm text-[#f7f8f8] placeholder:text-[#7c828d]/75 focus:outline-none focus:border-[#34d399]/70 focus:ring-2 focus:ring-[#34d399]/20 transition"
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#34d399] animate-spin" />
          )}
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          title={t(language, 'தற்போதைய GPS இருப்பிடம்', 'Use current GPS location')}
          className="inline-flex items-center justify-center rounded-xl border border-[#9da3ae]/20 bg-[#101114]/90 px-3 text-xs text-[#c8ccd4] hover:border-[#34d399]/50 hover:text-[#6ee7b7] transition cursor-pointer disabled:opacity-50 shrink-0"
        >
          {locating ? <Loader2 className="h-4 w-4 animate-spin text-[#34d399]" /> : <LocateFixed className="h-4 w-4 text-[#34d399]" />}
        </button>

        <button
          type="button"
          onClick={() => setShowManual((v) => !v)}
          title={t(language, 'துல்லியமான Lat/Lon அமைப்பு', 'Manual coordinates & timezone')}
          className="inline-flex items-center justify-center rounded-xl border border-[#9da3ae]/20 bg-[#101114]/90 px-3 text-xs text-[#9da3ae] hover:border-[#34d399]/50 hover:text-[#f7f8f8] transition cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {value && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9da3ae]">
          <span className="inline-flex items-center gap-1">
            <Globe2 className="h-3 w-3 text-[#34d399]" />
            {country}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#34d399]" />
            {timezone}
          </span>
          {latitude !== undefined && longitude !== undefined && (
            <span className="font-mono text-[10px] text-[#7c828d]">
              {latitude.toFixed(2)}°, {longitude.toFixed(2)}°
            </span>
          )}
        </div>
      )}

      {(error || gpsError) && <p className="text-xs text-rose-300">{error || gpsError}</p>}

      {showManual && (
        <div className="rounded-xl bg-[#101114] border border-[#34d399]/25 p-3 space-y-2.5 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-[#9da3ae] mb-0.5">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                className="w-full rounded-lg bg-[#0c0d10] border border-white/12 px-2 py-1.5 font-mono text-[11px] text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/60"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9da3ae] mb-0.5">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={manualLon}
                onChange={(e) => setManualLon(e.target.value)}
                className="w-full rounded-lg bg-[#0c0d10] border border-white/12 px-2 py-1.5 font-mono text-[11px] text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/60"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9da3ae] mb-0.5">Timezone</label>
              <input
                type="text"
                value={manualTz}
                onChange={(e) => setManualTz(e.target.value)}
                placeholder="Asia/Kolkata"
                className="w-full rounded-lg bg-[#0c0d10] border border-white/12 px-2 py-1.5 font-mono text-[11px] text-[#f7f8f8] focus:outline-none focus:border-[#34d399]/60"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowManual(false)}
              className="rounded-lg px-2.5 py-1 text-[11px] text-[#9da3ae] hover:text-[#f7f8f8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applyManualCoords}
              className="gold-button rounded-lg px-3 py-1 text-[11px] cursor-pointer"
            >
              Apply Coordinates
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="absolute z-40 mt-1 w-full max-h-64 overflow-y-auto rounded-xl bg-[#14161b] border border-[#34d399]/30 shadow-2xl p-1.5">
          <div className="flex items-center justify-between px-2.5 py-1 text-[10px] text-[#7c828d] border-b border-white/6 mb-1">
            <span>
              {source === 'live'
                ? 'Live worldwide search (Open-Meteo Geocoding)'
                : 'Popular cities (type 2+ letters for global search)'}
            </span>
            {loading && <span className="text-[#34d399]">Searching…</span>}
          </div>

          {results.length === 0 ? (
            <div className="px-3 py-3 text-xs text-[#9da3ae]/80 text-center">
              {loading
                ? 'Searching worldwide cities…'
                : t(language, 'நகரம் கிடைக்கவில்லை. GPS அல்லது Lat/Lon பொத்தானைப் பயன்படுத்தவும்.', 'No matching city found. Try GPS or manual Lat/Lon button.')}
            </div>
          ) : (
            results.map((city, idx) => (
              <button
                key={`${city.name}-${city.state ?? ''}-${city.country}-${idx}`}
                type="button"
                onClick={() => {
                  setQuery(city.name);
                  onSelect(city);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-[#34d399]/14 transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#f7f8f8] truncate">
                    {language === 'ta' && city.nameTa ? `${city.nameTa} · ${city.name}` : city.name}
                  </div>
                  <div className="text-[11px] text-[#9da3ae]/80 truncate">
                    {city.state ? `${city.state}, ` : ''}
                    {city.country} · <span className="font-mono text-[10px]">{city.lat.toFixed(2)}, {city.lon.toFixed(2)}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#6ee7b7]/90 shrink-0">{city.tz}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
