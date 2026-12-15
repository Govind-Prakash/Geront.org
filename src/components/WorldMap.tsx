"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";
import { useState } from "react";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";

type TooltipState =
  | { kind: "institute"; name: string; city: string; country: string; x: number; y: number }
  | { kind: "conference"; name: string; city: string; country: string; startDate: string; x: number; y: number }
  | null;

export function WorldMap() {
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  return (
    <div className="map-ocean relative w-full overflow-hidden">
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
              r={4}
              className="fill-emerald-500 dark:fill-emerald-400 cursor-pointer"
              filter="url(#instGlow)"
              onMouseEnter={(e) => {
                const rect = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.getBoundingClientRect();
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
                const rect = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.getBoundingClientRect();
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
            <circle r={6} className="pulse-ring-outer fill-amber-500/25 pointer-events-none" />
            <circle r={6} className="pulse-ring-inner fill-amber-500/40 pointer-events-none" />
            <circle
              r={4.5}
              className="fill-amber-500 dark:fill-amber-400 cursor-pointer"
              filter="url(#confGlow)"
              onMouseEnter={(e) => {
                const rect = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.getBoundingClientRect();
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
                const rect = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.getBoundingClientRect();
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
      </ComposableMap>

      {tooltip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y - 10}px`,
          }}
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
