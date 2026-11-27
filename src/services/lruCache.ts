/**
 * Bounded LRU Cache backed by ES Map insertion-order semantics.
 * Keys include userId + sourceVersion + modelId + configHash for strict account & version isolation.
 * Time complexity: O(1) average for get, set, and eviction.
 * Space complexity: O(capacity).
 */
export class BoundedLRUCache<V> {
  private readonly capacity: number;
  private readonly cache = new Map<string, V>();

  constructor(capacity = 128) {
    this.capacity = Math.max(1, capacity);
  }

  static buildKey(parts: {
    userId: string;
    sourceKey: string;
    modelId: string;
    configKey: string;
  }): string {
    return `${parts.userId}::${parts.sourceKey}::${parts.modelId}::${parts.configKey}`;
  }

  get(key: string): V | undefined {
    const existing = this.cache.get(key);
    if (existing === undefined) return undefined;
    // Refresh recency by re-inserting
    this.cache.delete(key);
    this.cache.set(key, existing);
    return existing;
  }

  set(key: string, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(key, value);
  }

  invalidateByPrefix(prefix: string): number {
    let removed = 0;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
        removed++;
      }
    }
    return removed;
  }

  invalidateSource(sourceId: string): number {
    let removed = 0;
    for (const key of this.cache.keys()) {
      if (key.includes(sourceId)) {
        this.cache.delete(key);
        removed++;
      }
    }
    return removed;
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}
