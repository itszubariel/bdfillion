import { type CSSProperties, useEffect, useRef } from "react";
import { count, LINES_PER_POINT, ROUND, TIERS } from "@/lib/game";
import type { GameView, Pick } from "@/lib/types";
import { BottomBar } from "./bottom-bar";
import { Button } from "./button";
import { TierIcon } from "./tier-icon";
import { tierText } from "./tier-style";

const after = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

interface RevealProps {
  reveal: NonNullable<GameView["reveal"]>;
  picks: Pick[];
  leaving: boolean;
  error: string;
  onNext: () => void;
}

export function Reveal({
  reveal: { answer, timedOut },
  picks,
  leaving,
  error,
  onNext,
}: RevealProps) {
  const { tier, points } = picks.at(-1)!;
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => next.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <section
        className={`text-center on-scene ${leaving ? "animate-gone" : ""}`}
      >
        {tier !== null && (
          <div className="mb-2 flex justify-center sm:mb-3">
            <div className="animate-pop">
              <TierIcon tier={tier} className="h-11 animate-bob sm:h-18" />
            </div>
          </div>
        )}
        <h2
          id="outcome"
          style={after(90)}
          className={`animate-pop text-big text-balance ${tier === null ? "text-coral" : tierText[tier]}`}
        >
          {tier !== null
            ? TIERS[tier].name
            : timedOut
              ? "Bot offline"
              : "Skipped"}
        </h2>
        {answer && tier !== null ? (
          <>
            <p
              style={after(220)}
              className="mt-3 animate-rise text-3xl/8 sm:mt-4"
            >
              <span id="points">{`+${points}`}</span>
              <span className="text-mist">{` and ${count(points * LINES_PER_POINT)} lines deeper`}</span>
            </p>
            <p
              style={after(300)}
              className="mt-1 animate-rise text-2xl/7 text-mist"
            >
              {TIERS[tier].quip}
            </p>
            <p
              style={after(420)}
              className="mt-4 animate-rise text-2xl/7 wrap-anywhere text-accent"
            >
              {answer.signature}
            </p>
            <p
              style={after(480)}
              className="mx-auto mt-1 max-w-[52ch] animate-rise"
            >
              {answer.description}
            </p>
          </>
        ) : (
          <p style={after(220)} className="mt-4 animate-rise text-2xl/7">
            {timedOut
              ? "Your hosting time ran out."
              : "No points for this one."}
          </p>
        )}
      </section>
      <BottomBar leaving={leaving}>
        <p role="alert" className="mb-2 text-center text-coral empty:hidden">
          {error}
        </p>
        <div className="mx-auto grid max-w-md">
          <Button
            ref={next}
            look="main"
            size="large"
            aria-describedby="outcome"
            onClick={onNext}
          >
            {picks.length >= ROUND ? "See your run" : "Next question"}
          </Button>
        </div>
      </BottomBar>
    </>
  );
}
