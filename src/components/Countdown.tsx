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
    return <span>On now</span>;
  }

  const p = parts(now === null ? 0 : end - now);
  const items: [number, string][] = [
    [p.days, p.days === 1 ? "day" : "days"],
    [p.hours, "h"],
    [p.minutes, "min"],
    [p.seconds, "s"],
  ];

  return (
    <span className="inline-flex gap-x-3 tabular-nums" aria-label="Countdown to the party" role="timer">
      {items.map(([v, label], i) => (
        <span key={i} className="whitespace-nowrap">
          <span key={v} className="tick inline-block">{now === null ? "--" : String(v).padStart(2, "0")}</span>
          <span className="ml-1 font-normal">{label}</span>
        </span>
      ))}
    </span>
  );
}
