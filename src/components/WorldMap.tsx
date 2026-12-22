"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useEffect, useMemo, useRef, useState } from "react";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import { MapSearchOverlay } from "@/components/MapSearchOverlay";
import type { SearchItem } from "@/lib/search-index";
import mapAggregates from "@/data/map-aggregates.json";

type TooltipState =
  | { kind: "institute"; name: string; city: string; country: string; count?: number; x: number; y: number }
  | { kind: "conference"; name: string; city: string; country: string; startDate: string; endDate: string; isLive?: boolean; x: number; y: number }
  | null;

const INITIAL_ZOOM = 1;
const INITIAL_CENTER: [number, number] = [10, 25];
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

// Natural Earth uses English display names that differ from ours for a few
// top countries. Only map the differences — all others fall through.
const COUNTRY_ALIAS: Record<string, string> = {
  USA: "United States of America",
  UK: "United Kingdom",
  Russia: "Russia",
  "South Korea": "South Korea",
  UAE: "United Arab Emirates",
  "Hong Kong": "Hong Kong S.A.R.",
  Czechia: "Czech Rep.",
};

const PER_INSTITUTE = mapAggregates.perInstitute as Record<string, number>;
const BY_COUNTRY_RAW = mapAggregates.byCountry as Record<string, number>;

// Build the choropleth lookup: naturalEarthCountryName → researcher count.
const COUNTRY_COUNTS: Record<string, number> = {};
for (const [k, v] of Object.entries(BY_COUNTRY_RAW)) {
  const neName = COUNTRY_ALIAS[k] ?? k;
  COUNTRY_COUNTS[neName] = v;
}
// Max for log-scale normalization
const MAX_COUNTRY = Math.max(1, ...Object.values(COUNTRY_COUNTS));
const LOG_MAX = Math.log10(MAX_COUNTRY + 1);

// Light-mode choropleth: pale → saturated zinc (not emerald — the emerald
// is reserved for dots so dots pop against any background shade).
// Returns a Tailwind-free fill string suitable for the SVG fill attr.
function countryFill(name: string, dark: boolean): string {
  const n = COUNTRY_COUNTS[name] || 0;
  if (n === 0) return dark ? "#27272a" : "#e4e4e7"; // zinc-800 / zinc-200
  const t = Math.log10(n + 1) / LOG_MAX; // 0..1
  if (dark) {
    // zinc-800 (#27272a) → zinc-600 (#52525b) based on t
    const light = Math.round(39 + (82 - 39) * t);
    return `rgb(${light},${light},${light + 3})`;
  }
  // zinc-200 (#e4e4e7) → zinc-400 (#a1a1aa) based on t
  const light = Math.round(228 - (228 - 161) * t);
  return `rgb(${light},${light},${light + 3})`;
}

// Institute dot radius: log-scaled by researcher count. No cap (log keeps
// the top from running away). Range ~4× — big enough to signal magnitude,
// small enough to avoid occluding neighbors.
// Concrete radii:
//   n=0  → 2.5   n=1   → 3.3   n=10 → 5.2
//   n=100 → 7.7  n=500 → 9.5   n=1000 → 10.3
const BASE_INSTITUTE_R = 2.5;
function instituteRadius(slug: string, zoom: number) {
  const n = PER_INSTITUTE[slug] || 0;
  const r = BASE_INSTITUTE_R + Math.log10(n + 1) * 2.6;
  return r / zoom;
}

function confRadius(zoom: number) {
  return 4.5 / zoom;
}

// Live if today is in [startDate, endDate] inclusive. Computed client-side.
function isLiveToday(startISO: string, endISO: string, now: number): boolean {
  const start = new Date(startISO + "T00:00:00Z").getTime();
  const end = new Date(endISO + "T23:59:59Z").getTime();
  return now >= start && now <= end;
}

export function WorldMap({ searchIndex }: { searchIndex?: SearchItem[] } = {}) {
  const [tooltip, setTooltip] = useState<TooltipState>(null);
  const [position, setPosition] = useState<{ zoom: number; coordinates: [number, number] }>({
    zoom: INITIAL_ZOOM,
    coordinates: INITIAL_CENTER,
  });
  const [isDark, setIsDark] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Detect dark mode (we use the class-based strategy). Fires on mount + whenever
  // the <html> class list changes.
  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  // Defer Date.now() to after hydration (Next 16 cacheComponents rule).
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 60 * 60 * 1000);
    return () => clearInterval(i);
  }, []);

  // Sort institutes so biggest renders ON TOP (overlapping dots show the
  // biggest; smaller ones peek around the edges). Tiny perf cost (220
  // entries).
  const sortedInstitutes = useMemo(
    () =>
      INSTITUTES
        .filter((i) => i.lat !== 0 || i.lng !== 0)
        .slice()
        .sort((a, b) => (PER_INSTITUTE[a.slug] || 0) - (PER_INSTITUTE[b.slug] || 0)),
    []
  );

  const sortedConferences = useMemo(
    () => UPCOMING_CONFERENCES.filter((c) => c.lat !== 0 || c.lng !== 0),
    []
  );

  // Count live conferences for the legend
  const liveCount = useMemo(() => {
    if (now === null) return 0;
    return sortedConferences.filter((c) => isLiveToday(c.startDate, c.endDate, now)).length;
  }, [sortedConferences, now]);

  const zoomIn = () => setPosition((p) => ({ ...p, zoom: Math.min(MAX_ZOOM, p.zoom * 1.5) }));
  const zoomOut = () => setPosition((p) => ({ ...p, zoom: Math.max(MIN_ZOOM, p.zoom / 1.5) }));
  const reset = () => setPosition({ zoom: INITIAL_ZOOM, coordinates: INITIAL_CENTER });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) e.preventDefault();
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div className="relative w-full">
      {searchIndex && <MapSearchOverlay index={searchIndex} />}

      <div
        ref={containerRef}
        className="map-ocean relative w-full overflow-hidden touch-pan-y select-none pt-14 pb-10 sm:pt-0 sm:pb-0"
      >
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 220, center: [10, 25] }}
        width={1400}
        height={520}
        style={{ width: "100%", height: "auto" }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          filterZoomEvent={(event) => {
            if (event.type === "wheel") return (event as WheelEvent).ctrlKey;
            return !(event as MouseEvent).button;
          }}
          onMoveEnd={({ zoom, coordinates }) => {
            if (zoom === undefined || coordinates === undefined) return;
            setPosition({ zoom, coordinates: coordinates as [number, number] });
          }}
        >
          <Geographies geography="/world-110m.json">
            {({ geographies }) =>
              geographies.map((geo) => {
                const name = geo.properties?.name as string | undefined;
                const fill = name ? countryFill(name, isDark) : (isDark ? "#27272a" : "#e4e4e7");
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    className="geo-shape"
                    fill={fill}
                    stroke={isDark ? "#0a0a0a" : "#ffffff"}
                    strokeWidth={0.4}
                  />
                );
              })
            }
          </Geographies>

          {sortedInstitutes.map((i) => {
            const r = instituteRadius(i.slug, position.zoom);
            const count = PER_INSTITUTE[i.slug] || 0;
            return (
              <Marker key={i.slug} coordinates={[i.lng, i.lat]}>
                <circle
                  r={r}
                  className="fill-emerald-500 dark:fill-emerald-400 cursor-pointer"
                  stroke={isDark ? "#0a0a0a" : "#ffffff"}
                  strokeWidth={0.6 / position.zoom}
                  onMouseEnter={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    setTooltip({
                      kind: "institute",
                      name: i.name,
                      city: i.city,
                      country: i.country,
                      count,
                      x: e.clientX - (rect?.left ?? 0),
                      y: e.clientY - (rect?.top ?? 0),
                    });
                  }}
                  onMouseMove={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    setTooltip((prev) =>
                      prev && prev.kind === "institute"
                        ? { ...prev, x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0) }
                        : prev
                    );
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              </Marker>
            );
          })}

          {sortedConferences.map((c) => {
            const isLive = now !== null && isLiveToday(c.startDate, c.endDate, now);
            const r = confRadius(position.zoom);
            return (
              <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
                {/* Pulsing ring ONLY when conference is live today. Rare — usually 0 */}
                {isLive && (
                  <>
                    <circle
                      r={r * 2.4}
                      className="pulse-ring-outer fill-amber-500/35 pointer-events-none"
                    />
                    <circle
                      r={r * 2.4}
                      className="pulse-ring-inner fill-amber-500/45 pointer-events-none"
                    />
                  </>
                )}
                <circle
                  r={r}
                  className="fill-amber-500 dark:fill-amber-400 cursor-pointer"
                  stroke={isDark ? "#0a0a0a" : "#ffffff"}
                  strokeWidth={0.6 / position.zoom}
                  onMouseEnter={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    setTooltip({
                      kind: "conference",
                      name: c.name,
                      city: c.city,
                      country: c.country,
                      startDate: c.startDate,
                      endDate: c.endDate,
                      isLive,
                      x: e.clientX - (rect?.left ?? 0),
                      y: e.clientY - (rect?.top ?? 0),
                    });
                  }}
                  onMouseMove={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    setTooltip((prev) =>
                      prev && prev.kind === "conference"
                        ? { ...prev, x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0) }
                        : prev
                    );
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>

      <div className="absolute bottom-3 right-3 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-white/85 dark:bg-zinc-900/85 backdrop-blur border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 max-w-[88vw]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Institutes
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          size = researchers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
          Conferences
        </span>
        {liveCount > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-block h-3 w-3">
              <span className="pulse-ring-outer absolute inset-0 rounded-full bg-amber-500/35" />
              <span className="absolute inset-[3px] rounded-full bg-amber-500 dark:bg-amber-400" />
            </span>
            Happening now
          </span>
        )}
      </div>

      <div className="absolute bottom-3 left-3 flex flex-row gap-1.5 z-10 sm:top-3 sm:right-3 sm:bottom-auto sm:left-auto sm:flex-col">
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Zoom in"
          disabled={position.zoom >= MAX_ZOOM}
          className="h-8 w-8 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-zinc-200 dark:border-zinc-700 shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-lg leading-none"
        >
          +
        </button>
        <button
          type="button"
          onClick={zoomOut}
          aria-label="Zoom out"
          disabled={position.zoom <= MIN_ZOOM}
          className="h-8 w-8 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-zinc-200 dark:border-zinc-700 shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-lg leading-none"
        >
          −
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Reset view"
          disabled={position.zoom === INITIAL_ZOOM}
          className="h-8 w-8 rounded-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur border border-zinc-200 dark:border-zinc-700 shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-xs"
          title="Reset view"
        >
          ⤾
        </button>
      </div>


      {tooltip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
          style={{ left: `${tooltip.x}px`, top: `${tooltip.y - 10}px` }}
        >
          <div className="rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900 px-3 py-2 min-w-[180px] max-w-[280px]">
            <div className="flex items-center gap-2">
              {tooltip.kind === "institute" ? (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              ) : tooltip.isLive ? (
                <span className="relative inline-block h-2.5 w-2.5">
                  <span className="pulse-ring-outer absolute inset-0 rounded-full bg-amber-500/40" />
                  <span className="absolute inset-[3px] rounded-full bg-amber-500" />
                </span>
              ) : (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
              )}
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                {tooltip.kind === "institute" ? "Institute" : tooltip.isLive ? "Happening now" : "Conference"}
              </span>
            </div>
            <div className="mt-1 font-medium text-sm leading-snug text-zinc-900 dark:text-zinc-100">
              {tooltip.name}
            </div>
            <div className="mt-0.5 text-xs text-zinc-500">
              {tooltip.city}, {tooltip.country}
              {tooltip.kind === "conference" && (
                <span> · {new Date(tooltip.startDate).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</span>
              )}
              {tooltip.kind === "institute" && tooltip.count ? (
                <span> · {tooltip.count.toLocaleString()} researcher{tooltip.count === 1 ? "" : "s"}</span>
              ) : null}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
