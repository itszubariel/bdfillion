import "server-only";
import { cookies } from "next/headers";
import { getStore } from "./store";

const COOKIE = "bdfillion-player";
const NEW_GAMES_PER_MINUTE = 30;

export const fail = (status: number, error: string) =>
  Response.json({ error }, { status });

export async function handle(run: () => Promise<Response>) {
  try {
    return await run();
  } catch (error) {
    console.error(error);
    return fail(500, "Something broke on the server. Try again in a moment.");
  }
}

export async function readBody(
  request: Request,
): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null ? { ...body } : {};
}

export async function getPlayer() {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

export async function ensurePlayer() {
  const jar = await cookies();
  const existing = jar.get(COOKIE)?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  const player = crypto.randomUUID();
  jar.set(COOKIE, player, {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(process.env.VERCEL),
    maxAge: 365 * 86_400,
    path: "/",
  });
  return player;
}

export async function tooManyGames(request: Request) {
  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const minute = Math.floor(Date.now() / 60_000);
  return (
    (await getStore().hit(`bdfillion:rate:${address}:${minute}`, 120)) >
    NEW_GAMES_PER_MINUTE
  );
}
