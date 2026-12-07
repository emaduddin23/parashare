import React, { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed, MapPin, X } from 'lucide-react';
import {
  reverseGeocodeArea,
  searchBangladeshAreas,
  type LocationResult,
} from '../utils/locationApi';

interface AreaAutocompleteProps {
  value: string;
  placeholder?: string;
  onSelect: (location: LocationResult) => void;
  onClear?: () => void;
  allowClear?: boolean;
  className?: string;
}

export const AreaAutocomplete: React.FC<AreaAutocompleteProps> = ({
  value,
  placeholder = 'Search any area in Bangladesh (e.g., Banasree, Mirpur...)',
  onSelect,
  onClear,
  allowClear = false,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open || inputValue.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const list = await searchBangladeshAreas(inputValue);
        setResults(list);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [inputValue, open]);

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocodeArea(pos.coords.latitude, pos.coords.longitude);
          setInputValue(loc.name);
          onSelect(loc);
          setOpen(false);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-emerald-600" />
        <input
          type="text"
          value={inputValue}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setInputValue(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-8 pr-14 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {allowClear && inputValue && onClear && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setResults([]);
                onClear();
              }}
              title="Clear area filter"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            title="Use current GPS location"
            className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
          >
            {locating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LocateFixed className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {open && (loading || results.length > 0) && (
        <div className="hc-card absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {loading ? (
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
              Searching areas across Bangladesh...
            </div>
          ) : (
            results.map((loc, idx) => (
              <button
                key={`${loc.lat}-${loc.lon}-${idx}`}
                type="button"
                onClick={() => {
                  setInputValue(loc.name);
                  setOpen(false);
                  onSelect(loc);
                }}
                className="flex w-full flex-col rounded-lg px-2.5 py-2 text-left hover:bg-emerald-50"
              >
                <span className="text-xs font-bold text-slate-900">{loc.name}</span>
                <span className="line-clamp-1 text-[10px] text-slate-500">{loc.displayName}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
