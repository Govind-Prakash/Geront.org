"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useEffect, useRef, useState } from "react";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import { MapSearchOverlay } from "@/components/MapSearchOverlay";
import type { SearchItem } from "@/lib/search-index";

type TooltipState =
  | { kind: "institute"; name: string; city: string; country: string; x: number; y: number }
  | { kind: "conference"; name: string; city: string; country: string; startDate: string; x: number; y: number }
  | null;

const INITIAL_ZOOM = 1;
const INITIAL_CENTER: [number, number] = [10, 25];
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

export function WorldMap({ searchIndex }: { searchIndex?: SearchItem[] } = {}) {
  const [tooltip, setTooltip] = useState<TooltipState>(null);
  const [position, setPosition] = useState<{ zoom: number; coordinates: [number, number] }>({
    zoom: INITIAL_ZOOM,
    coordinates: INITIAL_CENTER,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  const dotRadius = 4 / position.zoom;
  const confRadius = 4.5 / position.zoom;
  const pulseRadius = 6 / position.zoom;

  const zoomIn = () => setPosition((p) => ({ ...p, zoom: Math.min(MAX_ZOOM, p.zoom * 1.5) }));
  const zoomOut = () => setPosition((p) => ({ ...p, zoom: Math.max(MIN_ZOOM, p.zoom / 1.5) }));
  const reset = () => setPosition({ zoom: INITIAL_ZOOM, coordinates: INITIAL_CENTER });

  // Cooperative gestures (industry standard for embedded maps since ~2020):
  // - Plain scroll over the map → page scrolls (we don't intercept)
  // - Trackpad pinch over the map → map zooms (we intercept + prevent page zoom)
  // - Ctrl + scroll → map zooms (Google Maps convention for mouse users)
  //
  // Pinch and Ctrl+scroll both arrive as wheel events with ctrlKey=true.
  // We preventDefault only on those so the browser doesn't page-zoom, and let
  // d3-zoom handle them via filterZoomEvent. Normal scrolls bubble to the
  // page normally — no scroll trap.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    // Outer wrapper is NOT overflow-hidden so the search-overlay dropdown
    // can extend below the map on mobile without being clipped.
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
            // Cooperative gestures: only accept wheel events that are
            // pinch (ctrlKey=true) or explicit Ctrl+scroll. Plain scroll
            // bubbles up to the page so the user can scroll past the map.
            if (event.type === "wheel") {
              return (event as WheelEvent).ctrlKey;
            }
            // Mouse drag / touch gestures stay allowed.
            return !(event as MouseEvent).button;
          }}
          onMoveEnd={({ zoom, coordinates }) => {
            if (zoom === undefined || coordinates === undefined) return;
            setPosition({ zoom, coordinates: coordinates as [number, number] });
          }}
        >
          <Geographies geography="/world-110m.json">
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  className="geo-shape fill-zinc-300 stroke-white dark:fill-zinc-800 dark:stroke-zinc-950"
                  strokeWidth={0.4}
                />
              ))
            }
          </Geographies>

          {INSTITUTES.filter((i) => i.lat !== 0 || i.lng !== 0).map((i) => (
            <Marker key={i.slug} coordinates={[i.lng, i.lat]}>
              <circle
                r={dotRadius}
                className="fill-emerald-500 dark:fill-emerald-400 cursor-pointer"
                onMouseEnter={(e) => {
                  const rect = containerRef.current?.getBoundingClientRect();
                  setTooltip({
                    kind: "institute",
                    name: i.name,
                    city: i.city,
                    country: i.country,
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
          ))}

          {UPCOMING_CONFERENCES.filter((c) => c.lat !== 0 || c.lng !== 0).map((c) => (
            <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
              <circle
                r={confRadius}
                className="fill-amber-500 dark:fill-amber-400 cursor-pointer"
                onMouseEnter={(e) => {
                  const rect = containerRef.current?.getBoundingClientRect();
                  setTooltip({
                    kind: "conference",
                    name: c.name,
                    city: c.city,
                    country: c.country,
                    startDate: c.startDate,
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
          ))}
        </ZoomableGroup>
      </ComposableMap>

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-4 rounded-md bg-white/85 dark:bg-zinc-900/85 backdrop-blur border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Institutes
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
          Conferences
        </span>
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
          <div className="rounded-lg border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900 px-3 py-2 min-w-[180px] max-w-[260px]">
            <div className="flex items-center gap-2">
              {tooltip.kind === "institute" ? (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              ) : (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
              )}
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                {tooltip.kind === "institute" ? "Institute" : "Conference"}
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
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
