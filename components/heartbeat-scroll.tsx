"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollText } from "lucide-react";
import { CelestialTimepieces } from "@/components/celestial-timepieces";

const SILVER_WEBM = "/heartbeat/silver-transparent.webm";

export const HEARTBEAT_DURATION_MS = 16000;

export function HeartbeatScroll({ silver, crimson = false, open, onToggle, onRewind, children }: {
  silver: boolean; crimson?: boolean; open: boolean; onToggle: () => void; onRewind: () => void; children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [transparent, setTransparent] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [fallbackReady, setFallbackReady] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const animated = silver || crimson;
  const active = animated && open && playing;
  const webm = crimson ? "/heartbeat/crimson-transparent.webm" : SILVER_WEBM;

  const art = crimson ? "crimson" : "silver";

  useEffect(() => {
    if (!active || fallback) return;
    const timer = window.setTimeout(() => {
      if (!video.current || video.current.readyState < 2) setFallback(true);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [active, fallback]);

  useEffect(() => {
    if (!active || (fallback && !fallbackReady)) return;
    let raf = 0;
    const start = performance.now();
    const sync = (now: number) => {
      const ms = fallback ? now - start : (video.current?.currentTime ?? 0) * 1000;
      setElapsed(Math.max(0,Math.min(HEARTBEAT_DURATION_MS,ms)));
      if (fallback && ms >= HEARTBEAT_DURATION_MS) { setPlaying(false); return; }
      raf = window.requestAnimationFrame(sync);
    };
    raf = window.requestAnimationFrame(sync);
    return () => window.cancelAnimationFrame(raf);
  }, [active, fallback, fallbackReady]);

  function toggle() {
    if (animated && !open && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setElapsed(0);
      setFallback(false);
      setFallbackReady(false);
      setFallbackFailed(false);
      setTransparent(false);
      setPlaying(true);
    } else {
      setPlaying(false);
    }
    onToggle();
  }

  function finished() {
    setElapsed(HEARTBEAT_DURATION_MS);
    setPlaying(false);
    // Keep keyboard focus on the existing toggle as it moves into the frame.
    if (document.activeElement === toggleButton.current) {
      window.requestAnimationFrame(() => toggleButton.current?.focus({ preventScroll: true }));
    }
  }

  function loaded() {
    const element = video.current;
    if (!element) return;
    if (element.currentSrc.endsWith(".webm")) {
      // Canvas inspection also catches engines that decode VP9 but discard alpha.
      try {
        const canvas = document.createElement("canvas");
        canvas.width = element.videoWidth;
        canvas.height = element.videoHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context?.drawImage(element, 0, 0);
        if ((context?.getImageData(0, 0, 1, 1).data[3] ?? 255) < 20) {
          setTransparent(true);
          return;
        }
      } catch { /* the opaque fallback remains usable */ }
      element.pause();
      setFallback(true);
    }
  }

  const toggleControl = <button ref={toggleButton} className="scroll-toggle" onClick={toggle} aria-expanded={open && !active}>
    <ScrollText />
    <span>{open ? "roll the invitation closed" : "unfurl your private table"}</span>
    <small>{open ? "tap the top roll" : "tap to reveal everything inside"}</small>
  </button>;

  if (!animated) return <section className={`lobby-card scroll-lobby ${open ? "is-unfurled" : "is-rolled"}`}>
    {toggleControl}<div className="scroll-content">{children}</div>
  </section>;

  return <div className="heartbeat-stack">
    <CelestialTimepieces realm={crimson ? "crimson" : "silver"} elapsed={active ? elapsed : open ? HEARTBEAT_DURATION_MS : 0} opening={active} opened={open && !active} onRewind={onRewind}/>
    <section className={`lobby-card scroll-lobby heartbeat-scroll ${active ? "is-heartbeat-playing" : open ? "is-unfurled" : "is-rolled"}`} aria-busy={active || undefined}>
    {active ? <>
      <div className="heartbeat-motion-stage" aria-hidden="true">
        {(!transparent && !fallbackReady || fallbackFailed) && <img className="heartbeat-motion-poster" src={`/heartbeat/${art}-rolled.png`} alt="" />}
        {fallback ? (fallbackFailed ? null : <img className={"heartbeat-fallback heartbeat-video" + (fallbackReady ? " has-alpha" : "")} src={`/heartbeat/${art}-transparent-fallback.webp`} alt="" onLoad={() => setFallbackReady(true)} onError={() => {setFallbackFailed(true);setFallbackReady(true);}} />) :
          <video ref={video} className={transparent ? "heartbeat-video has-alpha" : "heartbeat-video"} autoPlay muted playsInline preload="auto" onLoadedData={loaded} onEnded={finished} onError={() => setFallback(true)}>
            <source src={webm} type="video/webm" onError={() => setFallback(true)} />
          </video>}
      </div>
      <div className="heartbeat-toggle-outside">{toggleControl}</div>
    </> : open ? <>
      <div className="heartbeat-open-art">
        <img className="heartbeat-cap heartbeat-cap-top" src={`/heartbeat/${art}-scroll-top.png`} alt="" aria-hidden="true" />
        <div className="heartbeat-middle">
          <div className="heartbeat-ornaments" aria-hidden="true">
            {[1, 2, 3].map(number => <img key={number} className={`heartbeat-diamonds heartbeat-diamonds-${number}`} src={`/heartbeat/${art}-scroll-diamonds-${number}.png`} alt="" />)}
          </div>
          <div className="heartbeat-interior" aria-label="Invitation contents">
            {toggleControl}<div className="scroll-content">{children}</div>
          </div>
        </div>
        <img className="heartbeat-cap heartbeat-cap-bottom" src={`/heartbeat/${art}-scroll-bottom.png`} alt="" aria-hidden="true" />
      </div>
    </> : <>
      <img className="heartbeat-rolled-art" src={`/heartbeat/${art}-rolled.png`} alt="" aria-hidden="true" />
      <div className="heartbeat-toggle-outside">{toggleControl}</div>
    </>}
  </section></div>;
}
