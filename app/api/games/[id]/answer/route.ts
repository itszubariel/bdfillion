import { answerQuestion } from "@/lib/server/games";
import { fail, getPlayer, handle, readBody } from "@/lib/server/http";

export const POST = (
  request: Request,
  { params }: RouteContext<"/api/games/[id]/answer">,
) =>
  handle(async () => {
    const { number, answer } = await readBody(request);
    const valid =
      Number.isInteger(number) &&
      (answer === null || (typeof answer === "string" && answer.length <= 80));
    if (!valid) return fail(400, "That answer couldn’t be read.");
    const player = await getPlayer();
    const result =
      player &&
      (await answerQuestion(
        (await params).id,
        player,
        number as number,
        answer as string | null,
      ));
    return result
      ? Response.json(result)
      : fail(404, "This game has expired. Start a new one.");
  });
