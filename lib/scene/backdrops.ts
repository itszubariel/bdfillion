import { hashed } from "./random";

export const BAR = 14;
export const TILE = { width: 420, height: 480 };

type Draw = (
  box: (color: string, x: number, y: number, w: number, h: number) => void,
) => void;

const pick = (items: string[], seed: number) =>
  items[Math.floor(hashed(seed) * items.length)]!;

const editor: Draw = (box) => {
  const colors = [
    "#51294a",
    "#3f3a55",
    "#23503a",
    "#56481f",
    "#2c3a68",
    "#45405a",
  ];
  let indent = 0;
  for (let row = 0; row < 60; row++) {
    const roll = hashed(row + 3);
    if (roll < 0.16) continue;
    indent = Math.max(
      0,
      Math.min(3, indent + (roll > 0.8 ? 1 : roll < 0.38 ? -1 : 0)),
    );
    let x = 34 + indent * 12;
    const end = x + 30 + hashed(row * 3.3) ** 2 * 300;
    for (let part = 0; x < end; part++) {
      const size = 8 + Math.round(hashed(row * 17 + part) * 34);
      box(
        part ? pick(colors, row * 7 + part * 3) : colors[0]!,
        x,
        row * 8 + 2,
        size,
        3,
      );
      x += size + 4;
    }
  }
};

const store: Draw = (box) => {
  const stripes = ["#ff7ad1", "#ffd75e", "#57f287", "#7d9bff", "#ff9d5c"];
  for (let shelf = 0; shelf < 8; shelf++) {
    const floor = shelf * 60 + 56;
    let x = 6 + hashed(shelf) * 14;
    for (let i = 0; x < 390; i++) {
      const seed = shelf * 19 + i;
      const w = 30 + Math.round(hashed(seed) * 26);
      const h = 28 + Math.round(hashed(seed + 0.5) * 14);
      if (hashed(seed + 0.7) > 0.16 && x + w < 416) {
        box("#4d2a7c", x, floor - h, w, h);
        box(pick(stripes, seed + 0.2), x, floor - h, 2, h);
        box("#8a62bd", x + 5, floor - h + 4, w * 0.5, 2);
        box("#6b469c", x + 5, floor - h + 9, w * 0.7, 2);
        box("#6b469c", x + 5, floor - h + 13, w * 0.45, 2);
        box(pick(stripes, seed + 0.9), x + w - 12, floor - 8, 9, 5);
      }
      x += w + 8;
    }
    box("#7a3f86", 0, floor, 420, 3);
    box("#1f0d38", 0, floor + 3, 420, 2);
  }
};

const discord: Draw = (box) => {
  box("#22242e", 0, 0, 66, 480);
  for (let y = 8; y < 480; y += 15)
    box(
      hashed(y) > 0.85 ? "#5865f2" : "#3a3d4d",
      34,
      y,
      14 + hashed(y * 3) * 14,
      4,
    );
  const faces = [
    "#c2418f",
    "#2f9e64",
    "#c99a35",
    "#5865f2",
    "#c9683a",
    "#2f9aa8",
  ];
  let y = 8;
  for (let i = 0; y < 440; i++) {
    box(pick(faces, i * 3), 76, y, 14, 14);
    box("#d8dbea", 80, y + 5, 2, 3);
    box("#d8dbea", 84, y + 5, 2, 3);
    box(pick(faces, i * 3), 95, y, 18 + hashed(i) * 18, 4);
    const lines = 1 + Math.floor(hashed(i * 5) * 3);
    for (let k = 0; k < lines; k++)
      box("#4b4f63", 95, y + 7 + k * 7, 50 + hashed(i * 9 + k) * 190, 4);
    y += 10 + lines * 7;
    if (hashed(i * 7) > 0.55) {
      const w = 90 + hashed(i) * 70;
      box("#20222c", 95, y, w, 36);
      box(pick(faces, i + 40), 95, y, 3, 36);
      box("#7a80a0", 103, y + 6, w * 0.4, 4);
      box("#4b4f63", 103, y + 14, w * 0.6, 3);
      box("#4b4f63", 103, y + 20, w * 0.5, 3);
      box(pick(faces, i + 20), 95 + w - 24, y + 7, 17, 17);
      y += 42;
    }
    if (hashed(i * 11) > 0.6) {
      for (let k = 0; k < 3; k++)
        box(k ? "#373a4a" : "#3c4699", 95 + k * 19, y, 16, 8);
      y += 13;
    }
    y += 9;
  }
};

const library: Draw = (box) => {
  const spines = [
    "#a34b32",
    "#c98a3a",
    "#5f7d4a",
    "#3f6f7d",
    "#8a3f5c",
    "#d9b36a",
    "#6b4a8a",
  ];
  for (let shelf = 0; shelf < 10; shelf++) {
    const floor = shelf * 48 + 42;
    box("#22130d", 0, floor - 40, 420, 40);
    let x = 2;
    for (let i = 0; x < 412; i++) {
      const seed = shelf * 71 + i;
      if (hashed(seed + 0.3) < 0.08) {
        x += 16;
        continue;
      }
      const w = 5 + Math.floor(hashed(seed) * 7);
      const h = 24 + Math.floor(hashed(seed + 0.6) * 13);
      const color = pick(spines, seed + 0.1);
      box(color, x, floor - h, w, h);
      box("rgba(0,0,0,.35)", x + w - 1, floor - h, 1, h);
      box("rgba(255,240,216,.55)", x + 1, floor - h + 5, w - 2, 2);
      if (w > 7) box("rgba(255,240,216,.35)", x + 2, floor - h + 10, w - 4, 6);
      x += w + 1;
    }
    box("#7a4a2a", 0, floor, 420, 4);
    box("#4a2a18", 0, floor + 4, 420, 2);
  }
};

const canvas: Draw = (box) => {
  for (let x = 0; x < 420; x += 20) box("rgba(255,190,220,.09)", x, 0, 1, 480);
  for (let y = 0; y < 480; y += 20) box("rgba(255,190,220,.09)", 0, y, 420, 1);
  const colors = [
    "#b8386a",
    "#c98a35",
    "#2f8a8f",
    "#6a48b8",
    "#c95a3a",
    "#3f8a55",
  ];
  for (let i = 0; i < 17; i++) {
    const x = 20 + Math.round(hashed(i * 3.1) * 370);
    const y = 40 + Math.round(((i + hashed(i)) / 17) * 390);
    const size = 14 + Math.round(hashed(i * 7.7) * 22);
    const color = pick(colors, i * 2.3);
    if (i % 4 === 0) {
      for (let dy = -size; dy <= size; dy++) {
        const half = Math.round(Math.sqrt(size * size - dy * dy));
        box(color, x - half, y + dy, half * 2, 1);
      }
    } else if (i % 4 === 1) {
      box(color, x - size, y - size / 2, size * 2, size);
      for (const [dx, dy] of [
        [-1, -0.5],
        [1, -0.5],
        [-1, 0.5],
        [1, 0.5],
      ] as const)
        box("#fff0f5", x + dx * size - 2, y + dy * size - 2, 4, 4);
    } else if (i % 4 === 2) {
      for (let dy = 0; dy < size * 1.5; dy++)
        box(color, x - dy * 0.6, y + dy - size, dy * 1.2, 1);
    } else {
      for (let step = 0; step < size * 3; step++)
        box(color, x + step - size, y + Math.sin(step / 7) * 9, 5, 5);
    }
  }
};

const voice: Draw = (box) => {
  const colors = [
    "#2f6fb8",
    "#7a4ab8",
    "#2f8f8a",
    "#b8507a",
    "#b8883a",
    "#4a5ac9",
  ];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 5; column++) {
      const seed = row * 5 + column;
      const x = column * 84 + 4;
      const y = row * 60 + 4;
      const color = pick(colors, seed * 1.7);
      box("#1b3f73", x, y, 76, 52);
      box(color, x + 28, y + 13, 20, 20);
      box(color, x + 26, y + 16, 24, 14);
      box("#0d2040", x + 32, y + 19, 3, 5);
      box("#0d2040", x + 41, y + 19, 3, 5);
      box("#4a7ab8", x + 5, y + 44, 14 + hashed(seed) * 20, 3);
      if (hashed(seed * 3) > 0.55) box("#ff6b7d", x + 67, y + 43, 5, 5);
    }
  }
};

const hosting: Draw = (box) => {
  const cables = ["#1d6b52", "#8a7430", "#2a5a86", "#7a3a4a"];
  for (let i = 0; i < 13; i++) {
    const base = 92 + i * 20;
    for (let y = 0; y < 480; y += 3)
      box(
        cables[i % 4]!,
        base + Math.sin((y / 480) * Math.PI * 2 * (1 + (i % 2)) + i) * 9,
        y,
        3,
        3,
      );
  }
};

const nil: Draw = (box) => {
  for (let i = 0; i < 90; i++)
    box(
      i % 5 ? "#4b3f66" : "#b9a6e8",
      hashed(i) * 420,
      hashed(i + 0.5) * 480,
      1,
      1,
    );
  for (let i = 0; i < 22; i++)
    box(
      pick(["#1d1233", "#2a164a", "#3b1230", "#122038"], i),
      hashed(i * 9) * 400,
      hashed(i * 5) * 470,
      20 + hashed(i * 3) * 70,
      2 + hashed(i) * 6,
    );
};

export function paintBackdrops() {
  return [editor, store, discord, library, canvas, voice, hosting, nil].map(
    (draw) => {
      const element = document.createElement("canvas");
      element.width = TILE.width;
      element.height = TILE.height;
      const ctx = element.getContext("2d")!;
      draw((color, x, y, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.round(x),
          Math.round(y),
          Math.round(w),
          Math.round(h),
        );
      });
      return element;
    },
  );
}
