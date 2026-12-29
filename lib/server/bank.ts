import "server-only";
import raw from "@/data/game.json";
import type { Kind, Scene, Tier } from "../types";

export type Tiers = Record<string, Tier>;

export interface Question {
  id: string;
  topic: string;
  kind: Kind;
  prompt: string;
  scene: Scene | null;
  answers: Tiers;
}

export interface Bank {
  functions: Record<
    string,
    { signature: string; description: string; wiki: boolean }
  >;
  questions: Question[];
}

export const { functions, questions } = raw as unknown as Bank;
export const functionNames = Object.keys(functions);

const byId = new Map(questions.map((question) => [question.id, question]));

export function getQuestion(id: string) {
  const question = byId.get(id);
  if (!question) throw new Error(`Unknown question: ${id}`);
  return question;
}
