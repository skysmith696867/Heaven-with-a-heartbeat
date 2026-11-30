"use client";

import { useEffect, useState, type CSSProperties } from "react";

const flowers = [
  { x: 13, y: 35, delay: -2, period: 13 },
  { x: 87, y: 48, delay: -7, period: 17 },
  { x: 15, y: 79, delay: -11, period: 19 },
  { x: 86, y: 81, delay: -4, period: 15 },
];
const butterflies = [{ x: 17, y: 53 }, { x: 83, y: 65 }, { x: 25, y: 15 }];
const styleAt = (x: number, y: number) => ({ left: x + "%", top: y + "%" });

function Dandelion({ x, y }: { x: number; y: number }) {
  const [burst, setBurst] = useState(0);
  return <button type="button" className="garden-dandelion" style={styleAt(x,y)} aria-label="Release dandelion seeds" onClick={() => setBurst(n => n + 1)}>
    <span className="garden-dandelion-art" aria-hidden="true" />
    {burst > 0 && <span key={burst} className="garden-seeds" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ "--dx": Math.cos(i * Math.PI / 6) * (42 + i * 4) + "px", "--dy": Math.sin(i * Math.PI / 6) * 52 - 42 + "px", "--delay": i * 25 + "ms" } as CSSProperties} />)}
    </span>}
  </button>;
}

function Butterfly({ x, y, index }: { x: number; y: number; index: number }) {
  const [flight, setFlight] = useState(0);
  const [flying, setFlying] = useState(false);
  useEffect(() => {
    if (!flying) return;
    const timer = window.setTimeout(() => setFlying(false), 1800);
    return () => window.clearTimeout(timer);
  }, [flight, flying]);
  function fly() { setFlight(n => n + 1); setFlying(true); }
  return <button type="button" className={"garden-butterfly" + (index === 2 ? " garden-desktop-only" : "")} style={styleAt(x,y)} aria-label="Send butterfly flying" onClick={fly} onPointerEnter={e => { if (e.pointerType === "mouse" && !flying) fly(); }}>
    <span key={flight} className={flying ? "garden-flight is-flying" : "garden-flight"} onAnimationEnd={e => { if (e.target === e.currentTarget) setFlying(false); }}>
      <span className="garden-wing garden-wing-left" /><span className="garden-wing garden-wing-right" /><span className="garden-butterfly-body"/>
    </span>
  </button>;
}

export function CelestialGarden({ tightened = false }: { tightened?: boolean }) {
  return <div className={"celestial-garden" + (tightened ? " is-tightened" : "")} aria-label="Celestial garden">
    <div className="garden-vine garden-vine-left" aria-hidden="true" /><div className="garden-vine garden-vine-right" aria-hidden="true" />
    <div className="garden-vine garden-vine-top" aria-hidden="true" /><div className="garden-vine garden-vine-bottom" aria-hidden="true" />
    {flowers.map(({ x,y,delay,period }, i) => <span key={i} aria-hidden="true" className={"garden-lily" + (i === 3 ? " garden-desktop-only" : "")} style={{ ...styleAt(x,y), "--bloom-delay": delay+"s", "--bloom-period": period+"s" } as CSSProperties} />)}
    <Dandelion x={14} y={65} /><Dandelion x={85} y={32} />
    {butterflies.map((butterfly,index) => <Butterfly key={index} {...butterfly} index={index} />)}
  </div>;
}

export const BOTANICAL_VERTIGO_MS = 3000;

export function BotanicalVertigo({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, BOTANICAL_VERTIGO_MS);
    return () => window.clearTimeout(timer);
  }, [onComplete]);
  return <div className="botanical-vertigo" role="status" aria-live="polite">
    <div className="botanical-vertigo-art" aria-hidden="true" />
    <p>Botanical Vertigo</p><span>entering the casino…</span>
  </div>;
}
