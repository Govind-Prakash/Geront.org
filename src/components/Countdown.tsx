"use client";

import { useEffect, useState } from "react";

export function Countdown({ iso }: { iso: string }) {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const compute = () =>
      Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
    setDays(compute());
    const t = setInterval(() => setDays(compute()), 60 * 60 * 1000);
    return () => clearInterval(t);
  }, [iso]);

  if (days === null) {
    return (
      <div>
        <div className="font-display text-3xl text-zinc-300 dark:text-zinc-700">
          —
        </div>
        <div className="text-[11px] uppercase tracking-wider text-zinc-500">
          days away
        </div>
      </div>
    );
  }

  if (days < 0) {
    return <div className="text-xs text-zinc-500">In progress / past</div>;
  }

  return (
    <div>
      <div className="font-display text-3xl text-amber-600 dark:text-amber-400">
        {days}
      </div>
      <div className="text-[11px] uppercase tracking-wider text-zinc-500">
        days away
      </div>
    </div>
  );
}
