import { useRef } from "react";
import { untilTomorrow } from "@/lib/game";
import { sounds } from "@/lib/sound";
import type { Mode } from "@/lib/types";
import { Button } from "./button";

interface QuitProps {
  mode: Mode;
  timed: boolean;
  onQuit: () => void;
}

export function Quit({ mode, timed, onQuit }: QuitProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => {
    sounds.press();
    dialog.current?.showModal();
  };
  const quit = () => {
    dialog.current?.close();
    onQuit();
  };
  return (
    <>
      <button
        type="button"
        aria-label="Quit"
        onClick={open}
        className="fixed top-14 left-1/2 z-20 ml-1 grid size-9 cursor-pointer place-items-center bg-panel text-foam hover:bg-[#322d3f] focus-visible:outline-3 focus-visible:outline-foam sm:top-17 lg:top-5 lg:right-3 lg:left-auto lg:ml-0 lg:size-12"
      >
        <svg
          viewBox="0 0 12 12"
          className="size-6"
          shapeRendering="crispEdges"
          fill="currentColor"
          aria-hidden
        >
          <path d="M2 2h2v2H2zM8 2h2v2H8zM4 4h1v1H4zM7 4h1v1H7zM5 5h2v2H5zM4 7h1v1H4zM7 7h1v1H7zM2 8h2v2H2zM8 8h2v2H8z" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="quit-title"
        className="m-auto w-[min(100%-2rem,28rem)] bg-transparent text-left text-foam backdrop:bg-ink/80 open:animate-card-in"
      >
        <div className="notch bg-panel-edge p-1">
          <div className="notch bg-panel p-6 sm:p-8">
            <h2 id="quit-title" className="text-4xl">
              Quit this run?
            </h2>
            <p className="mt-3">
              {mode === "practice"
                ? "Practice runs aren’t saved, so this one ends here."
                : `Your answers are saved. You can finish this run until the next one starts in ${untilTomorrow()}.`}
            </p>
            {mode === "daily" && timed && (
              <p className="mt-3 text-tier-4">
                The timer on this question keeps going while you’re away.
              </p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button look="main" onClick={() => dialog.current?.close()}>
                Stay
              </Button>
              <Button onClick={quit}>Quit</Button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
