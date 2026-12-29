import { nextQuestion } from "@/lib/server/games";
import { fail, getPlayer, handle } from "@/lib/server/http";

export const POST = (
  _request: Request,
  { params }: RouteContext<"/api/games/[id]/next">,
) =>
  handle(async () => {
    const player = await getPlayer();
    const view = player && (await nextQuestion((await params).id, player));
    return view
      ? Response.json({ view })
      : fail(404, "This game has expired. Start a new one.");
  });
