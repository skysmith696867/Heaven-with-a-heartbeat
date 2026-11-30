"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type TimepieceRealm = "silver" | "crimson";
const DURATION = 16000;
const FRAME_MS = 80;

function Hourglass({ realm, elapsed, opening, opened }: { realm: TimepieceRealm; elapsed: number; opening: boolean; opened: boolean }) {
  const id = useId().replace(/:/g, "");
  const last = realm === "silver" ? 15 : 10;
  const frame = opening || opened ? Math.min(last, Math.floor(elapsed / FRAME_MS)) : 0;
  const drain = Math.max(0, Math.min(1, (elapsed - last * FRAME_MS) / (DURATION - last * FRAME_MS)));
  const color = realm === "silver" ? "#9ecbff" : "#ff526e";
  return <div className="celestial-hourglass" data-flip-frame={frame} data-drain={drain.toFixed(3)} aria-label="Celestial hourglass">
    <span className="timepiece-hourglass-art" style={{ "--timepiece-frame": (frame / 15 * 100) + "%" } as CSSProperties} />
    {(opening || opened) && frame === last && <svg className="timepiece-stardust" viewBox="0 0 100 100" aria-hidden="true">
      <defs><clipPath id={id+"-upper"}><path d="M38 25Q50 20 62 25Q64 39 50 49Q36 39 38 25Z"/></clipPath>
        <clipPath id={id+"-lower"}><path d="M50 51Q34 63 38 77Q50 82 62 77Q66 63 50 51Z"/></clipPath>
        <linearGradient id={id+"-glow"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor={color}/></linearGradient></defs>
      <path d="M36 22H64V50H36Z" clipPath={"url(#"+id+"-upper)"} fill="#071022" opacity={drain*.50}/>
      <g clipPath={"url(#"+id+"-upper)"}><rect x="35" y={50-(1-drain)*18} width="30" height={(1-drain)*18} fill={"url(#"+id+"-glow)"} opacity=".38"/></g>
      <g clipPath={"url(#"+id+"-lower)"}><path d={`M35 80L35 ${80-drain*11}Q50 ${80-drain*24} 65 ${80-drain*11}L65 80Z`} fill={"url(#"+id+"-glow)"} opacity=".65"/></g>
      {opening && drain < 1 && <g fill={color}>{Array.from({length:9},(_,i)=><circle key={i} cx={50+Math.sin(i*2.7)*.65} cy={49+((elapsed/33+i*6)%27)} r={i%3===0?.85:.43} opacity={.45+(i%3)*.2}/>)}</g>}
    </svg>}
  </div>;
}

export function CelestialStopwatch({ realm, onRewind, compact = false }: { realm: TimepieceRealm; onRewind: () => void; compact?: boolean }) {
  const [frame, setFrame] = useState(0);
  const [rewinding, setRewinding] = useState(false);
  const [turn, setTurn] = useState(0);
  const raf = useRef<number | null>(null);
  const busy = useRef(false);
  const rim = useId().replace(/:/g,"");
  useEffect(() => () => { if (raf.current !== null) window.cancelAnimationFrame(raf.current); }, []);
  function rewind() {
    if (busy.current) return;
    busy.current=true;setRewinding(true);setFrame(0);setTurn(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(15);setTurn(-360);setRewinding(false);busy.current=false;onRewind();return;
    }
    const start=performance.now();
    const tick=(now:number)=>{
      const progress=Math.min(1,Math.max(0,(now-start)/960));
      setFrame(Math.min(15,Math.floor(progress*16)));
      setTurn(-360*progress);
      if(progress<1)raf.current=window.requestAnimationFrame(tick);
      else {raf.current=null;busy.current=false;setRewinding(false);onRewind();}
    };
    raf.current=window.requestAnimationFrame(tick);
  }
  return <button type="button" className={"celestial-stopwatch timepiece-"+realm+(compact?" is-compact":"")} aria-label="Turn back time to earlier pages" title="turn back time to earlier pages" aria-busy={rewinding} data-rewind-frame={frame} data-turn={turn.toFixed(1)} onClick={rewind}>
    {realm==="silver"?<span className="timepiece-stopwatch-art" style={{ "--timepiece-frame":frame/15*100+"%" } as CSSProperties}/>:<>
      <img className="timepiece-crimson-watch" src="/timepieces/crimson-stopwatch.png" alt="" />
      <svg className="timepiece-watch-overlay" viewBox="0 0 466 518" aria-hidden="true">
        <defs><path id={rim} d="M86 387Q233 521 380 387"/></defs>
        <text fill="#ffe7d4" fontFamily="Georgia,serif" fontSize="23" stroke="#401019" strokeWidth=".5" paintOrder="stroke"><textPath href={"#"+rim} startOffset="50%" textAnchor="middle">to earlier pages</textPath></text>
        <g transform={`rotate(${turn} 233 305)`} fill="none" stroke="#ffdfcf" strokeLinecap="round" strokeLinejoin="round">
          <path d="M233 305L234 231L227 249L234 231L241 249" strokeWidth="4"/>
          <path d="M233 305L291 263L280 263L291 263L288 275" strokeWidth="4.5"/>
        </g><circle cx="233" cy="305" r="5" fill="#fee8d7"/>
      </svg>
    </>}
  </button>;
}

export function CelestialTimepieces({ realm, elapsed, opening, opened, onRewind }: { realm: TimepieceRealm; elapsed: number; opening: boolean; opened: boolean; onRewind: () => void }) {
  const seconds=Math.max(0,Math.ceil((DURATION-elapsed)/1000));
  return <div className={"celestial-timepieces timepiece-"+realm} aria-label="Celestial timepieces">
    <CelestialStopwatch realm={realm} onRewind={onRewind}/>
    <div className="timepiece-countdown" data-seconds={seconds} aria-live="polite" aria-atomic="true"><span>scroll opens in</span><strong>{String(seconds).padStart(2,"0")}</strong></div>
    <Hourglass realm={realm} elapsed={elapsed} opening={opening} opened={opened}/>
  </div>;
}
