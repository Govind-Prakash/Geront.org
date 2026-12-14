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
    <div className="relative w-full">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 180 }}
        width={980}
        height={500}
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography="/world-110m.json">
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                className="geo-shape fill-zinc-100 stroke-zinc-300 dark:fill-zinc-900 dark:stroke-zinc-800"
                strokeWidth={0.5}
              />
            ))
          }
        </Geographies>

        {INSTITUTES.map((i) => (
          <Marker key={i.slug} coordinates={[i.lng, i.lat]}>
            <circle
              r={3}
              className="fill-red-600/80 stroke-white dark:stroke-black"
              strokeWidth={0.8}
            >
              <title>{`${i.name} — ${i.city}, ${i.country}`}</title>
            </circle>
          </Marker>
        ))}

        {UPCOMING_CONFERENCES.map((c) => (
          <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
            <circle r={5} className="pulse-ring-outer fill-red-500/20" />
            <circle r={5} className="pulse-ring-inner fill-red-500/40" />
            <circle r={4} className="fill-red-600 stroke-white dark:stroke-black" strokeWidth={1}>
              <title>{`${c.name} — ${c.city}, ${c.startDate}`}</title>
            </circle>
          </Marker>
        ))}
      </ComposableMap>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-red-600/80" />
          Aging research institute
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="relative inline-block h-3 w-3">
            <span className="pulse-ring-outer absolute inset-0 rounded-full bg-red-500/30" />
            <span className="absolute inset-[3px] rounded-full bg-red-600" />
          </span>
          Upcoming conference
        </span>
      </div>
    </div>
  );
}
