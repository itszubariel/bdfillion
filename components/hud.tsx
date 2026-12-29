import { type RefObject, useEffect, useRef, useState } from "react";
import { ROUND, score } from "@/lib/game";
import type { Pick } from "@/lib/types";
import { tierFill } from "./tier-style";

function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - began) / 700));
      const value = Math.round(start + (target - start) * t);
      from.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

interface HudProps {
  depthRef: RefObject<HTMLSpanElement | null>;
  picks: Pick[];
}

export function Hud({ depthRef, picks }: HudProps) {
  const total = useCountUp(score(picks));
  return (
    <header className="fixed inset-x-0 top-3 z-10 mx-auto flex w-[min(100%-1.5rem,46rem)] animate-hud-in items-center justify-between gap-2 sm:top-5">
      <div className="notch min-w-22 bg-panel px-3.5 py-2 sm:min-w-30">
        <div className="text-lg/4 text-mist">Line</div>
        <span ref={depthRef} className="text-3xl/6 tabular-nums">
          0
        </span>
      </div>
      <ol
        className="flex gap-1 sm:gap-1.5"
        aria-label={`${picks.length} of ${ROUND} questions answered`}
      >
        {Array.from({ length: ROUND }, (_, i) => {
          const pick = picks[i];
          if (!pick)
            return (
              <li
                key={i}
                className={`size-4 border-2 border-panel sm:size-6 sm:border-3 ${i === picks.length ? "animate-pulse-dot bg-foam" : "bg-panel"}`}
              />
            );
          return (
            <li
              key={`${i}-done`}
              className={`size-4 animate-pop border-2 border-panel sm:size-6 sm:border-3 ${pick.tier === null ? "bg-coral" : tierFill[pick.tier]}`}
            />
          );
        })}
      </ol>
      <div className="notch min-w-22 bg-panel px-3.5 py-2 text-right sm:min-w-30">
        <div className="text-lg/4 text-mist">Score</div>
        <span className="text-3xl/6 tabular-nums">{total}</span>
      </div>
    </header>
  );
}
