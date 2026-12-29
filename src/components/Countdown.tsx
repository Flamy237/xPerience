"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export default function Countdown({ target }: { target: string }) {
  const end = new Date(target).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);

  if (now !== null && now >= end) {
    return <p className="comic text-3xl text-lime">It&apos;s on right now!</p>;
  }

  const p = parts(now === null ? 0 : end - now);
  const items: [number, string][] = [
    [p.days, "Days"],
    [p.hours, "Hours"],
    [p.minutes, "Min"],
    [p.seconds, "Sec"],
  ];

  return (
    <div className="flex gap-2 sm:gap-3" aria-label="Countdown to the party" role="timer">
      {items.map(([v, label]) => (
        <div key={label} className="panel min-w-16 bg-navy px-2 py-2 text-center sm:min-w-20">
          <div className="font-display text-3xl tabular-nums text-lime sm:text-4xl" suppressHydrationWarning>
            {now === null ? "--" : String(v).padStart(2, "0")}
          </div>
          <div className="text-[0.65rem] font-bold uppercase tracking-widest text-white/80">{label}</div>
        </div>
      ))}
    </div>
  );
}
