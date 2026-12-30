"use client";

import { useEffect, useRef } from "react";

type Bubble = { x: number; y: number; r: number; speed: number; sway: number; phase: number; alpha: number };

/** Fines bulles qui montent dans l'ouverture. S'arrête dès qu'elle n'est plus à l'écran. */
export default function Bubbles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let bubbles: Bubble[] = [];

    const make = (anywhere: boolean): Bubble => {
      const r = 0.7 + Math.random() ** 3 * 3;
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 8,
        r,
        speed: 22 + r * 20 + Math.random() * 18,
        sway: 3 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.18 + Math.random() * 0.4,
      };
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bubbles = Array.from({ length: Math.min(70, Math.round(width / 16)) }, () => make(true));
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 30) return; // 30 images par seconde suffisent, le téléphone chauffe moins
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      bubbles.forEach((b, i) => {
        b.y -= b.speed * dt;
        if (b.y < -8) {
          bubbles[i] = make(false);
          return;
        }
        // Les bulles s'effacent en approchant du haut.
        ctx.globalAlpha = b.alpha * Math.min(1, b.y / (height * 0.35));
        ctx.beginPath();
        ctx.arc(b.x + Math.sin(b.phase + b.y / 45) * b.sway, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    });
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
