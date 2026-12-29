import { GameScreen } from "@/components/game-screen";
import { today } from "@/lib/game";
import { bankSize, homeInfo } from "@/lib/server/games";
import { getPlayer } from "@/lib/server/http";
import type { HomeInfo } from "@/lib/types";

const newcomer: HomeInfo = { status: "new", played: 0, best: 0, streak: 0 };

async function loadInfo(): Promise<HomeInfo> {
  const player = await getPlayer();
  if (!player) return newcomer;
  try {
    return await homeInfo(player);
  } catch (error) {
    console.error(error);
    return newcomer;
  }
}

export default async function Page() {
  return (
    <GameScreen initialInfo={await loadInfo()} day={today()} size={bankSize} />
  );
}
