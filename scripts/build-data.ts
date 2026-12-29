import { readFileSync, writeFileSync } from "node:fs";
import type { Bank, Tiers } from "../lib/server/bank.ts";
import type { Tier } from "../lib/types.ts";
import { iconic, known } from "./familiar.ts";
import { type FunctionInfo, questions } from "./questions.ts";

interface ApiEntry {
  tag: string;
  shortDescription: string;
  premium: boolean;
  arguments?: { name: string; type: string }[];
}

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");

const functions = new Map<string, FunctionInfo>();
for (const entry of JSON.parse(read("data/raw/functions.json")) as ApiEntry[]) {
  const name = entry.tag.match(/^\$(\w+)/)![1]!;
  const args = entry.arguments ?? [];
  const fn = functions.get(name);
  const bare = !entry.tag.includes("[");
  if (!fn) {
    functions.set(name, {
      name,
      tag: entry.tag,
      description: entry.shortDescription,
      args: [...args],
      maxArgs: args.length,
      bare,
      premium: entry.premium,
    });
    continue;
  }
  if (args.length > fn.maxArgs) {
    fn.tag = entry.tag;
    fn.description = entry.shortDescription || fn.description;
    fn.maxArgs = args.length;
  }
  fn.args.push(...args);
  fn.bare ||= bare;
}

const wikiHtml = read("data/raw/wiki.html");
const pages = new Set(
  [...wikiHtml.matchAll(/bdscript\/(?:\.\/)?(\w+)\.html/g)].map(
    ([, name]) => name,
  ),
);
const wiki = wikiHtml.replace(/<[^>]+>/g, "").replace(/&#36;/g, "$");
const mentions = new Map<string, number>();
for (const [, name = ""] of wiki.matchAll(/\$(\w+)/g))
  mentions.set(name, (mentions.get(name) ?? 0) + 1);

const iconicSet = new Set(iconic);
const knownSet = new Set(known);
const unknownNames = [...iconicSet, ...knownSet].filter(
  (name) => !functions.has(name),
);
if (unknownNames.length)
  console.log("Ignored names missing from the API:", unknownNames.join(" "));

const familiarity = (name: string) => {
  const seen = Math.min(mentions.get(name) ?? 0, 30);
  const boost = iconicSet.has(name) ? 8 : knownSet.has(name) ? 4 : 0;
  return Math.log2(1 + seen) + boost;
};

const percentiles = (names: string[]) => {
  const scores = names.map(familiarity);
  return new Map(
    names.map((name, i): [string, number] => {
      const own = scores[i]!;
      const above = scores.filter((s) => s > own).length;
      const tied = scores.filter((s) => s === own).length - 1;
      return [
        name,
        names.length === 1 ? 1 : (above + tied / 2) / (names.length - 1),
      ];
    }),
  );
};

const globalRank = percentiles([...functions.keys()]);
const cuts = [0.2, 0.42, 0.65, 0.86];
const order = [...functions.keys()].sort();

for (const key of ["id", "prompt"] as const) {
  const seen = new Set<string>();
  for (const question of questions) {
    if (seen.has(question[key]))
      throw new Error(`Two questions share the same ${key}: ${question[key]}`);
    seen.add(question[key]);
  }
}

const bank = questions.map(
  ({ id, topic, kind, prompt, scene, names: listed, tests, except }) => {
    for (const name of [...listed, ...except])
      if (!functions.has(name))
        throw new Error(`${id}: $${name} is not in the API`);
    const listedSet = new Set(listed);
    const names = order.filter(
      (name) =>
        !except.includes(name) &&
        (listedSet.has(name) ||
          tests.some((test) => test(functions.get(name)!))),
    );
    if (names.length < 6)
      throw new Error(`${id}: only ${names.length} answers`);
    const localRank = percentiles(names);
    const rank = (name: string) =>
      0.7 * localRank.get(name)! + 0.3 * globalRank.get(name)!;
    const best = Math.max(...names.map(rank));
    const answers: Tiers = Object.fromEntries(
      names.map((name) => {
        const value = rank(name) / best;
        return [name, cuts.filter((cut) => value >= cut).length as Tier];
      }),
    );
    return { id, topic, kind, prompt, scene: scene ?? null, answers };
  },
);

const output: Bank = {
  functions: Object.fromEntries(
    order.map((name) => {
      const { tag, description } = functions.get(name)!;
      return [name, { signature: tag, description, wiki: pages.has(name) }];
    }),
  ),
  questions: bank,
};
writeFileSync(new URL("data/game.json", root), JSON.stringify(output));

const covered = new Set(bank.flatMap(({ answers }) => Object.keys(answers)));
console.log(
  `${order.length} functions, ${covered.size} of them used as answers, ${bank.length} questions`,
);
if (process.argv.includes("--show")) {
  for (const { id, answers } of bank) {
    const tiers = [0, 1, 2, 3, 4].map((tier) =>
      Object.keys(answers).filter((name) => answers[name] === tier),
    );
    console.log(`\n${id} (${Object.keys(answers).length})`);
    tiers.forEach((names, tier) =>
      console.log(
        `  ${tier}: ${names.slice(0, 9).join(" ")}${names.length > 9 ? ` +${names.length - 9}` : ""}`,
      ),
    );
  }
}
