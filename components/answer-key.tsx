import { useState } from "react";
import { TIERS } from "@/lib/game";
import type { Note, Tier } from "@/lib/types";
import { tierList, tierText } from "./tier-style";

const colorOf = (points: number) =>
  tierText[tierList.find((tier: Tier) => TIERS[tier].points === points) ?? 0];

export function AnswerKey({
  answers,
  onPick,
}: {
  answers: Note[];
  onPick: (name: string) => void;
}) {
  const [open, setOpen] = useState(() => innerWidth >= 1200);
  return (
    <aside
      aria-label="Answers for testing"
      className={`fixed right-3 z-30 flex max-w-[calc(100vw-1.5rem)] flex-col items-end ${open ? "top-24 bottom-40 w-72" : "top-14 sm:top-24"}`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="cursor-pointer bg-tier-4 px-3 py-1.5 text-ink focus-visible:outline-3 focus-visible:outline-foam"
      >
        {open ? "Hide answers" : "Answers"}
      </button>
      {open && (
        <ul className="min-h-0 w-full overflow-y-auto overscroll-contain bg-ink/95">
          {answers.map(({ name, points, description }) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => onPick(name)}
                className="w-full cursor-pointer border-b-2 border-foam/10 px-3 py-2 text-left hover:bg-foam/10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-foam"
              >
                <span
                  className={`flex justify-between gap-2 ${colorOf(points)}`}
                >
                  <span className="min-w-0 wrap-anywhere">{`$${name}`}</span>
                  <span>{points}</span>
                </span>
                <span className="line-clamp-2 text-lg/5 text-mist">
                  {description}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
