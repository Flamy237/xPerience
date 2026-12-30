"use client";

// Boucle musicale originale de 10 secondes, jouée par le navigateur (Web Audio API).
// Elle ne démarre que si le visiteur appuie sur le bouton.
// Aucun fichier audio ni droit d'auteur : 120 BPM, 5 mesures de 4 temps = 10 secondes.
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

function kick(e: Engine, t: number) {
  const { ctx, out } = e;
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
  const [failed, setFailed] = useState(false);
  const engine = useRef<Engine | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fermer le contexte audio coupe aussitôt toutes les notes déjà programmées.
  function release() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const e = engine.current;
    engine.current = null;
    if (e) void e.ctx.close().catch(() => {});
  }

  function stop() {
    release();
    setPlaying(false);
  }

  async function start() {
    release();
    setFailed(false);
    try {
      const e = makeEngine();
      engine.current = e;
      setPlaying(true);
      await e.ctx.resume();
      if (engine.current !== e) return; // arrêté entre-temps
      let step = 0;
      let time = e.ctx.currentTime + 0.05;
      timer.current = setInterval(() => {
        while (time < e.ctx.currentTime + 0.12) {
          playStep(e, step, time);
          step = (step + 1) % STEPS;
          time += STEP;
        }
      }, 25);
    } catch (error) {
      console.error("Could not start event music.", error);
      stop();
      setFailed(true);
    }
  }

  useEffect(() => {
    const onHide = () => {
      if (!document.hidden) return;
      release();
      setPlaying(false);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      release();
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : void start())}
      aria-label={playing ? "Pause the music" : failed ? "Retry the music" : "Play the music"}
      className="flex h-10 items-center gap-2.5 rounded-[3px] border border-white/30 px-3.5 text-[0.95rem] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`w-[2px] ${playing ? "eq bg-green" : "bg-current"}`} style={{ height: `${[45, 90, 60, 30][i]}%`, animationDelay: `${i * 0.13}s` }} />
        ))}
      </span>
      {playing ? "Pause" : failed ? "Retry" : "Music"}
    </button>
  );
}
