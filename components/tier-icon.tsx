import {
  BOOK,
  CART,
  GEM,
  PADDLE,
  type Palette,
  SCROLL,
} from "@/lib/scene/sprites";
import type { Tier } from "@/lib/types";
import { PixelArt } from "./pixel-art";

const icons: Record<Tier, { rows: string[]; colors: Palette }> = {
  0: { rows: PADDLE, colors: { k: "#c3bfcc", w: "#ffffff", h: "#8d8799" } },
  1: { rows: CART, colors: { k: "#7d9bff", w: "#dfe6ff" } },
  2: { rows: BOOK, colors: { k: "#57f287", w: "#e3ffec", l: "#2fa85a" } },
  3: { rows: SCROLL, colors: { k: "#ff7ad1", w: "#ffe6f6", l: "#c23f94" } },
  4: { rows: GEM, colors: { k: "#ffd75e", w: "#fff6d6", l: "#e0a324" } },
};

export function TierIcon({
  tier,
  className,
}: {
  tier: Tier;
  className?: string;
}) {
  return <PixelArt {...icons[tier]} className={className} />;
}
