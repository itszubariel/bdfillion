import { warmGame } from "@/lib/server/games";
import { getPlayer, handle } from "@/lib/server/http";

export const POST = (
  _request: Request,
  { params }: RouteContext<"/api/games/[id]/warm">,
) =>
  handle(async () => {
    const player = await getPlayer();
    if (player) await warmGame((await params).id, player);
    return Response.json({ ok: true });
  });
