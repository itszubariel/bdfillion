import "server-only";
import { LEAD, ROUND, score, SECONDS, TIERS, today } from "../game";
import type {
  AnswerResponse,
  GameView,
  HomeInfo,
  Kind,
  Mode,
  Note,
  Pick,
  Review,
  Standing,
  Stats,
} from "../types";
import {
  functionNames,
  functions,
  getQuestion,
  type Question,
  questions,
  type Tiers,
} from "./bank";
import { hot } from "./hot";
import { matchAnswer } from "./match";
import { liveTiers } from "./rarity";
import { getStore } from "./store";

interface GameState {
  id: string;
  player: string;
  mode: Mode;
  day: number;
  questionIds: string[];
  picks: Pick[];
  deadline: number | null;
  timedOut: boolean;
}

interface DailySet {
  questionIds: string[];
  tiers: Record<string, Tiers>;
}

interface SavedStats extends Stats {
  lastDay: number;
}

type Queues = Record<Kind, Question[]>;

const SLOTS: Kind[] = ["code", "wiki", "chat", "name", "code", "chat"];
const KEEP = 3 * 86_400;
const KEEP_PLAYER = 365 * 86_400;
const GRACE = 2000;
const MAX_GUESSES = 60;
const PREFIX = `bdfillion:${process.env.VERCEL_ENV ?? "local"}`;

const keys = {
  game: (id: string) => `${PREFIX}:game:${id}`,
  daily: (day: number) => `${PREFIX}:daily:${day}`,
  player: (player: string, day: number) => `${PREFIX}:player:${player}:${day}`,
  claim: (id: string, number: number) => `${PREFIX}:claim:${id}:${number}`,
  opened: (id: string, number: number) => `${PREFIX}:opened:${id}:${number}`,
  scores: (day: number) => `${PREFIX}:scores:${day}`,
  seen: (player: string) => `${PREFIX}:seen:${player}`,
  stats: (player: string) => `${PREFIX}:stats:${player}`,
  picks: (question: string) => `${PREFIX}:picks:${question}`,
};

const hotGames = hot<GameState>("games", 2000, 30);
const hotGuesses = hot<number>("guesses", 2000, 5);
const hotDays = hot<DailySet>("days", 3, 24 * 60);
const hotTiers = hot<Tiers>("tiers", 500, 10);

function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const toQueues = (items: Question[]): Queues => ({
  chat: items.filter(({ kind }) => kind === "chat"),
  code: items.filter(({ kind }) => kind === "code"),
  wiki: items.filter(({ kind }) => kind === "wiki"),
  name: items.filter(({ kind }) => kind === "name"),
});

function deal(queues: Queues, random?: () => number): Question[] {
  const topics = new Set<string>();
  return (["chat", ...shuffle(SLOTS, random)] as Kind[]).map((kind) => {
    const queue = queues[kind];
    const at = Math.max(
      0,
      queue.findIndex(({ topic }) => !topics.has(topic)),
    );
    const question = queue.splice(at, 1)[0]!;
    queue.push(question);
    topics.add(question.topic);
    return question;
  });
}

function dealDaily(day: number) {
  const random = seeded(721);
  const queues = toQueues(shuffle(questions, random));
  let round = deal(queues, random);
  for (let i = 0; i < day; i++) round = deal(queues, random);
  return round;
}

async function dealPractice(player: string) {
  const store = getStore();
  const seen = (await store.get<string[]>(keys.seen(player))) ?? [];
  const fresh = shuffle(questions.filter(({ id }) => !seen.includes(id)));
  const old = seen.flatMap(
    (id) => questions.find((question) => question.id === id) ?? [],
  );
  const ids = deal(toQueues([...fresh, ...old])).map(({ id }) => id);
  await store.set(
    keys.seen(player),
    [...seen.filter((id) => !ids.includes(id)), ...ids],
    KEEP_PLAYER,
  );
  return ids;
}

const currentTiers = async (question: Question) =>
  liveTiers(question.answers, await getStore().counts(keys.picks(question.id)));

async function getDaily(day: number): Promise<DailySet> {
  const kept = hotDays.get(keys.daily(day));
  if (kept) return kept;
  const store = getStore();
  const saved = await store.get<DailySet>(keys.daily(day));
  if (saved) return hotDays.put(keys.daily(day), saved);

  const set = dealDaily(day);
  const tiers = await Promise.all(
    set.map(
      async (question) => [question.id, await currentTiers(question)] as const,
    ),
  );
  const fresh: DailySet = {
    questionIds: set.map(({ id }) => id),
    tiers: Object.fromEntries(tiers),
  };
  if (await store.setOnce(keys.daily(day), fresh, KEEP))
    return hotDays.put(keys.daily(day), fresh);
  return hotDays.put(
    keys.daily(day),
    (await store.get<DailySet>(keys.daily(day))) ?? fresh,
  );
}

async function tiersFor(state: GameState, question: Question) {
  if (state.mode === "practice")
    return (
      hotTiers.get(question.id) ??
      hotTiers.put(question.id, await currentTiers(question))
    );
  return (await getDaily(state.day)).tiers[question.id] ?? question.answers;
}

const newDeadline = () => Date.now() + LEAD + SECONDS * 1000;

async function load(id: string, player: string) {
  const state = await getStore().get<GameState>(keys.game(id));
  return state?.player === player ? hotGames.put(id, state) : null;
}

async function commit(
  state: GameState,
  claim: string,
  count?: { key: string; field: string },
) {
  const saved = await getStore().commit({
    claim,
    key: keys.game(state.id),
    value: state,
    ttl: KEEP,
    count,
  });
  if (saved) hotGames.put(state.id, state);
  return saved;
}

async function openQuestion(state: GameState): Promise<GameState> {
  if (state.deadline !== null || state.picks.length >= ROUND) return state;
  const next = { ...state, deadline: newDeadline() };
  if (await commit(next, keys.opened(state.id, state.picks.length + 1)))
    return next;
  const current = (await load(state.id, state.player)) ?? state;
  return current.picks.length > state.picks.length
    ? openQuestion(current)
    : current;
}

const toNote = (name: string, points: number): Note => ({
  name,
  points,
  description: functions[name]?.description ?? "",
  wiki: functions[name]?.wiki ?? false,
});

const ranked = (tiers: Tiers) =>
  Object.keys(tiers).sort((a, b) => tiers[b]! - tiers[a]!);

async function getStats(player: string): Promise<SavedStats> {
  const saved = await getStore().get<SavedStats>(keys.stats(player));
  if (!saved) return { played: 0, best: 0, streak: 0, lastDay: -1 };
  return saved.lastDay >= today() - 1 ? saved : { ...saved, streak: 0 };
}

function toStanding(
  total: number,
  { played, best, streak }: Stats,
  scores: Record<string, number>,
): Standing {
  const entries = Object.entries(scores);
  return {
    played,
    best,
    streak,
    players: entries.reduce((sum, [, amount]) => sum + amount, 0),
    beaten: entries.reduce(
      (sum, [points, amount]) => sum + (Number(points) < total ? amount : 0),
      0,
    ),
  };
}

async function finishDaily(
  { player, day, picks }: GameState,
  before: SavedStats,
  scores: Record<string, number>,
) {
  const store = getStore();
  const total = score(picks);
  const stats: SavedStats = {
    played: before.played + 1,
    best: Math.max(before.best, total),
    streak: before.lastDay === day - 1 ? before.streak + 1 : 1,
    lastDay: day,
  };
  await Promise.all([
    store.set(keys.stats(player), stats, KEEP_PLAYER),
    store.count(keys.scores(day), String(total)),
  ]);
  return toStanding(total, stats, {
    ...scores,
    [total]: (scores[total] ?? 0) + 1,
  });
}

async function standingOf({ player, day, picks }: GameState) {
  const [stats, scores] = await Promise.all([
    getStats(player),
    getStore().counts(keys.scores(day)),
  ]);
  return toStanding(score(picks), stats, scores);
}

function reviewOf(state: GameState): Promise<Review[]> {
  const used = new Set(state.picks.map(({ name }) => name));
  return Promise.all(
    state.picks.map(async ({ name, tier, points }, i) => {
      const question = getQuestion(state.questionIds[i]!);
      const tiers = await tiersFor(state, question);
      const higher = Object.keys(tiers).filter(
        (other) => !used.has(other) && tiers[other]! > (tier ?? -1),
      );
      const better = shuffle(higher, seeded(state.day * ROUND + i))
        .sort((a, b) => tiers[b]! - tiers[a]!)
        .slice(0, 3)
        .map((other) => toNote(other, TIERS[tiers[other]!].points));
      const answers = ranked(tiers).map((other) => {
        const { wiki } = toNote(other, 0);
        return { name: other, wiki, points: TIERS[tiers[other]!].points };
      });
      return {
        prompt: question.prompt,
        own: name === null ? null : toNote(name, points),
        better,
        answers,
      };
    }),
  );
}

const showAnswers = () =>
  process.env.SHOW_ANSWERS === "1" && !process.env.VERCEL;

async function answerKey(
  state: GameState,
  question: Question,
): Promise<Note[]> {
  const tiers = await tiersFor(state, question);
  return ranked(tiers)
    .filter((name) => !state.picks.some((pick) => pick.name === name))
    .map((name) => toNote(name, TIERS[tiers[name]!].points));
}

async function toView(state: GameState, known?: Standing): Promise<GameView> {
  const { id, mode, day, picks, deadline, timedOut } = state;
  const base = {
    id,
    mode,
    day,
    picks,
    question: null,
    reveal: null,
    review: null,
    standing: null,
  };
  if (deadline !== null) {
    const question = getQuestion(state.questionIds[picks.length]!);
    const { kind, prompt, scene } = question;
    const key = showAnswers()
      ? { answers: await answerKey(state, question) }
      : {};
    return {
      ...base,
      question: {
        kind,
        prompt,
        scene,
        remaining: Math.max(0, deadline - Date.now()),
        ...key,
      },
    };
  }

  const last = picks.at(-1);
  if (!last) return base;
  const done = picks.length >= ROUND;
  const [review, standing] = await Promise.all([
    done ? reviewOf(state) : null,
    done && mode === "daily" ? (known ?? standingOf(state)) : null,
  ]);
  return {
    ...base,
    review,
    standing,
    reveal: {
      timedOut,
      answer: last.name === null ? null : (functions[last.name] ?? null),
    },
  };
}

async function newGame(player: string, mode: Mode): Promise<GameState> {
  const day = today();
  const questionIds =
    mode === "daily"
      ? (await getDaily(day)).questionIds
      : await dealPractice(player);
  return {
    id: crypto.randomUUID(),
    player,
    mode,
    day,
    questionIds,
    picks: [],
    deadline: newDeadline(),
    timedOut: false,
  };
}

async function findDaily(player: string) {
  const id = await getStore().get<string>(keys.player(player, today()));
  return id ? load(id, player) : null;
}

export const bankSize = {
  functions: functionNames.length,
  questions: questions.length,
};

export async function homeInfo(player: string): Promise<HomeInfo> {
  const [state, { played, best, streak }] = await Promise.all([
    findDaily(player),
    getStats(player),
  ]);
  return {
    played,
    best,
    streak,
    status: !state ? "new" : state.picks.length >= ROUND ? "done" : "started",
  };
}

export async function startGame(player: string, mode: Mode): Promise<GameView> {
  let state = mode === "daily" ? await findDaily(player) : null;
  if (!state) {
    state = await newGame(player, mode);
    const [, first] = await Promise.all([
      commit(state, keys.opened(state.id, 1)),
      mode === "practice" ||
        getStore().setOnce(keys.player(player, state.day), state.id, KEEP),
    ]);
    if (!first) state = (await findDaily(player)) ?? state;
  }
  return toView(await openQuestion(state));
}

export async function nextQuestion(
  id: string,
  player: string,
): Promise<GameView | null> {
  const kept = hotGames.get(id);
  const state =
    kept?.player === player && kept.deadline === null
      ? kept
      : await load(id, player);
  return state && toView(await openQuestion(state));
}

export async function warmGame(id: string, player: string) {
  const state = await load(id, player);
  if (state && state.deadline !== null)
    await tiersFor(state, getQuestion(state.questionIds[state.picks.length]!));
}

export async function answerQuestion(
  id: string,
  player: string,
  number: number,
  text: string | null,
): Promise<AnswerResponse | null> {
  const store = getStore();
  const isOpen = (game: GameState) =>
    game.deadline !== null && number === game.picks.length + 1;
  const kept = hotGames.get(id);
  const state =
    kept?.player === player && isOpen(kept) ? kept : await load(id, player);
  if (!state) return null;
  if (state.deadline === null || !isOpen(state))
    return { view: await toView(state) };

  const question = getQuestion(state.questionIds[number - 1]!);
  const now = Date.now();
  let name: string | null = null;

  if (text !== null && now <= state.deadline + GRACE) {
    const slot = `${id}:${number}`;
    if (hotGuesses.put(slot, (hotGuesses.get(slot) ?? 0) + 1) > MAX_GUESSES) {
      return {
        message:
          "That’s a lot of guesses. Skip this one or wait for the timer.",
      };
    }
    const match = matchAnswer(
      text,
      functionNames,
      (candidate) => Object.hasOwn(question.answers, candidate),
      (candidate) => state.picks.some((pick) => pick.name === candidate),
    );
    if ("message" in match) return match;
    name = match.name;
  }

  const tier =
    name === null ? null : ((await tiersFor(state, question))[name] ?? null);
  const next: GameState = {
    ...state,
    picks: [
      ...state.picks,
      { name, tier, points: tier === null ? 0 : TIERS[tier].points },
    ],
    deadline: null,
    timedOut: name === null && now >= state.deadline - 1000,
  };
  const daily = state.mode === "daily";
  const finished = daily && next.picks.length >= ROUND;
  const [saved, stats, scores] = await Promise.all([
    commit(
      next,
      keys.claim(id, number),
      daily && name !== null
        ? { key: keys.picks(question.id), field: name }
        : undefined,
    ),
    finished ? getStats(player) : null,
    finished ? store.counts(keys.scores(state.day)) : null,
  ]);
  if (!saved) {
    const current = await load(id, player);
    return current && { view: await toView(current) };
  }
  return {
    view: await toView(
      next,
      stats && scores ? await finishDaily(next, stats, scores) : undefined,
    ),
  };
}
