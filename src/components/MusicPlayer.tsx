"use client";

// Extrait musical joué en boucle dès l'ouverture du site, jusqu'à ce que le visiteur le coupe.
// Les navigateurs bloquent souvent le son avant le premier geste : dans ce cas, la musique
// part au premier clic, toucher ou appui sur une touche.
import { useCallback, useEffect, useRef, useState } from "react";

const FILE = "/music.m4a";
const LOOP = 14.4; // 6 mesures à 100 BPM, en secondes
const PAD = 0.2; // le fichier déborde un peu de chaque côté pour que la boucle s'enchaîne sans trou
const VOLUME = 0.5;
const FADE_IN = 1.5;
const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;

// Le choix de couper la musique est retenu sur l'appareil du visiteur.
const STORAGE_KEY = "music";
function isTurnedOff() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}
function remember(off: boolean) {
  try {
    if (off) localStorage.setItem(STORAGE_KEY, "off");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Stockage bloqué : le choix vaut seulement pour cette visite.
  }
}

async function startLoop(ctx: AudioContext) {
  const response = await fetch(FILE);
  if (!response.ok) throw new Error(`${FILE}: ${response.status}`);
  const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = PAD;
  source.loopEnd = PAD + LOOP;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE_IN);
  source.connect(gain).connect(ctx.destination);
  source.start(0, PAD);
}

export default function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const context = useRef<AudioContext | null>(null);
  const wanted = useRef(false);

  const release = useCallback(() => {
    const ctx = context.current;
    context.current = null;
    if (ctx) void ctx.close().catch(() => {});
  }, []);

  const play = useCallback(() => {
    wanted.current = true;
    if (!context.current) {
      const ctx = new AudioContext();
      context.current = ctx;
      let ready = false;
      const update = () => {
        if (context.current === ctx) setPlaying(ready && ctx.state === "running");
      };
      ctx.addEventListener("statechange", update);
      startLoop(ctx).then(
        () => {
          ready = true;
          update();
        },
        (error) => {
          if (context.current !== ctx) return; // page quittée entre-temps
          console.error("Could not start event music.", error);
          wanted.current = false;
          release();
          setPlaying(false);
          setFailed(true);
        },
      );
    }
    void context.current.resume().catch(() => {});
  }, [release]);

  function toggle() {
    setFailed(false);
    if (playing) {
      wanted.current = false;
      remember(true);
      void context.current?.suspend();
    } else {
      remember(false);
      play();
    }
  }

  useEffect(() => {
    if (!isTurnedOff()) play();

    // Son bloqué par le navigateur : on réessaie au premier geste, sauf sur le bouton, qui gère le sien.
    const onGesture = (event: Event) => {
      if (!wanted.current || context.current?.state === "running") return;
      if (event.target instanceof Node && button.current?.contains(event.target)) return;
      play();
    };
    // La musique se coupe quand on change d'onglet et reprend au retour.
    const onVisibility = () => {
      if (!wanted.current) return;
      if (document.hidden) void context.current?.suspend();
      else play();
    };
    GESTURES.forEach((name) => document.addEventListener(name, onGesture, { capture: true, passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      GESTURES.forEach((name) => document.removeEventListener(name, onGesture, { capture: true }));
      document.removeEventListener("visibilitychange", onVisibility);
      wanted.current = false;
      release();
    };
  }, [play, release]);

  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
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
