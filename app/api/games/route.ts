import { startGame } from "@/lib/server/games";
import {
  ensurePlayer,
  fail,
  handle,
  readBody,
  tooManyGames,
} from "@/lib/server/http";

export const POST = (request: Request) =>
  handle(async () => {
    const { mode } = await readBody(request);
    if (mode !== "daily" && mode !== "practice")
      return fail(400, "Unknown game mode.");
    if (await tooManyGames(request))
      return fail(
        429,
        "Too many games started. Wait a minute, then try again.",
      );
    return Response.json({ view: await startGame(await ensurePlayer(), mode) });
  });
