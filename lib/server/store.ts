import "server-only";
import { Redis } from "@upstash/redis";

export interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttl: number): Promise<void>;
  setOnce(key: string, value: unknown, ttl: number): Promise<boolean>;
  hit(key: string, ttl: number): Promise<number>;
  count(key: string, field: string): Promise<void>;
  counts(key: string): Promise<Record<string, number>>;
  commit(change: Commit): Promise<boolean>;
}

export interface Commit {
  claim: string;
  key: string;
  value: unknown;
  ttl: number;
  count?: { key: string; field: string };
}

const COMMIT = `
if not redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[1]) then return 0 end
redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[1])
if KEYS[3] then redis.call('HINCRBY', KEYS[3], ARGV[3], 1) end
return 1`;

function redisStore(url: string, token: string): Store {
  const redis = new Redis({ url, token });
  return {
    get: (key) => redis.get(key),
    set: async (key, value, ttl) =>
      void (await redis.set(key, value, { ex: ttl })),
    setOnce: async (key, value, ttl) =>
      (await redis.set(key, value, { ex: ttl, nx: true })) !== null,
    hit: async (key, ttl) => {
      const [hits] = await redis
        .multi()
        .incr(key)
        .expire(key, ttl)
        .exec<[number, number]>();
      return hits;
    },
    count: async (key, field) => void (await redis.hincrby(key, field, 1)),
    counts: async (key) =>
      (await redis.hgetall<Record<string, number>>(key)) ?? {},
    commit: async ({ claim, key, value, ttl, count }) =>
      (await redis.eval(
        COMMIT,
        [claim, key, ...(count ? [count.key] : [])],
        [String(ttl), JSON.stringify(value), ...(count ? [count.field] : [])],
      )) === 1,
  };
}

function memoryStore(): Store {
  const values = new Map<string, { value: unknown; expires: number }>();
  const hashes = new Map<string, Record<string, number>>();
  const read = (key: string) => {
    const entry = values.get(key);
    if (entry && entry.expires > Date.now()) return entry.value;
    values.delete(key);
    return null;
  };
  const write = (key: string, value: unknown, ttl: number) => {
    values.set(key, {
      value: structuredClone(value),
      expires: Date.now() + ttl * 1000,
    });
  };
  const count = (key: string, field: string) => {
    const hash = hashes.get(key) ?? {};
    hash[field] = (hash[field] ?? 0) + 1;
    hashes.set(key, hash);
  };
  return {
    get: async <T>(key: string) => structuredClone(read(key)) as T | null,
    set: async (key, value, ttl) => write(key, value, ttl),
    setOnce: async (key, value, ttl) => {
      if (read(key) !== null) return false;
      write(key, value, ttl);
      return true;
    },
    hit: async (key, ttl) => {
      const hits = ((read(key) as number | null) ?? 0) + 1;
      write(key, hits, ttl);
      return hits;
    },
    count: async (key, field) => count(key, field),
    counts: async (key) => ({ ...hashes.get(key) }),
    commit: async (change) => {
      if (read(change.claim) !== null) return false;
      write(change.claim, 1, change.ttl);
      write(change.key, change.value, change.ttl);
      if (change.count) count(change.count.key, change.count.field);
      return true;
    },
  };
}

const shared = globalThis as typeof globalThis & { bdfillionStore?: Store };

export function getStore(): Store {
  if (shared.bdfillionStore) return shared.bdfillionStore;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) shared.bdfillionStore = redisStore(url, token);
  else if (process.env.VERCEL)
    throw new Error("No Redis database is connected to this Vercel project");
  else shared.bdfillionStore = memoryStore();
  return shared.bdfillionStore;
}
