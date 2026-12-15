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
              className="fill-emerald-500 dark:fill-emerald-400"
              filter="url(#instGlow)"
            >
              <title>{`${i.name} — ${i.city}, ${i.country}`}</title>
            </circle>
          </Marker>
        ))}

        {UPCOMING_CONFERENCES.map((c) => (
          <Marker key={c.slug} coordinates={[c.lng, c.lat]}>
            <circle r={6} className="pulse-ring-outer fill-amber-500/25" />
            <circle r={6} className="pulse-ring-inner fill-amber-500/40" />
            <circle
              r={4.5}
              className="fill-amber-500 dark:fill-amber-400"
              filter="url(#confGlow)"
            >
              <title>{`${c.name} — ${c.city}, ${c.startDate}`}</title>
            </circle>
          </Marker>
        ))}
      </ComposableMap>
    </div>
  );
}
