type Match = { name: string } | { message: string };

const clean = (text: string) =>
  text
    .trim()
    .replace(/^\$+/, "")
    .replace(/\[.*$/s, "")
    .replace(/\s+/g, "")
    .toLowerCase();

function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  const at = (i: number, j: number) => rows[i]?.[j] ?? Infinity;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const swap =
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      rows[i]![j] = Math.min(
        at(i - 1, j) + 1,
        at(i, j - 1) + 1,
        at(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1),
        swap ? at(i - 2, j - 2) + 1 : Infinity,
      );
    }
  }
  return at(a.length, b.length);
}

function closest(typed: string, names: string[]) {
  const allowed = typed.length >= 10 ? 2 : typed.length >= 5 ? 1 : 0;
  const near = names
    .filter((name) => Math.abs(name.length - typed.length) <= allowed)
    .map((name) => ({ name, d: distance(typed, name.toLowerCase()) }))
    .filter(({ d }) => d <= allowed);
  const best = Math.min(...near.map(({ d }) => d));
  return near.filter(({ d }) => d === best).map(({ name }) => name);
}

export function matchAnswer(
  raw: string,
  names: string[],
  fits: (name: string) => boolean,
  used: (name: string) => boolean,
): Match {
  const typed = clean(raw);
  if (!typed) return { message: "Type a function name first." };

  const exact = names.find((name) => name.toLowerCase() === typed);
  const candidates = exact ? [exact] : closest(typed, names);
  const name = candidates[0];
  if (!name) return { message: `$${typed} isn’t a BDFD function.` };
  if (candidates.length > 1)
    return {
      message: `$${typed} is close to a few functions. Check the spelling.`,
    };
  if (used(name)) return { message: `You already used $${name}.` };
  if (!fits(name))
    return { message: `$${name} is real, but it doesn’t fit this one.` };
  return { name };
}
