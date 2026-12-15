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

type TooltipState =
  | { kind: "institute"; name: string; city: string; country: string; x: number; y: number }
  | { kind: "conference"; name: string; city: string; country: string; startDate: string; x: number; y: number }
  | null;

const INITIAL_ZOOM = 1;
const INITIAL_CENTER: [number, number] = [10, 25];
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

export function WorldMap() {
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

  // Stop the browser from page-zooming when the user trackpad-pinches over the map.
  // On macOS the pinch gesture is dispatched as a wheel event with ctrlKey=true, and
  // the browser's default action is to zoom the whole page. React's synthetic wheel
  // handler is passive, so we need a native non-passive listener to preventDefault.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      // Any wheel event over the map is meant for the map, not page scroll/zoom.
      e.preventDefault();
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div
      ref={containerRef}
      className="map-ocean relative w-full overflow-hidden touch-none select-none"
    >
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 220, center: [10, 25] }}
        width={1400}
        height={520}
        style={{ width: "100%", height: "auto" }}
      >
        <defs>
          <filter id="instGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="confGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          filterZoomEvent={(event) => {
            // Explicitly accept wheel events (including trackpad pinch,
            // which arrives with ctrlKey=true). Reject secondary mouse
            // button clicks. d3-zoom's default filter already allows
            // ctrlKey wheels but we make it explicit so a future lib
            // upgrade can't break this.
            if (event.type === "wheel") return true;
            const me = event as MouseEvent;
            return !me.button;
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
                  className="geo-shape fill-zinc-200 stroke-transparent dark:fill-zinc-800"
                  strokeWidth={0}
                />
              ))
            }
          </Geographies>

          {INSTITUTES.map((i) => (
            <Marker key={i.slug} coordinates={[i.lng, i.lat]}>
              <circle
                r={dotRadius}
                className="fill-emerald-500 dark:fill-emerald-400 cursor-pointer"
                filter="url(#instGlow)"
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

          {UPCOMING_CONFERENCES.map((c) => (
            <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
              <circle r={pulseRadius} className="pulse-ring-outer fill-amber-500/25 pointer-events-none" />
              <circle r={pulseRadius} className="pulse-ring-inner fill-amber-500/40 pointer-events-none" />
              <circle
                r={confRadius}
                className="fill-amber-500 dark:fill-amber-400 cursor-pointer"
                filter="url(#confGlow)"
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

      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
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

      <div className="absolute bottom-3 left-3 text-[10px] text-zinc-500 bg-white/70 dark:bg-zinc-900/70 backdrop-blur rounded px-2 py-1 pointer-events-none">
        Drag · scroll · pinch to explore · {position.zoom.toFixed(1)}×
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
  );
}
