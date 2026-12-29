import type { AnswerResponse, GameView, Mode } from "./types";

async function post<T>(path: string, body: unknown = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error(
      "Couldn’t reach the server. Check your connection, then try again.",
    );
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw new Error(
      result?.error ?? "Something broke on the server. Try again in a moment.",
    );
  return result as T;
}

export const startGame = (mode: Mode) =>
  post<{ view: GameView }>("/api/games", { mode });
export const nextQuestion = (id: string) =>
  post<{ view: GameView }>(`/api/games/${id}/next`);
export const sendAnswer = (id: string, number: number, answer: string | null) =>
  post<AnswerResponse>(`/api/games/${id}/answer`, { number, answer });
export const warmGame = (id: string) =>
  void fetch(`/api/games/${id}/warm`, { method: "POST" }).catch(() => {});
export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Try again.";
