"use client";

import { useEffect, useState, type CSSProperties } from "react";

const flowers = [
  { x: 10, y: 9, delay: -2, period: 13 },
  { x: 90, y: 12, delay: -7, period: 17 },
  { x: 10, y: 88, delay: -11, period: 19 },
  { x: 90, y: 88, delay: -4, period: 15 },
];
type VineSide = "left" | "right" | "top" | "bottom";
type Perch = { side: VineSide; along: number; mobileAlong: number };
// Each butterfly owns two distinct landing sections so simultaneous flights
// cannot reserve or occupy the same vine perch.
const butterflyPerches: Perch[][] = [
  [{side:"left",along:43,mobileAlong:46},{side:"right",along:47,mobileAlong:48}],
  [{side:"right",along:64,mobileAlong:63},{side:"left",along:77,mobileAlong:78}],
  [{side:"top",along:62,mobileAlong:62},{side:"bottom",along:67,mobileAlong:67}],
];
const styleAt = (x: number, y: number) => ({ left: x + "%", top: y + "%" });
const SEED_COUNT = 24;
const SEED_RECOVERY_MS = 2900;

function SeedGlyph({ angle = 0 }: { angle?: number }) {
  return <svg viewBox="0 0 24 32" aria-hidden="true" style={{ transform: "rotate(" + angle + "deg)" }}>
    <path d="M12 14 Q13 23 10 30" stroke="#e3c58d" strokeWidth=".8" fill="none" />
    <path d="M10 30l-1 1" stroke="#ffdb98" strokeWidth="2" strokeLinecap="round" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={"M12 14 Q" + (3+i*2.25) + " 6 " + (1+i*2.7) + " " + (Math.abs(i-4)*1.2+2)} fill="none" stroke={i%2 ? "#f8edff" : "#bdd6ff"} strokeWidth=".65" />)}
    <circle cx="12" cy="14" r="1.15" fill="#fff9d8"/>
  </svg>;
}

function Dandelion({ x, y }: { x: number; y: number }) {
  const [burst, setBurst] = useState(0);
  const [scattered, setScattered] = useState(false);
  useEffect(() => {
    if (!scattered) return;
    const timer = window.setTimeout(() => setScattered(false), SEED_RECOVERY_MS);
    return () => window.clearTimeout(timer);
  }, [scattered, burst]);
  function release() {
    if (scattered) return;
    setBurst(n => n + 1);
    setScattered(true);
  }
  return <button type="button" className={"garden-dandelion" + (scattered ? " is-scattered" : "")} style={styleAt(x,y)} aria-label="Release dandelion seeds" aria-disabled={scattered} onClick={release}>
    <svg className="garden-dandelion-art" viewBox="0 0 100 120" aria-hidden="true">
      <g className="garden-dandelion-sway">
      <path className="garden-dandelion-stem" d="M50 112 C33 95 67 77 53 62 S44 46 51 42" stroke="#82dc50" strokeWidth="2.1" strokeLinecap="round" fill="none"/>
      <path d="M50 112 C33 95 67 77 53 62 S44 46 51 42" stroke="#d3ff97" strokeWidth=".65" strokeLinecap="round" fill="none"/>
      <path d="M48 96 Q24 78 16 85 Q31 93 48 96 M52 91 Q72 74 83 79 Q70 91 52 91" stroke="#87cf54" strokeWidth=".8" fill="#497f35"/>
      <g className="garden-dandelion-head">
        {Array.from({ length: SEED_COUNT }, (_, i) => {
          const angle = i * 360 / SEED_COUNT;
          return <g key={i} transform={"translate(51 42) rotate(" + angle + ")"}><path d="M0 0L0 -28M0 -28q-11 -4 -13 -12M0 -28q-6 -10 -6 -15M0 -28v-17M0 -28q6 -10 6 -15M0 -28q11 -4 13 -12" stroke={i%3===0 ? "#b3cdff" : "#f6eaff"} strokeWidth=".7" fill="none"/><circle cy="-28" r="1.5" fill="#fff7ce"/></g>;
        })}
      </g><circle cx="51" cy="42" r="5" fill="#fbd994" stroke="#fff1d9"/>
      </g>
    </svg>
    {scattered && <span key={burst} className="garden-seeds" aria-hidden="true">
      {Array.from({ length: SEED_COUNT }, (_, i) => {
        const angle = i * Math.PI * 2 / SEED_COUNT;
        const distance = 55 + (i % 7)*10;
        return <span key={i} style={{ "--dx": Math.cos(angle)*distance + "px", "--dy": Math.sin(angle)*distance - 46 + "px", "--delay": i*15 + "ms", "--spin": (i%2 ? 85 : -90) + "deg" } as CSSProperties}><SeedGlyph angle={i*15} /></span>;
      })}
    </span>}
  </button>;
}

function Butterfly({ index }: { index: number }) {
  const [perch, setPerch] = useState(0);
  const point = butterflyPerches[index][perch];
  const [flight, setFlight] = useState(0);
  const [flying, setFlying] = useState(false);
  useEffect(() => {
    if (!flying) return;
    const timer = window.setTimeout(() => setFlying(false), 2400);
    return () => window.clearTimeout(timer);
  }, [flight, flying]);
  function fly() { if (!flying) {setFlight(n => n + 1); setPerch(n => 1-n); setFlying(true);} }
  return <button type="button" className={"garden-butterfly" + (index === 2 ? " garden-desktop-only" : "")} data-vine={point.side} data-flying={flying} style={{ "--perch-along":point.along+"%", "--mobile-along":point.mobileAlong+"%" } as CSSProperties} aria-label="Send butterfly flying" onClick={fly}>
    <span key={flight} className={flying ? "garden-flight is-flying" : "garden-flight"} onAnimationEnd={e => { if (e.target === e.currentTarget) setFlying(false); }}>
      <span className="garden-wing garden-wing-left" /><span className="garden-wing garden-wing-right" /><span className="garden-butterfly-body"/>
    </span>
  </button>;
}

export function CelestialGarden({ tightened = false }: { tightened?: boolean }) {
  return <div className={"celestial-garden" + (tightened ? " is-tightened" : "")} aria-label="Celestial garden">
    <div className="garden-decoration" aria-hidden="true">
    <div className="garden-vine garden-vine-left" aria-hidden="true" /><div className="garden-vine garden-vine-right" aria-hidden="true" />
    <div className="garden-vine garden-vine-top" aria-hidden="true" /><div className="garden-vine garden-vine-bottom" aria-hidden="true" />
    {flowers.map(({ x,y,delay,period }, i) => <span key={i} aria-hidden="true" className={"garden-lily garden-lily-"+i + (i === 1 || i === 2 ? " garden-desktop-only" : "")} style={{ ...styleAt(x,y), "--bloom-delay": delay+"s", "--bloom-period": period+"s" } as CSSProperties} />)}
    </div>
    <div className="garden-interactions">
    <Dandelion x={14} y={65} /><Dandelion x={85} y={32} />
    {butterflyPerches.map((_,index) => <Butterfly key={index} index={index} />)}
    </div>
  </div>;
}

export const BOTANICAL_VERTIGO_MS = 3000;

export function BotanicalVertigo({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, BOTANICAL_VERTIGO_MS);
    return () => window.clearTimeout(timer);
  }, [onComplete]);
  return <div className="botanical-vertigo" role="status" aria-live="polite">
    <div className="botanical-vertigo-art" aria-hidden="true">
      {Array.from({length: 8}, (_,i)=><div key={i} className="botanical-ring" style={{ "--ring":i, "--turn": i%2 ? "-150deg":"150deg" } as CSSProperties}/>)}
    </div>
    <p>Botanical Vertigo</p><span>entering the casino…</span>
  </div>;
}
