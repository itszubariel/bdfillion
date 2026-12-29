import { useSyncExternalStore } from "react";
import { isMuted, onMuted, setMuted } from "@/lib/sound";

export function SoundToggle({ corner }: { corner: "top" | "bottom" }) {
  const muted = useSyncExternalStore(onMuted, isMuted, () => false);
  return (
    <button
      type="button"
      aria-pressed={!muted}
      aria-label="Sound"
      onClick={() => setMuted(!muted)}
      className={`fixed z-20 grid cursor-pointer place-items-center bg-panel text-foam hover:bg-[#322d3f] focus-visible:outline-3 focus-visible:outline-foam ${corner === "top" ? "top-14 right-1/2 mr-1 size-9 sm:top-17 lg:top-5 lg:right-auto lg:left-3 lg:mr-0 lg:size-12" : "bottom-3 left-3 size-12"}`}
    >
      <svg
        viewBox="0 0 12 12"
        className="size-6"
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden
      >
        <path d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z" />
        {muted ? (
          <path d="M7 4h1v1H7zM8 5h1v2H8zM7 7h1v1H7zM9 4h1v1H9zM9 7h1v1H9z" />
        ) : (
          <path d="M7 4h1v4H7zM9 2h1v8H9z" />
        )}
      </svg>
    </button>
  );
}
