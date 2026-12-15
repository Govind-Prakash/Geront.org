import Image from "next/image";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// Deterministic hash → hue so each researcher always gets the same colour
function hueFromName(name: string): number {
  let hash = 5381;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) + hash + name.charCodeAt(i)) >>> 0;
  }
  return hash % 360;
}

export function Avatar({
  name,
  photo,
  size = 80,
  className = "",
}: {
  name: string;
  photo?: string;
  size?: number;
  className?: string;
}) {
  const style: React.CSSProperties = { width: size, height: size };

  if (photo) {
    return (
      <Image
        src={photo}
        alt={name}
        width={size * 2}
        height={size * 2}
        className={`rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800 ${className}`}
        style={style}
        priority
      />
    );
  }

  const hue = hueFromName(name);
  const bg = `hsl(${hue}, 32%, 55%)`; // muted, non-neon

  return (
    <div
      aria-label={name}
      className={`rounded-full flex items-center justify-center text-white font-semibold select-none ring-1 ring-zinc-200 dark:ring-zinc-800 ${className}`}
      style={{ ...style, backgroundColor: bg, fontSize: size * 0.4 }}
    >
      {initials(name)}
    </div>
  );
}
