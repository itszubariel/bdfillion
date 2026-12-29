export const FLOOR = 7000;
export const PX_PER_LINE = 2.4;
export const HOVER = 26;
export const worldY = (line: number) => line * PX_PER_LINE + HOVER;

export const ZONES = [
  { line: 0, name: "Command editor", bar: "#673ab7" },
  { line: 800, name: "Command Store", bar: "#c2418f" },
  { line: 1700, name: "Discord", bar: "#5865f2" },
  { line: 2600, name: "BDFD Wiki", bar: "#a8622e" },
  { line: 3500, name: "Canvas", bar: "#c93c62" },
  { line: 4400, name: "Voice", bar: "#2473c9" },
  { line: 5300, name: "Hosting", bar: "#248a5c" },
  { line: 6200, name: "Nil pointer", bar: "#3a2563" },
];

export const LANDMARKS = [
  { line: 70, text: "$title and $description, as always" },
  { line: 230, text: "my first command. do not touch" },
  { line: 420, text: "it works, no idea why" },
  { line: 620, text: "someone lost an $endif here" },
  { line: 950, text: "economy bot number 4,812" },
  { line: 1200, text: "copied it and changed the color" },
  { line: 1470, text: "9 stars, says it’s the best ping command" },
  { line: 1860, text: "read the pins. nobody reads the pins" },
  { line: 2120, text: "moving this to #bot-commands" },
  { line: 2390, text: "$slowmode is on. deep breaths" },
  { line: 2760, text: "came for one page. that was hours ago" },
  { line: 3020, text: "$giveRole is retired. see $roleGrant" },
  { line: 3290, text: "$calendarWeek has its own page. really" },
  { line: 3660, text: "moved it 1 pixel left. perfect" },
  { line: 3920, text: "moved it back" },
  { line: 4190, text: "the welcome card took 6 hours" },
  { line: 4560, text: "you’re muted" },
  { line: 4820, text: "whose mic is that" },
  { line: 5090, text: "$afkChannelID, population 14" },
  { line: 5460, text: "your bot lives in one of these" },
  { line: 5720, text: "please remember to add hosting time" },
  { line: 5980, text: "$uptime: longer than you’ve been awake" },
  { line: 6400, text: "$bitwise. nobody asked" },
  { line: 6650, text: "$skus. no logs, no witnesses" },
  { line: 6900, text: "last line. a perfect run ends here" },
];

type Rgb = [number, number, number];
interface Stop {
  at: number;
  color: string;
}

const SKY: Stop[] = [
  { at: -560, color: "#25105c" },
  { at: -380, color: "#45209a" },
  { at: -200, color: "#673ab7" },
  { at: 0, color: "#9a6cf0" },
];

const PAINTS: [top: string, bottom: string][] = [
  ["#17151d", "#1c1828"],
  ["#34195a", "#29134a"],
  ["#2d2f3d", "#242631"],
  ["#38221a", "#2a1811"],
  ["#4a1840", "#351032"],
  ["#122c56", "#0d2040"],
  ["#10322a", "#0b231d"],
  ["#0a0712", "#060508"],
];
const CODE: Stop[] = ZONES.flatMap(({ line }, i) => [
  { at: line, color: PAINTS[i]![0] },
  { at: (ZONES[i + 1]?.line ?? FLOOR + 1) - 1, color: PAINTS[i]![1] },
]);

const STEPS = 7;
const rgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

function makeRamp(stops: Stop[]) {
  const colors: Rgb[] = [];
  stops.slice(0, -1).forEach((stop, i) => {
    const from = rgb(stop.color);
    const to = rgb(stops[i + 1]!.color);
    for (let s = 0; s < STEPS; s++)
      colors.push(from.map((c, k) => c + (to[k]! - c) * (s / STEPS)) as Rgb);
  });
  colors.push(rgb(stops.at(-1)!.color));
  return (at: number, threshold: number): Rgb => {
    const clamped = Math.min(Math.max(at, stops[0]!.at), stops.at(-1)!.at);
    const i = Math.max(
      0,
      stops.findLastIndex(
        (stop, k) => stop.at <= clamped && k < stops.length - 1,
      ),
    );
    const span = stops[i + 1]!.at - stops[i]!.at;
    const position = (i + (clamped - stops[i]!.at) / span) * STEPS;
    return colors[
      Math.min(colors.length - 1, Math.floor(position + threshold))
    ]!;
  };
}

export const skyColor = makeRamp(SKY);
export const codeColor = makeRamp(CODE);
