import type { SyncOperation } from '../types/domain';

const DB_NAME = 'rl_offline_db';
const DB_VERSION = 1;

const STORES = {
  documents: 'documents',
  chunks: 'chunks',
  syncQueue: 'sync_queue',
  kv: 'kv_store',
} as const;

/** Stable IndexedDB key that prevents identical document ids crossing accounts. */
export function getUserScopedOfflineKey(userId: string, recordId: string): string {
  return `${userId}:${recordId}`;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      dbPromise = null;
      reject(new Error('IndexedDB unavailable in this environment'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.documents)) {
        db.createObjectStore(STORES.documents, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.chunks)) {
        db.createObjectStore(STORES.chunks, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.syncQueue)) {
        const sq = db.createObjectStore(STORES.syncQueue, { keyPath: 'opId' });
        sq.createIndex('by_createdAt', 'createdAt');
      }
      if (!db.objectStoreNames.contains(STORES.kv)) {
        db.createObjectStore(STORES.kv, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(req.error ?? new Error('Failed to open IndexedDB'));
    };
  });
  return dbPromise;
}

export async function idbPut<T>(storeName: keyof typeof STORES, value: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES[storeName], 'readwrite');
    tx.objectStore(STORES[storeName]).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB put failed'));
  });
}

export async function idbGetAll<T>(storeName: keyof typeof STORES): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES[storeName], 'readonly');
    const req = tx.objectStore(STORES[storeName]).getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB getAll failed'));
  });
}

export async function idbDelete(storeName: keyof typeof STORES, key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES[storeName], 'readwrite');
    tx.objectStore(STORES[storeName]).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
  });
}

/**
 * OPFS file persistence with graceful false return when unsupported.
 */
export async function writeOpfsFile(filename: string, content: string): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return false;
    const root = await navigator.storage.getDirectory();
    const handle = await root.getFileHandle(filename.replace(/[^a-zA-Z0-9._-]/g, '_'), {
      create: true,
    });
    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

const MAX_SYNC_RETRIES = 10;
const MAX_SEEN_IDEMPOTENCY_KEYS = 5000;

/**
 * Durable FIFO Sync Queue with idempotency, exponential backoff retry, crash hydration, and conflict detection.
 */
export class PersistentSyncQueue {
  private readonly queue: SyncOperation[] = [];
  private readonly seenIdempotencyKeys = new Set<string>();
  private hydrated = false;

  /**
   * Restores persisted queue operations from IndexedDB after a reload or crash.
   * Any operation stranded in `'syncing'` state is safely reset to `'queued'`.
   */
  async hydrateFromStorage(loader: () => Promise<SyncOperation[]> = () => idbGetAll<SyncOperation>('syncQueue')): Promise<number> {
    if (this.hydrated) return this.queue.length;
    this.hydrated = true;
    try {
      const stored = await loader();
      const sorted = [...stored].sort((a, b) => a.createdAt - b.createdAt);
      for (const op of sorted) {
        if (this.seenIdempotencyKeys.has(op.idempotencyKey)) continue;
        const recovered: SyncOperation =
          op.status === 'syncing' ? { ...op, status: 'queued' } : op;
        this.rememberIdempotencyKey(recovered.idempotencyKey);
        this.queue.push(recovered);
      }
      return this.queue.length;
    } catch {
      return 0;
    }
  }

  private rememberIdempotencyKey(key: string): void {
    if (this.seenIdempotencyKeys.size >= MAX_SEEN_IDEMPOTENCY_KEYS) {
      const oldest = this.seenIdempotencyKeys.values().next().value;
      if (oldest !== undefined) {
        this.seenIdempotencyKeys.delete(oldest);
      }
    }
    this.seenIdempotencyKeys.add(key);
  }

  enqueue(op: Omit<SyncOperation, 'opId' | 'createdAt' | 'retryCount' | 'nextRetryAt' | 'status'>): SyncOperation | null {
    if (this.seenIdempotencyKeys.has(op.idempotencyKey)) {
      return null;
    }
    const now = Date.now();
    const uuid =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${now}-${Math.random().toString(36).slice(2, 9)}`;
    const record: SyncOperation = {
      ...op,
      opId: `op-${uuid}`,
      createdAt: now,
      retryCount: 0,
      nextRetryAt: now,
      status: 'queued',
    };
    this.rememberIdempotencyKey(op.idempotencyKey);
    this.queue.push(record);
    void idbPut('syncQueue', record).catch(() => {});
    return record;
  }

  /**
   * Processes queued FIFO operations up to `batchSize` using provided uploader.
   * Detects version conflicts and schedules exponential backoff on transient failures up to MAX_SYNC_RETRIES.
   */
  async flush(
    uploader: (op: SyncOperation) => Promise<{ ok: boolean; conflict?: boolean }>,
    nowMs: number = Date.now(),
    batchSize = 25
  ): Promise<{ processed: number; succeeded: number; conflicts: number; failed: number }> {
    let processed = 0;
    let succeeded = 0;
    let conflicts = 0;
    let failed = 0;

    for (const op of this.queue) {
      if (processed >= batchSize) break;
      if (op.status !== 'queued' && op.status !== 'failed') continue;
      if (op.retryCount >= MAX_SYNC_RETRIES) continue;
      if (op.nextRetryAt > nowMs) continue;

      processed++;
      op.status = 'syncing';
      try {
        const res = await uploader(op);
        if (res.conflict) {
          op.status = 'conflict';
          conflicts++;
        } else if (res.ok) {
          op.status = 'completed';
          succeeded++;
        } else {
          op.retryCount += 1;
          op.status = 'failed';
          op.nextRetryAt =
            op.retryCount >= MAX_SYNC_RETRIES
              ? Number.MAX_SAFE_INTEGER
              : nowMs + Math.min(60_000, 1000 * Math.pow(2, op.retryCount));
          failed++;
        }
      } catch {
        op.retryCount += 1;
        op.status = 'failed';
        op.nextRetryAt =
          op.retryCount >= MAX_SYNC_RETRIES
            ? Number.MAX_SAFE_INTEGER
            : nowMs + Math.min(60_000, 1000 * Math.pow(2, op.retryCount));
        failed++;
      }
      void idbPut('syncQueue', op).catch(() => {});
    }

    return { processed, succeeded, conflicts, failed };
  }

  /**
   * Prunes old completed operations from memory to keep queue footprint bounded.
   */
  compactCompleted(maxRetained = 50): number {
    const completed = this.queue.filter((o) => o.status === 'completed');
    if (completed.length <= maxRetained) return 0;
    const toDrop = new Set(completed.slice(0, completed.length - maxRetained).map((o) => o.opId));
    let removed = 0;
    for (let i = this.queue.length - 1; i >= 0; i--) {
      if (toDrop.has(this.queue[i].opId)) {
        this.queue.splice(i, 1);
        removed++;
      }
    }
    return removed;
  }

  list(userId?: string): SyncOperation[] {
    if (!userId) return [...this.queue];
    return this.queue.filter((o) => o.userId === userId);
  }

  get pendingCount(): number {
    return this.queue.filter((o) => o.status === 'queued' || o.status === 'failed').length;
  }
}
