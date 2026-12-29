import { memo } from "react";
import { count, LINES_PER_POINT, TIERS } from "@/lib/game";
import { FLOOR, LANDMARKS, worldY, ZONES } from "@/lib/scene/world";
import type { Pick } from "@/lib/types";
import { TierIcon } from "./tier-icon";
import { tierFill, tierList, tierText } from "./tier-style";

const Titles = memo(function Titles() {
  return ZONES.slice(1).map(({ line, name }) => (
    <p
      key={line}
      style={{ top: worldY(line) }}
      className="absolute inset-x-0 -translate-y-1/2 text-center text-3xl/none on-scene sm:text-4xl/none"
    >
      {name}
    </p>
  ));
});

const Signs = memo(function Signs() {
  return LANDMARKS.map(({ line, text }, i) => (
    <p
      key={line}
      style={{ top: worldY(line) }}
      className={`absolute -translate-y-1/2 bg-ink/80 px-2.5 py-1 whitespace-nowrap text-foam/90 sm:text-2xl ${i % 2 ? "right-3 sm:right-[6%]" : "left-7 sm:left-[9%]"}`}
    >
      <span className="text-tier-3">$c</span>
      <span className="text-accent">[</span>
      {text}
      <span className="text-accent">]</span>
    </p>
  ));
});

const Gutter = memo(function Gutter() {
  return (
    <div className="absolute left-0 w-5 text-foam/45 sm:w-20">
      <div
        style={{ top: 42, height: worldY(FLOOR) }}
        className="absolute inset-x-0 border-r-3 border-foam/12 bg-ink/35"
      />
      {Array.from({ length: FLOOR / 50 + 1 }, (_, i) => (
        <div
          key={i}
          style={{ top: worldY(i * 50) }}
          className="absolute right-1.5 flex -translate-y-1/2 items-center text-lg/none sm:right-4"
        >
          <span className="hidden sm:inline">{count(i * 50)}</span>
          <span className="h-0.5 w-2 bg-current sm:hidden" />
        </div>
      ))}
    </div>
  );
});

interface WorldProps {
  picks: Pick[];
  playing: boolean;
  sinking: boolean;
  startDepth: number;
  passed: number;
}

export function World({
  picks,
  playing,
  sinking,
  startDepth,
  passed,
}: WorldProps) {
  const flags = picks.map((pick, i) => ({
    ...pick,
    depth: picks
      .slice(0, i + 1)
      .reduce((sum, { points }) => sum + points * LINES_PER_POINT, 0),
  }));

  return (
    <div
      className={`transition-opacity duration-500 ${playing ? "" : "opacity-0"}`}
    >
      <Gutter />
      <div
        className={`transition-opacity duration-600 ${sinking ? "" : "opacity-0"}`}
      >
        <Titles />
        <Signs />
        {tierList.map((tier, i) => {
          const lit = i < passed;
          return (
            <div
              key={tier}
              style={{
                top: worldY(startDepth + TIERS[tier].points * LINES_PER_POINT),
              }}
              className={`absolute left-1/2 w-[min(100vw-2.5rem,50rem)] -translate-x-1/2 -translate-y-1/2 ${tierText[tier]}`}
            >
              <div
                className={`h-[3px] bg-[repeating-linear-gradient(90deg,currentColor_0_11px,transparent_11px_18px)] transition-opacity duration-300 ${lit ? "" : "opacity-45"}`}
              />
              {lit && (
                <div className="absolute inset-x-0 -top-1 h-2.5 animate-[fade_0.6s_ease-out_reverse_forwards] bg-current" />
              )}
              <p
                className={`absolute right-2 bottom-2 flex items-center gap-2 text-xl/none transition-opacity duration-300 sm:text-2xl/none ${lit ? "" : "opacity-70"}`}
              >
                <TierIcon tier={tier} className="h-5" />
                {`${TIERS[tier].name}, +${TIERS[tier].points}`}
              </p>
            </div>
          );
        })}
      </div>
      {!sinking &&
        flags.map(
          ({ name, tier, depth }, i) =>
            name &&
            tier !== null &&
            i < flags.length - 1 && (
              <div
                key={name}
                style={{ top: worldY(depth) }}
                className="absolute right-0 flex -translate-y-1/2 animate-fade items-center gap-2 text-lg/none sm:text-xl/none"
              >
                <span
                  className={`hidden sm:inline ${tierText[tier]}`}
                >{`$${name}`}</span>
                <span className={`h-1 w-5 ${tierFill[tier]}`} />
              </div>
            ),
        )}
    </div>
  );
}
