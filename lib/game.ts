import type { Pick, Tier } from "./types";

export const TIERS: Record<
  Tier,
  { name: string; points: number; square: string; quip: string }
> = {
  0: {
    name: "Ping command",
    points: 10,
    square: "⬜",
    quip: "Every bot ever made has this one.",
  },
  1: {
    name: "Store template",
    points: 25,
    square: "🟦",
    quip: "Half the Command Store runs on it.",
  },
  2: {
    name: "Wiki reader",
    points: 45,
    square: "🟩",
    quip: "Someone kept the wiki tab open.",
  },
  3: {
    name: "Changelog lurker",
    points: 70,
    square: "🟪",
    quip: "You read patch notes for fun, don’t you?",
  },
  4: {
    name: "One in a BDFillion",
    points: 100,
    square: "🟨",
    quip: "Even the wiki forgot about this one.",
  },
};

export const ROUND = 7;
export const SECONDS = 25;
export const LEAD = 3000;
export const LINES_PER_POINT = 10;
export const DAY = 86_400_000;
const FIRST_DAY = Date.UTC(2026, 11, 29) / DAY;

export const today = () => Math.floor(Date.now() / DAY) - FIRST_DAY;
export const score = (picks: Pick[]) =>
  picks.reduce((sum, pick) => sum + pick.points, 0);

export const count = (value: number) =>
  Math.round(value).toLocaleString("en-US");

export const SITE = "https://bdfillion.bdtools.xyz";
export const REPO = "https://github.com/itszubariel/bdfillion";

export function shareText(day: number, picks: Pick[]) {
  const squares = picks
    .map(({ tier }) => (tier === null ? "⬛" : TIERS[tier].square))
    .join("");
  const total = score(picks);
  return `BDFillion #${day + 1}: line ${count(total * LINES_PER_POINT)}, ${total}/700\n${squares}\n${SITE}`;
}

export function untilTomorrow() {
  const minutes = Math.ceil((DAY - (Date.now() % DAY)) / 60_000);
  return minutes >= 60
    ? `${Math.floor(minutes / 60)} h ${minutes % 60} min`
    : `${minutes} min`;
}

export function verdict(total: number) {
  if (total >= 600)
    return "Almost nobody gets this far down. Do you write the wiki?";
  if (total >= 420) return "Great run. Most of these never come up in chat.";
  if (total >= 220)
    return "Good run. The weird wiki pages will take you further.";
  if (total > 0) return "You know the classics. The obscure ones go deeper.";
  return "Your bot never left line 0. Practice runs are unlimited.";
}
