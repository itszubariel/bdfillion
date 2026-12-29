import type { Tier } from "@/lib/types";

export const tierList = [0, 1, 2, 3, 4] as const satisfies readonly Tier[];
export const tierFill: Record<Tier, string> = {
  0: "bg-tier-0",
  1: "bg-tier-1",
  2: "bg-tier-2",
  3: "bg-tier-3",
  4: "bg-tier-4",
};
export const tierText: Record<Tier, string> = {
  0: "text-tier-0",
  1: "text-tier-1",
  2: "text-tier-2",
  3: "text-tier-3",
  4: "text-tier-4",
};
export const tierHex: Record<Tier, string> = {
  0: "#c3bfcc",
  1: "#7d9bff",
  2: "#57f287",
  3: "#ff7ad1",
  4: "#ffd75e",
};
