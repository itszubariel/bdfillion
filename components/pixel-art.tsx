import type { Palette } from "@/lib/scene/sprites";

interface PixelArtProps {
  rows: string[];
  colors: Palette;
  className?: string;
}

export function PixelArt({ rows, colors, className }: PixelArtProps) {
  return (
    <svg
      viewBox={`0 0 ${rows[0]!.length} ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {Object.entries(colors).map(([cell, color]) => (
        <path
          key={cell}
          fill={color}
          d={rows
            .flatMap((row, y) =>
              [...row].flatMap((c, x) =>
                c === cell ? [`M${x} ${y}h1v1h-1z`] : [],
              ),
            )
            .join("")}
        />
      ))}
    </svg>
  );
}
