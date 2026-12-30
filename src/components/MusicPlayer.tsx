"use client";

// Boucle musicale originale de 10 secondes, jouée par le navigateur (Web Audio API).
// Aucun fichier audio ni droit d'auteur : 120 BPM, 5 mesures de 4 temps = 10 secondes.
import { useCallback, useEffect, useRef, useState } from "react";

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

type Engine = { ctx: AudioContext; out: GainNode; noise: AudioBuffer; sources: Set<AudioScheduledSourceNode> };

function trackSource(e: Engine, source: AudioScheduledSourceNode) {
  e.sources.add(source);
  source.addEventListener("ended", () => e.sources.delete(source), { once: true });
}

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
  return { ctx, out, noise, sources: new Set() };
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
  trackSource(e, o);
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
  trackSource(e, s);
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
  trackSource(e, o);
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
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const engine = useRef<Engine | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const next = useRef({ step: 0, time: 0 });
  const startRequest = useRef(0);
  const isPlaying = useRef(false);
  const audioChannel = useRef<BroadcastChannel | null>(null);
  const removeUnlockListeners = useRef<(() => void) | null>(null);

  const stop = useCallback((notifyOtherTabs = true) => {
    startRequest.current += 1;
    isPlaying.current = false;
    removeUnlockListeners.current?.();
    if (notifyOtherTabs) audioChannel.current?.postMessage("stop");
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    const e = engine.current;
    if (e && e.ctx.state !== "closed") {
      const ctx = e.ctx;
      e.out.gain.cancelScheduledValues(ctx.currentTime);
      e.out.gain.setValueAtTime(0, ctx.currentTime);
      for (const source of e.sources) source.stop(ctx.currentTime);
      e.sources.clear();
      void ctx.suspend().catch((error: unknown) => {
        console.error("Could not pause event music.", error);
      });
    }
    setPlaying(false);
  }, []);

  const start = useCallback(async () => {
    if (document.hidden) {
      setAutoplayBlocked(true);
      return;
    }
    if (isPlaying.current) return;
    const request = ++startRequest.current;
    let resumeTimeout: ReturnType<typeof setTimeout> | null = null;
    try {
      if (!engine.current || engine.current.ctx.state === "closed") {
        engine.current = makeEngine();
      }
      const e = engine.current;
      const resumed = await Promise.race([
        e.ctx.resume().then(() => true),
        new Promise<boolean>((resolve) => {
          resumeTimeout = setTimeout(() => resolve(false), 1000);
        }),
      ]);
      if (request !== startRequest.current) return;
      if (document.hidden) {
        setAutoplayBlocked(true);
        void e.ctx.suspend().catch((error: unknown) => {
          console.error("Could not suspend hidden-tab music.", error);
        });
        return;
      }
      if (resumeTimeout) clearTimeout(resumeTimeout);
      resumeTimeout = null;
      if (!resumed || e.ctx.state !== "running") {
        setAutoplayBlocked(true);
        return;
      }

      audioChannel.current?.postMessage("start");
      if (timer.current) clearInterval(timer.current);
      e.out.gain.cancelScheduledValues(e.ctx.currentTime);
      e.out.gain.setValueAtTime(0.55, e.ctx.currentTime);
      next.current = { step: 0, time: e.ctx.currentTime + 0.05 };
      timer.current = setInterval(() => {
        while (next.current.time < e.ctx.currentTime + 0.12) {
          playStep(e, next.current.step, next.current.time);
          next.current.step = (next.current.step + 1) % STEPS;
          next.current.time += STEP;
        }
      }, 25);
      isPlaying.current = true;
      removeUnlockListeners.current?.();
      setAutoplayBlocked(false);
      setAudioUnavailable(false);
      setPlaying(true);
    } catch (error) {
      if (request !== startRequest.current) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setAutoplayBlocked(true);
      } else {
        console.error("Could not start event music.", error);
        setAudioUnavailable(true);
      }
    } finally {
      if (resumeTimeout) clearTimeout(resumeTimeout);
    }
  }, []);

  useEffect(() => {
    const onHide = () => document.hidden && stop();
    function onFirstInteraction(event: Event) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-music-toggle]")) return;
      if (document.hidden) return;
      removeListeners();
      void start();
    }
    const removeListeners = () => {
      document.removeEventListener("pointerdown", onFirstInteraction, true);
      document.removeEventListener("keydown", onFirstInteraction);
      document.removeEventListener("wheel", onFirstInteraction);
      if (removeUnlockListeners.current === removeListeners) removeUnlockListeners.current = null;
    };
    removeUnlockListeners.current = removeListeners;
    document.addEventListener("pointerdown", onFirstInteraction, { capture: true, passive: true });
    document.addEventListener("keydown", onFirstInteraction);
    document.addEventListener("wheel", onFirstInteraction, { passive: true });
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("xperience-event-music") : null;
    audioChannel.current = channel;
    if (channel) {
      channel.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (data === "start" || data === "stop") stop(false);
      };
    }
    document.addEventListener("visibilitychange", onHide);
    const autoplayFrame = requestAnimationFrame(() => {
      void start();
    });
    return () => {
      startRequest.current += 1;
      isPlaying.current = false;
      cancelAnimationFrame(autoplayFrame);
      document.removeEventListener("visibilitychange", onHide);
      removeListeners();
      if (audioChannel.current === channel) audioChannel.current = null;
      channel?.close();
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      const ctx = engine.current?.ctx;
      if (ctx && ctx.state !== "closed") {
        const e = engine.current;
        if (e) {
          e.out.gain.cancelScheduledValues(ctx.currentTime);
          e.out.gain.setValueAtTime(0, ctx.currentTime);
          for (const source of e.sources) source.stop(ctx.currentTime);
          e.sources.clear();
        }
        void ctx.close().catch((error: unknown) => {
          console.error("Could not close the event music audio context.", error);
        });
      }
    };
  }, [start, stop]);

  const label = playing ? "Pause" : audioUnavailable ? "Retry" : autoplayBlocked ? "Tap for sound" : "Play";

  return (
    <button
      type="button"
      data-music-toggle
      onClick={() => (playing ? stop() : void start())}
      aria-pressed={playing}
      aria-label={playing ? "Pause the music" : audioUnavailable ? "Retry the music" : autoplayBlocked ? "Tap to play music" : "Play the music"}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 border-3 border-navy bg-cream px-4 py-2 font-display text-xl uppercase text-navy shadow-[4px_4px_0_var(--color-navy)]"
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
      {label}
    </button>
  );
}
