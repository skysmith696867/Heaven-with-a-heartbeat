"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollText } from "lucide-react";

const SILVER_WEBM = "/heartbeat/silver-transparent.webm";
const SILVER_MP4 = "/heartbeat/runaway-heartbeat-silver-complete(1).mp4";
const SILVER_GIF = "/heartbeat/silver-unfurl.gif";
export const HEARTBEAT_DURATION_MS = 16000;

export function HeartbeatScroll({ silver, open, onToggle, children }: {
  silver: boolean; open: boolean; onToggle: () => void; children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const [transparent, setTransparent] = useState(false);
  const [fallback, setFallback] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const active = silver && open && playing;

  useEffect(() => {
    if (!active) return;
    // A failed media request must never strand the existing invitation.
    const timer = window.setTimeout(() => setPlaying(false), HEARTBEAT_DURATION_MS + 4000);
    return () => window.clearTimeout(timer);
  }, [active]);
  useEffect(() => {
    if (!fallback || !active) return;
    const timer = window.setTimeout(() => setPlaying(false), HEARTBEAT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [fallback, active]);

  function toggle() {
    if (silver && !open && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(false);
      setTransparent(false);
      setPlaying(true);
    } else {
      setPlaying(false);
    }
    onToggle();
  }

  function finished() {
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
      element.src = SILVER_MP4;
      void element.play().catch(() => setFallback(true));
    }
  }

  const toggleControl = <button ref={toggleButton} className="scroll-toggle" onClick={toggle} aria-expanded={open && !active}>
    <ScrollText />
    <span>{open ? "roll the invitation closed" : "unfurl your private table"}</span>
    <small>{open ? "tap the top roll" : "tap to reveal everything inside"}</small>
  </button>;

  if (!silver) return <section className={`lobby-card scroll-lobby ${open ? "is-unfurled" : "is-rolled"}`}>
    {toggleControl}<div className="scroll-content">{children}</div>
  </section>;

  return <section className={`lobby-card scroll-lobby heartbeat-scroll ${active ? "is-heartbeat-playing" : open ? "is-unfurled" : "is-rolled"}`} aria-busy={active || undefined}>
    {active ? <>
      <div className="heartbeat-motion-stage" aria-hidden="true">
        {fallback ? <img className="heartbeat-fallback" src={SILVER_GIF} alt="" /> :
          <video ref={video} className={transparent ? "heartbeat-video has-alpha" : "heartbeat-video"} autoPlay muted playsInline preload="auto" onLoadedData={loaded} onEnded={finished} onError={() => setFallback(true)}>
            <source src={SILVER_WEBM} type="video/webm" />
            <source src={SILVER_MP4} type="video/mp4" />
          </video>}
      </div>
      <div className="heartbeat-toggle-outside">{toggleControl}</div>
    </> : open ? <>
      <div className="heartbeat-open-art">
        <img className="heartbeat-cap heartbeat-cap-top" src="/heartbeat/silver-scroll-top.png" alt="" aria-hidden="true" />
        <div className="heartbeat-middle">
          <div className="heartbeat-ornaments" aria-hidden="true">
            {[1, 2, 3].map(number => <img key={number} className={`heartbeat-diamonds heartbeat-diamonds-${number}`} src={`/heartbeat/silver-scroll-diamonds-${number}.png`} alt="" />)}
          </div>
          <div className="heartbeat-interior" aria-label="Invitation contents">
            {toggleControl}<div className="scroll-content">{children}</div>
          </div>
        </div>
        <img className="heartbeat-cap heartbeat-cap-bottom" src="/heartbeat/silver-scroll-bottom.png" alt="" aria-hidden="true" />
      </div>
    </> : <>
      <img className="heartbeat-rolled-art" src="/heartbeat/silver-rolled.png" alt="" aria-hidden="true" />
      <div className="heartbeat-toggle-outside">{toggleControl}</div>
    </>}
  </section>;
}
