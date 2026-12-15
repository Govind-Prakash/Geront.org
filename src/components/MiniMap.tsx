"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";

export function MiniMap({
  lat,
  lng,
  color = "emerald",
}: {
  lat: number;
  lng: number;
  color?: "emerald" | "amber";
}) {
  const fill = color === "emerald"
    ? "fill-emerald-500 dark:fill-emerald-400"
    : "fill-amber-500 dark:fill-amber-400";
  return (
    <div className="map-ocean rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800">
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 320, center: [lng, lat] }}
        width={320}
        height={180}
        style={{ width: "100%", height: "auto" }}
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
        <Marker coordinates={[lng, lat]}>
          <circle r={5} className={`${fill}`} />
          <circle r={10} className={`${fill} opacity-20`} />
        </Marker>
      </ComposableMap>
    </div>
  );
}
