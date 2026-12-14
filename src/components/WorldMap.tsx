"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";

export function WorldMap() {
  return (
    <div className="map-ocean relative w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 175 }}
        width={980}
        height={460}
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
              r={3}
              className="fill-emerald-500 dark:fill-emerald-400"
              filter="url(#instGlow)"
            >
              <title>{`${i.name} — ${i.city}, ${i.country}`}</title>
            </circle>
          </Marker>
        ))}

        {UPCOMING_CONFERENCES.map((c) => (
          <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
            <circle r={5} className="pulse-ring-outer fill-amber-500/25" />
            <circle r={5} className="pulse-ring-inner fill-amber-500/40" />
            <circle
              r={3.5}
              className="fill-amber-500 dark:fill-amber-400"
              filter="url(#confGlow)"
            >
              <title>{`${c.name} — ${c.city}, ${c.startDate}`}</title>
            </circle>
          </Marker>
        ))}
      </ComposableMap>

      <div className="flex flex-wrap items-center justify-center gap-6 border-t border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-black/40 px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400 backdrop-blur">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Aging research institute
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="relative inline-block h-3 w-3">
            <span className="pulse-ring-outer absolute inset-0 rounded-full bg-amber-500/30" />
            <span className="absolute inset-[3px] rounded-full bg-amber-500 dark:bg-amber-400" />
          </span>
          Upcoming conference
        </span>
      </div>
    </div>
  );
}
