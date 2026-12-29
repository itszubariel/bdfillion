import { useRef } from "react";
import { REPO } from "@/lib/game";
import { sounds } from "@/lib/sound";
import type { DailyStatus, HomeInfo, Mode } from "@/lib/types";
import { Button } from "./button";
import { HowToPlay } from "./how-to-play";

const labels: Record<DailyStatus, string> = {
  new: "Start bot",
  started: "Keep going",
  done: "See results",
};

const link =
  "underline hover:text-accent focus-visible:outline-3 focus-visible:outline-foam";

interface HomeProps {
  info: HomeInfo;
  size: { functions: number; questions: number };
  day: number;
  leaving: boolean;
  error: string;
  onStart: (mode: Mode) => void;
}

export function Home({
  info: { status, streak, best },
  size,
  day,
  leaving,
  error,
  onStart,
}: HomeProps) {
  const help = useRef<HTMLDialogElement>(null);
  const openHelp = () => {
    sounds.press();
    help.current?.showModal();
  };
  return (
    <main
      className={`grid h-dvh grid-rows-[minmax(0,60dvh)_minmax(min-content,1fr)] overflow-hidden text-center ${leaving ? "pointer-events-none" : ""}`}
    >
      <div
        className={`px-4 pt-[clamp(1.5rem,7dvh,5rem)] ${leaving ? "animate-up-gone" : "animate-hud-in"}`}
      >
        <h1 aria-label="BDFillion" className="text-logo logo-shadow">
          {[..."BDFillion"].map((letter, i) => (
            <span
              key={i}
              aria-hidden
              style={{ animationDelay: `${i * -0.22}s` }}
              className={`inline-block animate-letter ${i < 3 ? "text-foam" : "text-accent"}`}
            >
              {letter}
            </span>
          ))}
        </h1>
        <p className="mx-auto mt-9 max-w-[34ch] short:hidden text-2xl/6 text-balance on-scene sm:text-3xl/7">
          Name a BDFD function. The rarer it is, the deeper into the code it
          falls.
        </p>
      </div>
      <div
        className={`mx-auto flex w-[min(100%-2rem,26rem)] flex-col pb-4 sm:pb-8 short:w-[min(100%-2rem,42rem)] short:pb-3 ${leaving ? "animate-down-gone" : "animate-bar-in"}`}
      >
        <div className="max-h-17 min-h-4 flex-1" />
        <div className="grid gap-3 short:grid-cols-2 short:items-center">
          <div className="grid animate-bob">
            <Button look="main" size="large" onClick={() => onStart("daily")}>
              {labels[status]}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={() => onStart("practice")}>Practice</Button>
            <Button onClick={openHelp}>How to play</Button>
          </div>
        </div>
        <p role="alert" className="mt-3 text-accent on-scene empty:hidden">
          {error}
        </p>
        <p className="mt-4 flex flex-wrap justify-center gap-x-5 on-scene short:mt-2">
          <span>{`Daily run #${day + 1}`}</span>
          {streak > 0 && (
            <span className="text-tier-4">{`${streak} day streak`}</span>
          )}
          {best > 0 && <span className="text-accent">{`Best ${best}`}</span>}
        </p>
        <p className="mt-auto px-14 pt-3 text-lg/5 text-balance on-scene sm:px-0 short:pt-1">
          Part of{" "}
          <a href="https://bdtools.xyz" className={link}>
            BDTools
          </a>
          , with the code on{" "}
          <a href={REPO} className={link}>
            GitHub
          </a>
          .
          <span className="hidden sm:inline short:hidden">
            {" "}
            Fan-made, not affiliated with Bot Designer for Discord or Krillion.
          </span>
        </p>
      </div>
      <HowToPlay ref={help} size={size} />
    </main>
  );
}
