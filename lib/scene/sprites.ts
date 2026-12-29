export type Palette = Record<string, string>;

export const BOT = [
  "......pp......",
  "......kk......",
  "...kkkkkkkk...",
  "..kyyyyyyyyk..",
  ".kyykkkkkkyyk.",
  ".kykttttttkyk.",
  "kkyktwttwtkykk",
  "kokktwttwtkkok",
  "kkykttttttkykk",
  ".kyykkkkkkyyk.",
  "..koyyyyyyok..",
  "...kkooookk...",
  "..kyykyykyyk..",
  "..kkk.kk.kkk..",
];

export const BOT_BLINK = BOT.map((row, i) =>
  i === 6 ? row.replaceAll("w", "t") : row,
);

export const BOT_SAD = BOT.map((row, i) =>
  i === 0
    ? row.replaceAll("p", "r")
    : i === 6
      ? row.replaceAll("w", "t")
      : i === 8
        ? "kkykttttttkykk"
        : row,
);

export const BUBBLE = [
  ".kkkkkkkkkk.",
  "kkkkkkkkkkkk",
  "kkwwwwwwwkkk",
  "kkkkkkkkkkkk",
  "kkwwwwkkkkkk",
  "kkkkkkkkkkkk",
  ".kkkkkkkkkk.",
  "..kkk.......",
  "..kk........",
];

export const EMBED = [
  "ckkkkkkkkkkkkkkkkk",
  "ckkkkkkkkkkkkkkkkk",
  "ckwwwwwwwkkkkkkkkk",
  "ckkkkkkkkkkkkbbbkk",
  "cklllllllllkkbbbkk",
  "ckkkkkkkkkkkkbbbkk",
  "cklllllllkkkkkkkkk",
  "ckkkkkkkkkkkkkkkkk",
  "..................",
  "ggggggg.lllllll...",
  "ggggggg.lllllll...",
];

export const HEART = [
  ".kk...kk.",
  "kwkk.kkkk",
  "kwkkkkkkk",
  "kkkkkkkkk",
  ".kkkkkkk.",
  "..kkkkk..",
  "...kkk...",
  "....k....",
];

export const PENCIL = [
  ".ppp.",
  ".ppp.",
  ".www.",
  ".kkl.",
  ".kkl.",
  ".kkl.",
  ".kkl.",
  ".kkl.",
  ".kkl.",
  ".kkl.",
  ".ttt.",
  ".ttt.",
  "..w..",
];

export const MIC = [
  "..kkk..",
  ".kwkkk.",
  ".kwkkk.",
  ".kkkkk.",
  ".kkkkk.",
  "c.kkk.c",
  "c.....c",
  ".ccccc.",
  "...c...",
  "..ccc..",
];

export const CLOCK = [
  "..kkkkk..",
  ".kwwwwwk.",
  "kwwwkwwwk",
  "kwwwkwwwk",
  "kwwwkkkwk",
  "kwwwwwwwk",
  "kwwwwwwwk",
  ".kwwwwwk.",
  "..kkkkk..",
];

export const NIL = [
  ".....k.k..",
  ".......k..",
  "kkk..k.k..",
  "k..k.k.k..",
  "k..k.k.k..",
  "k..k.k.kk.",
];

export const PADDLE = [
  "...kkkkk....",
  "..kkkkkkk...",
  ".kkwkkkkkk..",
  ".kwkkkkkkk..",
  ".kwkkkkkkk..",
  ".kkkkkkkkk..",
  "..kkkkkkk.ww",
  "...kkkkk..ww",
  "....hhh.....",
  "....hhh.....",
  "....hhh.....",
];

export const CART = [
  "kk...........",
  ".kk..........",
  "..kkkkkkkkkkk",
  "..kwkwkwkwkwk",
  "..kkkkkkkkkkk",
  "...kwkwkwkwk.",
  "...kkkkkkkkk.",
  "...k.........",
  "...kkkkkkkkk.",
  "....ww...ww..",
  "....ww...ww..",
];

export const BOOK = [
  ".kkkkk.kkkkk.",
  "kwwwwwkwwwwwk",
  "kwllwwkwlllwk",
  "kwwwwwkwwwwwk",
  "kwlllwkwllwwk",
  "kwwwwwkwwwwwk",
  "kwllwwkwlllwk",
  "kwwwwwkwwwwwk",
  "kkkkkkkkkkkkk",
  ".kkkkk.kkkkk.",
];

export const SCROLL = [
  ".kkkkkkkkk..",
  "kwkkkkkkkkk.",
  "kwkwwwwwwk..",
  ".kkwlllwwk..",
  "..kwwwwwwk..",
  "..kwllllwk..",
  "..kwwwwwwk..",
  "..kwlllwwk..",
  "..kwwwwwwkk.",
  "..kkkkkkkkwk",
  "...kkkkkkkk.",
];

export const GEM = [
  "..kkkkkkkkk..",
  ".kwwkkkkkllk.",
  "kwwkkkkkkkllk",
  "kkkkkkkkkkkkk",
  ".klkkkkkkklk.",
  "..klkkkkklk..",
  "...klkkklk...",
  "....klklk....",
  ".....klk.....",
  "......k......",
];

export const GLYPHS = [
  [".kkk", "k.k.", ".kk.", ".k.k", "kkk."],
  ["kk", "k.", "k.", "k.", "kk"],
  ["kk", ".k", ".k", ".k", "kk"],
  [".k", "..", ".k", ".k", "k."],
];

export function paint(rows: string[], palette: Palette) {
  const canvas = document.createElement("canvas");
  canvas.width = rows[0]!.length;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      const color = palette[cell];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}
