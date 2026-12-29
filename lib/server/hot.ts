import "server-only";

export class Hot<T> {
  private entries = new Map<string, { value: T; expires: number }>();

  constructor(
    private limit: number,
    private ttl: number,
  ) {}

  get(key: string) {
    const entry = this.entries.get(key);
    if (entry && entry.expires > Date.now()) return entry.value;
    this.entries.delete(key);
    return null;
  }

  put(key: string, value: T) {
    this.entries.delete(key);
    this.entries.set(key, { value, expires: Date.now() + this.ttl });
    if (this.entries.size > this.limit)
      this.entries.delete(this.entries.keys().next().value!);
    return value;
  }
}

const shared = globalThis as typeof globalThis & {
  bdfillionHot?: Record<string, Hot<unknown>>;
};

export function hot<T>(name: string, limit: number, minutes: number) {
  const all = (shared.bdfillionHot ??= {});
  return (all[name] ??= new Hot<unknown>(limit, minutes * 60_000)) as Hot<T>;
}
