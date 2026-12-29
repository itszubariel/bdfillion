export type Tier = 0 | 1 | 2 | 3 | 4;
export type Mode = "daily" | "practice";
export type DailyStatus = "new" | "started" | "done";

export type Kind = "chat" | "code" | "wiki" | "name";

export interface Scene {
  from?: string;
  text: string;
}

export interface Pick {
  name: string | null;
  tier: Tier | null;
  points: number;
}

export interface Note {
  name: string;
  description: string;
  wiki: boolean;
  points: number;
}

export interface Review {
  prompt: string;
  own: Note | null;
  better: Note[];
  answers: Omit<Note, "description">[];
}

export interface Stats {
  played: number;
  best: number;
  streak: number;
}

export interface HomeInfo extends Stats {
  status: DailyStatus;
}

export interface Standing extends Stats {
  players: number;
  beaten: number;
}

export interface GameView {
  id: string;
  mode: Mode;
  day: number;
  picks: Pick[];
  question: {
    kind: Kind;
    prompt: string;
    scene: Scene | null;
    remaining: number;
    answers?: Note[];
  } | null;
  reveal: {
    timedOut: boolean;
    answer: { signature: string; description: string } | null;
  } | null;
  review: Review[] | null;
  standing: Standing | null;
}

export type AnswerResponse = { view: GameView } | { message: string };
