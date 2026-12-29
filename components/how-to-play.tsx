import type { RefObject } from "react";
import { ROUND, SECONDS, TIERS } from "@/lib/game";
import { Button } from "./button";
import { TierIcon } from "./tier-icon";
import { tierList } from "./tier-style";

export function HowToPlay({
  ref,
  size,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  size: { functions: number; questions: number };
}) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="how-title"
      className="m-auto w-[min(100%-2rem,32rem)] bg-transparent text-left text-foam backdrop:bg-ink/80 open:animate-card-in"
    >
      <div className="notch bg-panel-edge p-1">
        <div className="notch bg-panel p-6 sm:p-8">
          <h2 id="how-title" className="text-4xl">
            How to play
          </h2>
          <p className="mt-3">{`You get ${ROUND} questions and ${SECONDS} seconds for each. Type any BDFD function that fits.`}</p>
          <p className="mt-3">
            The fewer people who’d think of it, the deeper it falls and the more
            points you get. Wrong guesses only cost time, and you can’t use a
            function twice.
          </p>
          <p className="mt-3 text-mist">{`${size.questions} questions, all ${size.functions} functions. The daily run is the same for everyone.`}</p>
          <ul className="mt-5 grid gap-2.5">
            {tierList.map((tier) => (
              <li key={tier} className="flex items-center gap-3">
                <span className="grid w-12 place-items-center">
                  <TierIcon tier={tier} className="h-6" />
                </span>
                <span className="flex-1">{TIERS[tier].name}</span>
                <span className="tabular-nums">{`+${TIERS[tier].points}`}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-lg/5 text-mist">
            Fan-made, not affiliated with Bot Designer for Discord or Krillion.
          </p>
          <form method="dialog" className="mt-6">
            <Button type="submit" look="main">
              Got it
            </Button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
