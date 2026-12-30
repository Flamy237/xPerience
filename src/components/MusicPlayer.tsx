"use client";

// Boucle musicale originale de 10 secondes, jouée par le navigateur (Web Audio API).
// Aucun fichier audio ni droit d'auteur : 120 BPM, 5 mesures de 4 temps = 10 secondes.
// Les navigateurs bloquent le son au chargement : la musique démarre au clic sur le bouton.

import { useEffect, useRef, useState } from "react";

const BPM = 120;
const STEP = 60 / BPM / 4; // une double croche = 0,125 s
const STEPS = 80; // 5 mesures x 16 = 10 s

// Accords de la boucle (notes en Hz), une mesure chacun ; la 5e mesure est une montée.
const A2 = 110, F2 = 87.31, C3 = 130.81, G2 = 98;
const BASS = [A2, F2, C3, G2, A2];
const CHORDS: number[][] = [
  [220, 261.63, 329.63], // La mineur
  [174.61, 220, 261.63], // Fa
  [196, 261.63, 329.63], // Do
  [196, 246.94, 293.66], // Sol
  [220, 261.63, 329.63],
];

type Engine = { ctx: AudioContext; out: GainNode; noise: AudioBuffer };

function makeEngine(): Engine {
  const ctx = new AudioContext();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  const out = ctx.createGain();
  out.gain.value = 0.55;
  out.connect(comp).connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return { ctx, out, noise };
}

function kick({ ctx, out }: Engine, t: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.36);
}

function noiseHit(e: Engine, t: number, freq: number, type: BiquadFilterType, dur: number, vol: number) {
  const s = e.ctx.createBufferSource();
  s.buffer = e.noise;
  const f = e.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = e.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(e.out);
  s.start(t);
  s.stop(t + dur + 0.01);
}

function synth(e: Engine, t: number, freq: number, dur: number, vol: number, cutoff: number, wave: OscillatorType) {
  const o = e.ctx.createOscillator();
  o.type = wave;
  o.frequency.value = freq;
  const f = e.ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = cutoff;
  const g = e.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(f).connect(g).connect(e.out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function playStep(e: Engine, step: number, t: number) {
  const bar = Math.floor(step / 16);
  const s = step % 16;
  const build = bar === 4;

  if (s % 4 === 0 && !(build && s === 12)) kick(e, t); // grosse caisse sur chaque temps
  if (s === 4 || s === 12) noiseHit(e, t, 1500, "bandpass", 0.18, 0.7); // clap sur 2 et 4
  if (s % 4 === 2) noiseHit(e, t, 8000, "highpass", 0.05, 0.35); // charleston à contretemps
  if (build && s >= 8) noiseHit(e, t, 1800, "bandpass", 0.08, 0.25 + (s - 8) * 0.06); // roulement de montée

  if (s % 4 === 2) synth(e, t, BASS[bar], STEP * 1.8, 0.5, 600, "sawtooth"); // basse à contretemps
  if (s === 0 || s === 6 || s === 10) {
    const cutoff = build ? 1200 + s * 250 : 1800;
    for (const n of CHORDS[bar]) synth(e, t, n, STEP * 1.5, 0.09, cutoff, "square"); // accords
  }
}

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const engine = useRef<Engine | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const next = useRef({ step: 0, time: 0 });

  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    engine.current?.ctx.suspend();
    setPlaying(false);
  }

  async function start() {
    if (!engine.current) engine.current = makeEngine();
    const e = engine.current;
    await e.ctx.resume();
    next.current = { step: 0, time: e.ctx.currentTime + 0.05 };
    // Planification en avance : précise et sans coupure entre deux boucles.
    timer.current = setInterval(() => {
      while (next.current.time < e.ctx.currentTime + 0.12) {
        playStep(e, next.current.step, next.current.time);
        next.current.step = (next.current.step + 1) % STEPS;
        next.current.time += STEP;
      }
    }, 25);
    setPlaying(true);
  }

  useEffect(() => {
    const onHide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      if (timer.current) clearInterval(timer.current);
      engine.current?.ctx.close();
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : start())}
      aria-pressed={playing}
      aria-label={playing ? "Pause the music" : "Play the music"}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 border-3 border-navy bg-lime px-4 py-2 font-display text-xl uppercase text-navy shadow-[4px_4px_0_var(--color-navy)]"
    >
      <span className="flex h-5 items-end gap-0.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-1 bg-navy ${playing ? "animate-eq" : ""}`}
            style={{ height: playing ? undefined : "30%", animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </span>
      {playing ? "Pause" : "Play"}
    </button>
  );
}
