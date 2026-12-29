import {
  BOOK,
  BOT,
  BOT_BLINK,
  BOT_SAD,
  BUBBLE,
  CART,
  CLOCK,
  EMBED,
  GLYPHS,
  HEART,
  MIC,
  NIL,
  paint,
  type Palette,
  PENCIL,
  SCROLL,
} from "./sprites";
import { BAR, paintBackdrops, TILE } from "./backdrops";
import { hashed as random } from "./random";
import {
  codeColor,
  FLOOR,
  HOVER,
  PX_PER_LINE,
  skyColor,
  worldY,
  ZONES,
} from "./world";

const PIXEL = 3;
const SKY_HEIGHT = 1500;
const DECK = -21;
const HOSTING = { from: 5325, to: 6175 };
const SYNTAX = [
  "#ff7ad1",
  "#d0bcff",
  "#57f287",
  "#ffd75e",
  "#7d9bff",
  "#c9c3d6",
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16,
);
const BOT_COLORS: Palette = {
  k: "#130f1c",
  y: "#f3ecff",
  o: "#a582f5",
  t: "#3a1d80",
  w: "#8dffb4",
  p: "#57f287",
  r: "#ff6b7d",
};

type Mode = "home" | "hop" | "swim" | "chase" | "rest";

export interface Actors {
  stage: HTMLElement;
  art: HTMLCanvasElement;
  world: HTMLElement;
  bot: HTMLElement;
  face: HTMLCanvasElement;
  glow: HTMLElement;
  tag: HTMLElement;
  label: HTMLElement;
}

export interface Dive {
  to: number;
  tag?: string;
  color?: string;
  startY?: number;
  stops?: number[];
  onPass?: (index: number) => void;
}

interface Creature {
  image: HTMLCanvasElement;
  depth: number;
  x: number;
  speed: number;
  sway: number;
  scale: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  age: number;
  color: string;
  glyph: HTMLCanvasElement | null;
}

interface ActiveDive extends Dive {
  from: number;
  offset: number;
  elapsed: number;
  duration: number;
  passed: number;
  done: () => void;
}

const between = (low: number, high: number) =>
  low + Math.random() * (high - low);
const SPEED_UP = 0.16;
const SLOW_DOWN = 0.3;
const glide = (t: number) => {
  const top = 1 / (1 - (SPEED_UP + SLOW_DOWN) / 2);
  if (t < SPEED_UP) return (top * t * t) / (2 * SPEED_UP);
  if (t > 1 - SLOW_DOWN) return 1 - (top * (1 - t) ** 2) / (2 * SLOW_DOWN);
  return top * (t - SPEED_UP / 2);
};
const wrap = (value: number, span: number) => ((value % span) + span) % span;

function herd(
  count: number,
  seed: number,
  top: number,
  bottom: number,
  rows: string[],
  colors: Palette,
  speed: number,
  sway: number,
  scale = 1,
): Creature[] {
  const image = paint(rows, colors);
  return Array.from({ length: count }, (_, i) => ({
    image,
    scale,
    sway,
    depth: top + ((i + random(seed + i)) / count) * (bottom - top),
    x: random(seed + i * 3.7),
    speed:
      speed *
      (0.6 + random(seed + i * 5.1) * 0.8) *
      (random(seed + i * 9.3) > 0.5 ? 1 : -1),
  }));
}

function paintGradient() {
  const rows = Math.ceil((SKY_HEIGHT + worldY(FLOOR) + 2000) / PIXEL);
  const strip = new ImageData(4, rows);
  const first = -SKY_HEIGHT / PIXEL;
  for (let row = 0; row < rows; row++) {
    const y = (row + first) * PIXEL;
    const ramp = y < 0 ? skyColor : codeColor;
    const at = y < 0 ? y : (y - HOVER) / PX_PER_LINE;
    for (let x = 0; x < 4; x++)
      strip.data.set(
        [...ramp(at, BAYER[((row & 3) << 2) + x]!), 255],
        (row * 4 + x) * 4,
      );
  }
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = rows;
  canvas.getContext("2d")!.putImageData(strip, 0, 0);
  return canvas;
}

export class FallScene {
  private art: CanvasRenderingContext2D;
  private faces: Record<"open" | "blink" | "sad", HTMLCanvasElement>;
  private face = "";
  private gradient: CanvasPattern;
  private backdrops = paintBackdrops();
  private bubbles = paint(BUBBLE, { k: "#b591ff", w: "#e9dcff" });
  private nil = ["#ff7ad1", "#673ab7"].map((k) => paint(NIL, { k }));
  private glyphs = GLYPHS.map((rows) => paint(rows, { k: "#8f82b8" }));
  private bright = GLYPHS.flatMap((rows) =>
    SYNTAX.slice(0, 4).map((k) => paint(rows, { k })),
  );
  private creatures: Creature[];
  private particles: Particle[] = [];
  private width = 0;
  private height = 0;
  private columns = 0;
  private rows = 0;
  private frame = 0;
  private last = 0;
  private time = 0;
  private mode: Mode = "home";
  private mood: "open" | "sad" = "open";
  private depth = 0;
  private camera: number | null = null;
  private bot = { x: 0, y: 0, vx: 0, turn: 0 };
  private hop = 0;
  private spin = 0;
  private shake = 0;
  private dived: ActiveDive | null = null;
  private tagWidth = 0;
  private still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private observer: ResizeObserver;

  constructor(
    private actors: Actors,
    private onDepth: (depth: number) => void,
    private onCrash: () => void,
  ) {
    this.art = actors.art.getContext("2d", { alpha: false })!;
    this.faces = {
      open: paint(BOT, BOT_COLORS),
      blink: paint(BOT_BLINK, BOT_COLORS),
      sad: paint(BOT_SAD, BOT_COLORS),
    };
    this.gradient = this.art.createPattern(paintGradient(), "repeat")!;
    this.creatures = [
      ...herd(8, 11, 60, 740, BUBBLE, { k: "#3a3547", w: "#7d7592" }, 9, 4),
      ...herd(
        5,
        47,
        90,
        740,
        EMBED,
        {
          c: "#57f287",
          k: "#38334a",
          w: "#d9d2ea",
          l: "#6b6383",
          b: "#7d9bff",
          g: "#5865f2",
        },
        7,
        6,
      ),
      ...herd(
        10,
        31,
        860,
        1640,
        CART,
        { k: "#ff9ed6", w: "#7a2f63" },
        20,
        3,
        2,
      ),
      ...herd(
        10,
        23,
        1760,
        2540,
        HEART,
        { k: "#ff6b7d", w: "#ffd0d6" },
        8,
        9,
        2,
      ),
      ...herd(
        7,
        29,
        1760,
        2540,
        BUBBLE,
        { k: "#5865f2", w: "#dfe3ff" },
        11,
        6,
        2,
      ),
      ...herd(
        9,
        59,
        2660,
        3440,
        BOOK,
        { k: "#e0a05c", w: "#fff0d8", l: "#c79a6a" },
        7,
        9,
        2,
      ),
      ...herd(
        6,
        83,
        2660,
        3440,
        SCROLL,
        { k: "#d9c08a", w: "#fff6df", l: "#a98f5c" },
        9,
        8,
        2,
      ),
      ...herd(
        12,
        101,
        3560,
        4340,
        PENCIL,
        {
          p: "#ff9ec0",
          w: "#fff0f5",
          k: "#ffd75e",
          l: "#e0a324",
          t: "#f2cfa0",
        },
        10,
        9,
        2,
      ),
      ...herd(
        11,
        109,
        4460,
        5240,
        MIC,
        { k: "#9cc8ff", w: "#ffffff", c: "#4f8fd9" },
        9,
        8,
        2,
      ),
      ...herd(
        9,
        71,
        5360,
        6140,
        CLOCK,
        { k: "#2f7d6b", w: "#9fe3cf" },
        8,
        7,
        2,
      ),
      ...herd(15, 97, 6260, 6930, NIL, { k: "#5a3a9c" }, 6, 6, 2),
    ];
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(actors.stage);
    this.resize();
    this.frame = requestAnimationFrame(this.tick);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.dived?.done();
    this.dived = null;
  }

  home() {
    this.finish();
    this.mode = "home";
    this.mood = "open";
    this.setDepth(0);
  }

  launch() {
    this.mode = this.still ? "swim" : "hop";
    this.hop = 0;
  }

  swim() {
    if (this.mode !== "hop") this.mode = "swim";
    this.mood = "open";
  }

  sulk() {
    this.mode = "rest";
    this.mood = "sad";
  }

  dive(dive: Dive) {
    this.finish();
    const distance = Math.abs(dive.to - this.depth);
    if (!distance) return Promise.resolve();
    if (dive.tag) {
      this.actors.label.textContent = dive.tag;
      this.actors.tag.style.setProperty(
        "--length",
        String(dive.tag.length + 3),
      );
      this.actors.tag.style.visibility = "visible";
      this.tagWidth = this.actors.tag.offsetWidth;
      this.mode = "chase";
    }
    return new Promise<void>((done) => {
      const duration = this.still
        ? 0.01
        : dive.tag
          ? 1.5 + distance * 0.0037
          : Math.min(1.9, 0.7 + distance * 0.0006);
      const screenY = worldY(this.depth) - (this.camera ?? 0);
      this.dived = {
        ...dive,
        from: this.depth,
        offset: dive.startY === undefined ? 0 : dive.startY - screenY,
        elapsed: 0,
        duration,
        passed: 0,
        done,
      };
    });
  }

  finish() {
    const dive = this.dived;
    if (!dive) return;
    this.dived = null;
    this.setDepth(dive.to);
    while (
      dive.stops &&
      dive.passed < dive.stops.length &&
      dive.stops[dive.passed]! <= dive.to
    )
      dive.onPass?.(dive.passed++);
    if (dive.tag) this.land(dive);
    dive.done();
  }

  private land({ to, from, color = "#ffffff" }: ActiveDive) {
    this.actors.tag.style.visibility = "hidden";
    this.mode = "rest";
    const size = Math.min(1, (to - from) / 1000);
    if (!this.still) {
      this.shake = 5 + size * 9;
      if (size > 0.6) this.spin = size > 0.9 ? 2 : 1;
    }
    const y = worldY(to);
    const count = 34 + Math.round(size * 60);
    for (let i = 0; i < count; i++) {
      const paper = i % 3 === 0;
      this.particles.push({
        x: this.width / 2 + between(-0.5, 0.5) * this.tagWidth,
        y: y + between(-22, 22),
        vx: between(-1, 1) * (120 + size * 240),
        vy: between(-1, 0.5) * (120 + size * 200),
        size: Math.round(between(1, 4)),
        life: between(0.8, 2.2),
        age: 0,
        color,
        glyph: paper ? null : this.glyph(),
      });
    }
  }

  private setDepth(depth: number) {
    this.depth = depth;
    this.onDepth(depth);
  }

  private resize() {
    const { stage, art } = this.actors;
    this.width = stage.clientWidth;
    this.height = stage.clientHeight;
    this.columns = Math.ceil(this.width / PIXEL);
    this.rows = Math.ceil(this.height / PIXEL) + 1;
    art.width = this.columns;
    art.height = this.rows;
    art.style.width = `${this.columns * PIXEL}px`;
    art.style.height = `${this.rows * PIXEL}px`;
    this.art.imageSmoothingEnabled = false;
    this.camera = null;
  }

  private glyph() {
    return this.bright[Math.floor(Math.random() * this.bright.length)]!;
  }

  private bit(x: number, y: number) {
    this.particles.push({
      x,
      y,
      vx: between(-12, 12),
      vy: between(-90, -40),
      size: 1,
      life: 2.2,
      age: 0,
      color: "",
      glyph: this.glyph(),
    });
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.width || !this.height) return;
    if (!this.still) this.time += dt;
    const camera = this.move(dt);
    this.moveBot(camera, dt);
    this.draw(camera, dt);
  };

  private move(dt: number) {
    const dive = this.dived;
    let tagY = 0;
    if (dive) {
      dive.elapsed += dt;
      const t = Math.min(1, dive.elapsed / dive.duration);
      const eased = glide(t);
      const before = this.depth;
      this.setDepth(dive.from + (dive.to - dive.from) * eased);
      if (dive.tag) {
        const zone = ZONES.find(
          ({ line }) => line > before && line <= this.depth,
        );
        if (zone) this.breakThrough(worldY(zone.line), zone.bar);
      }
      tagY = worldY(this.depth) + dive.offset * (1 - eased);
      while (
        dive.stops &&
        dive.passed < dive.stops.length &&
        this.depth >= dive.stops[dive.passed]!
      )
        dive.onPass?.(dive.passed++);
      if (dive.tag && Math.random() < dt * 34)
        this.bit(
          this.width / 2 + between(-0.5, 0.5) * this.tagWidth,
          tagY - 20,
        );
    }

    const anchor =
      this.mode === "home" || this.mode === "hop"
        ? 0
        : this.mode === "swim" && !dive
          ? 0.3
          : this.mode === "rest" && this.depth < 250
            ? 0.04
            : 0.44;
    const visible = Math.min(this.height, innerHeight);
    const target =
      this.mode === "home" || this.mode === "hop"
        ? -visible * (visible < 600 ? 0.52 : 0.6)
        : worldY(this.depth) - this.height * anchor;
    const rate = this.still ? 1000 : dive ? (dive.tag ? 5 : 9) : 3.2;
    this.camera =
      this.camera === null
        ? target
        : this.camera + (target - this.camera) * (1 - Math.exp(-dt * rate));

    if (dive?.tag) {
      const sway = Math.sin(dive.elapsed * 3.1);
      const settle = Math.max(0.35, 1 - dive.elapsed / dive.duration);
      const pop = Math.min(1, dive.elapsed / 0.18);
      const x = this.width / 2 + sway * 18 * settle;
      this.actors.tag.style.transform = `translate3d(${x}px, ${tagY - this.camera}px, 0) translate(-50%, -50%) rotate(${Math.cos(dive.elapsed * 3.1) * 13 * settle}deg) scale(${0.6 + pop * 0.4})`;
      if (dive.elapsed >= dive.duration) this.finish();
    } else if (dive && dive.elapsed >= dive.duration) this.finish();

    return this.camera;
  }

  private moveBot(camera: number, dt: number) {
    const { width, height, time, bot } = this;
    const wide = width >= 900;
    const deckX = width / 2 - 48;
    const deckY = DECK - camera;
    let x = deckX;
    let y = deckY;
    let rate = 7;

    if (this.mode === "hop") {
      const before = this.hop;
      this.hop += dt / 0.75;
      const t = Math.min(1, this.hop);
      const end = 70 - camera;
      x = deckX - t * 90;
      y =
        deckY +
        (end - deckY) * t * t -
        Math.sin(Math.PI * Math.min(1, t * 1.15)) * 95;
      rate = 1000;
      bot.turn = -360 * t;
      if (before < 0.82 && this.hop >= 0.82) this.crash(x);
      if (t >= 1) {
        this.mode = "swim";
        bot.turn = 0;
      }
    } else if (this.mode === "swim") {
      const reach = Math.min(width * 0.36, 520);
      x = width / 2 + Math.cos(time * 0.55) * reach;
      y =
        height * 0.63 +
        Math.sin(time * 1.1) * height * 0.05 -
        (wide ? Math.abs(Math.cos(time * 0.55)) ** 3 * height * 0.24 : 0);
      rate = 2.2;
    } else if (this.mode === "chase") {
      const side = Math.sin(time * 1.1);
      const depthY = this.dived
        ? worldY(this.depth) +
          this.dived.offset *
            (1 - glide(Math.min(1, this.dived.elapsed / this.dived.duration)))
        : worldY(this.depth);
      x = width / 2 + side * Math.min(this.tagWidth / 2 + 30, width / 2 - 34);
      y = depthY - camera - 62 + Math.cos(time * 4) * 7;
      rate = 6;
    } else if (this.mode === "rest") {
      x = wide ? width / 2 - 340 : width * 0.86;
      y =
        height * (wide ? 0.3 : 0.2) +
        Math.sin(time * 1.8) * 8 +
        (this.mood === "sad" ? 14 : 0);
      rate = 3;
    }

    const ease = this.still
      ? 1
      : this.mode === "home"
        ? 1 - Math.exp(-dt * 12)
        : 1 - Math.exp(-dt * rate);
    const beforeX = bot.x;
    if (!bot.x && !bot.y) Object.assign(bot, { x, y });
    bot.x += (x - bot.x) * ease;
    bot.y += (y - bot.y) * ease;
    const speed = dt ? (bot.x - beforeX) / dt : 0;
    bot.vx += (speed - bot.vx) * Math.min(1, dt * 8);
    if (this.spin > 0) this.spin = Math.max(0, this.spin - dt * 1.6);

    const tilt =
      this.mode === "home" ? 0 : Math.max(-24, Math.min(24, bot.vx * 0.09));
    this.actors.bot.style.transform = `translate3d(${bot.x}px, ${bot.y}px, 0) rotate(${tilt + bot.turn + this.spin * 360}deg)`;
    this.actors.glow.style.opacity = String(
      Math.min(1, Math.max(0, (this.depth - 250) / 1500)),
    );

    const next =
      this.mood === "sad"
        ? "sad"
        : Math.floor(time * 8) % 31 === 0
          ? "blink"
          : "open";
    if (next !== this.face) {
      this.face = next;
      const ctx = this.actors.face.getContext("2d")!;
      ctx.clearRect(0, 0, 14, 14);
      ctx.drawImage(this.faces[next], 0, 0);
    }
    if (this.mode === "swim" && Math.random() < dt * 1.5)
      this.bit(bot.x, bot.y + camera - 20);
  }

  private breakThrough(y: number, color: string) {
    this.onCrash();
    if (this.still) return;
    this.shake = 8;
    for (let i = 0; i < 44; i++) {
      this.particles.push({
        x: this.width / 2 + between(-0.6, 0.6) * this.tagWidth,
        y: y + between(-16, 16),
        vx: between(-420, 420),
        vy: between(-320, 80),
        size: Math.round(between(2, 6)),
        life: between(0.6, 1.5),
        age: 0,
        color: i % 4 ? color : "#f5f1ff",
        glyph: null,
      });
    }
  }

  private crash(x: number) {
    this.onCrash();
    for (let i = 0; i < 46; i++) {
      this.particles.push({
        x: x + between(-26, 26),
        y: between(-6, 6),
        vx: between(-190, 190),
        vy: between(-330, -60),
        size: Math.round(between(1, 4)),
        life: between(0.5, 1),
        age: 0,
        color: i % 3 ? "#9a6cf0" : "#efe7ff",
        glyph: null,
      });
    }
    for (let i = 0; i < 20; i++)
      this.bit(x + between(-40, 40), between(30, 110));
  }

  private draw(camera: number, dt: number) {
    const { art, actors, columns, rows, time } = this;
    const top = Math.floor(camera / PIXEL);
    let jolt = 0;
    if (this.shake > 0.2) {
      jolt = Math.sin(this.last / 17) * this.shake;
      this.shake *= Math.exp(-dt * 7);
    }
    actors.art.style.transform = `translate3d(0, ${top * PIXEL - camera + jolt}px, 0) scale(${jolt ? 1.03 : 1})`;
    actors.world.style.transform = `translate3d(0, ${-camera + jolt}px, 0)`;

    this.gradient.setTransform(
      new DOMMatrix([1, 0, 0, 1, 0, -SKY_HEIGHT / PIXEL - top]),
    );
    art.fillStyle = this.gradient;
    art.fillRect(0, 0, columns, rows);
    const surface = -top;
    if (surface > 0) this.drawSky(surface, time);
    this.drawBackdrops(top, time);
    this.drawDust(top, time);
    this.drawRacks(top, time);
    this.drawCreatures(top, time);
    this.drawBars(top);
    if (surface > -BAR && surface < rows + 60) this.drawEditor(surface);
    if (worldY(FLOOR) / PIXEL - top < rows + 60)
      this.drawFloor(Math.round((worldY(FLOOR) + 48) / PIXEL) - top);
    this.drawParticles(top, dt);
  }

  private stamp(image: HTMLCanvasElement, x: number, y: number, scale = 1) {
    const w = image.width * scale;
    const h = image.height * scale;
    if (y > this.rows + h || y < -h || x > this.columns + w || x < -w) return;
    this.art.drawImage(
      image,
      Math.round(x - w / 2),
      Math.round(y - h / 2),
      w,
      h,
    );
  }

  private drawSky(surface: number, time: number) {
    const span = this.columns + 60;
    const spots = [
      [0.1, 0.5, 2],
      [0.42, 0.9, 1],
      [0.66, 0.36, 1],
      [0.86, 0.66, 2],
      [0.28, 0.22, 1],
    ] as const;
    for (const [x, height, scale] of spots) {
      this.stamp(
        this.bubbles,
        wrap(x * span + time * 1.6 * scale, span) - 30,
        surface - this.rows * height * 0.6 + Math.sin(time + x * 9) * 2,
        scale,
      );
    }
  }

  private band(index: number, top: number) {
    const next = ZONES[index + 1];
    const from = index ? Math.round(worldY(ZONES[index]!.line) / PIXEL) : 0;
    const to = next ? Math.round(worldY(next.line) / PIXEL) : from + 4000;
    return { from: from - top, to: to - top };
  }

  private drawBackdrops(top: number, time: number) {
    const { art, rows, columns } = this;
    this.backdrops.forEach((tile, i) => {
      const { from, to } = this.band(i, top);
      if (from >= rows || to <= 0) return;
      const start = Math.max(0, from);
      art.save();
      art.beginPath();
      art.rect(0, start, columns, Math.min(rows, to) - start);
      art.clip();
      const first =
        from + Math.max(0, Math.floor(-from / TILE.height)) * TILE.height;
      for (let y = first; y < Math.min(rows, to); y += TILE.height) {
        for (let x = 0; x < columns; x += TILE.width) art.drawImage(tile, x, y);
      }
      if (ZONES[i]!.name === "Voice") this.drawSpeakers(from, time);
      art.restore();
    });
  }

  private drawSpeakers(from: number, time: number) {
    const { art, columns, rows } = this;
    art.fillStyle = "#57f287";
    for (
      let row = Math.max(0, Math.floor(-from / 60));
      from + row * 60 < rows;
      row++
    ) {
      for (let column = 0; column * 84 < columns; column++) {
        if (
          random(
            row * 13 +
              column * 5 +
              Math.floor(time * 1.4 + random(row + column) * 9) * 3,
          ) < 0.72
        )
          continue;
        const x = column * 84 + 4;
        const y = from + row * 60 + 4;
        art.fillRect(x, y, 76, 1);
        art.fillRect(x, y + 51, 76, 1);
        art.fillRect(x, y, 1, 52);
        art.fillRect(x + 75, y, 1, 52);
      }
    }
  }

  private drawBars(top: number) {
    for (const { line, bar } of ZONES.slice(1)) {
      const y = Math.round(worldY(line) / PIXEL) - top - BAR / 2;
      if (y > this.rows || y < -BAR) continue;
      this.blocks(0, y, [
        [bar, 0, 0, this.columns, BAR],
        ["rgba(255,255,255,.4)", 0, 0, this.columns, 1],
        ["rgba(0,0,0,.4)", 0, BAR - 2, this.columns, 2],
        ["rgba(255,255,255,.8)", 7, 5, 3, 3],
        ["rgba(255,255,255,.5)", 12, 5, 3, 3],
        ["rgba(255,255,255,.3)", 17, 5, 3, 3],
      ]);
    }
  }

  private drawDust(top: number, time: number) {
    const { art, columns, rows } = this;
    art.fillStyle = "rgba(208, 188, 255, .3)";
    for (let i = 0; i < 56; i++) {
      const drift = 0.5 + random(i) * 0.5;
      const y = Math.round(
        wrap(random(i + 90) * rows * 3 - top * drift + time * 3 * drift, rows),
      );
      if (y + top < BAR + 4) continue;
      const x = Math.round(
        random(i + 200) * columns + Math.sin(time * 0.4 + i) * 3,
      );
      if (i % 5 === 0) art.drawImage(this.glyphs[(i / 5) % 4]!, x, y);
      else art.fillRect(x, y, 1, 1);
    }
  }

  private drawRacks(top: number, time: number) {
    const { art, columns, rows } = this;
    const start = Math.round(worldY(HOSTING.from) / PIXEL);
    const end = Math.round(worldY(HOSTING.to) / PIXEL);
    if (start - top > rows || end < top) return;
    const wide = this.width >= 640;
    const size = wide ? 46 : 13;
    const unit = 11;
    for (const x of [wide ? 30 : 6, columns - size - (wide ? 14 : 0)]) {
      const from = Math.max(start, top - unit);
      const first = Math.max(0, Math.floor((from - start) / unit));
      art.fillStyle = "#081613";
      art.fillRect(x - 2, start - top - 2, size + 4, end - start + 4);
      for (let i = first; start + i * unit < Math.min(end, top + rows); i++) {
        const y = start + i * unit - top;
        art.fillStyle = "#1b463d";
        art.fillRect(x, y, size, unit - 2);
        art.fillStyle = "#2a6457";
        art.fillRect(x, y, size, 1);
        for (let led = 0; led < 3; led++) {
          const lit =
            random(
              i * 5 + led + x + Math.floor(time * 3 + random(i + led) * 5),
            ) > 0.35;
          art.fillStyle = lit
            ? random(i + led * 31) > 0.85
              ? "#ffd75e"
              : "#57f287"
            : "#123029";
          art.fillRect(x + 2 + led * 3, y + 4, 2, 2);
        }
        if (wide) {
          art.fillStyle = "#123029";
          for (let vent = 0; vent < 7; vent++)
            art.fillRect(x + 16 + vent * 4, y + 3, 2, 4);
        }
      }
    }
  }

  private drawCreatures(top: number, time: number) {
    const span = this.columns + 100;
    for (const { depth, sway, x, speed, image, scale } of this.creatures) {
      const y =
        (worldY(depth) + Math.sin(time * 0.8 + x * 20) * sway) / PIXEL - top;
      if (y < -40 || y > this.rows + 40) continue;
      this.stamp(
        image,
        wrap(x * span + (time * speed) / PIXEL, span) - 50,
        y,
        this.width > 700 ? scale : 1,
      );
    }
  }

  private blocks(
    x: number,
    y: number,
    blocks: [string, number, number, number, number][],
  ) {
    for (const [color, dx, dy, w, h] of blocks) {
      this.art.fillStyle = color;
      this.art.fillRect(x + dx, y + dy, w, h);
    }
  }

  private drawEditor(surface: number) {
    const { columns } = this;
    this.blocks(0, surface, [
      ["#673ab7", 0, 0, columns, BAR],
      ["#c4a5ff", 0, 0, columns, 1],
      ["#3b1d80", 0, BAR - 2, columns, 2],
      ["#ffffff", 8, 6, 1, 1],
      ["#ffffff", 7, 7, 1, 1],
      ["#ffffff", 8, 8, 1, 1],
      ["#ffffff", 9, 5, 1, 1],
      ["#ffffff", 9, 9, 1, 1],
      ["#ffffff", 15, 6, 22, 3],
      ["#d0bcff", 40, 6, 13, 3],
    ]);
    this.blocks(columns - 24, surface, [
      ["#3b1d80", 0, 4, 14, 6],
      ["#57f287", 8, 5, 5, 4],
    ]);
    this.blocks(Math.round(columns / 2), surface, [
      ["#130f1c", 2, -30, 20, 30],
      ["#130f1c", 1, -29, 22, 28],
      ["#221e2c", 4, -27, 16, 23],
      ["#673ab7", 4, -27, 16, 4],
      ["#ff7ad1", 6, -21, 5, 2],
      ["#efe7ff", 12, -21, 5, 2],
      ["#ff7ad1", 6, -17, 7, 2],
      ["#57f287", 14, -17, 4, 2],
      ["#ff7ad1", 6, -13, 4, 2],
      ["#ffd75e", 11, -13, 7, 2],
      ["#7c5cff", 12, -9, 6, 3],
      ["#efe7ff", 11, -3, 2, 1],
    ]);
  }

  private drawFloor(start: number) {
    const { art, columns, rows } = this;
    art.fillStyle = "#1c0f3d";
    art.fillRect(0, start, columns, rows);
    art.fillStyle = "#673ab7";
    for (let x = 0; x < columns; x += 12) art.fillRect(x, start, 10, 3);
    const count = Math.max(4, Math.round(columns / 52));
    for (let i = 0; i < count; i++) {
      const scale = 2 + (i % 2);
      this.stamp(
        this.nil[i % 2]!,
        (i + 0.5) * (columns / count),
        start - 3 * scale,
        scale,
      );
    }
  }

  private drawParticles(top: number, dt: number) {
    const { art } = this;
    this.particles = this.particles.filter(
      (particle) => particle.age < particle.life,
    );
    for (const particle of this.particles) {
      particle.age += dt;
      const under = particle.y > 4;
      particle.vx *= Math.exp(-dt * (under ? 2.2 : 0.4));
      particle.vy += (under ? (particle.glyph ? -70 : 26) : 620) * dt;
      if (under) particle.vy *= Math.exp(-dt * 1.6);
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (particle.glyph && particle.y < 60) particle.age = particle.life;
      const x = Math.round(particle.x / PIXEL);
      const y = Math.round(particle.y / PIXEL) - top;
      if (particle.glyph) {
        art.drawImage(particle.glyph, x, y);
        continue;
      }
      art.fillStyle = particle.color;
      art.fillRect(x, y, particle.size, particle.size);
    }
  }
}
