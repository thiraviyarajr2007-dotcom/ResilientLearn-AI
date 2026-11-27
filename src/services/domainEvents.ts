/**
 * Lightweight Typed Domain-Event Bus
 * Enables decoupled cross-feature propagation (e.g. QuizCompleted -> MasteryUpdated -> Dashboard/Notifications)
 * with event deduplication and bounded history.
 */

export type DomainEventType =
  | 'UserAuthenticated'
  | 'SubjectCreated'
  | 'SourceImported'
  | 'SourceIndexed'
  | 'SummaryGenerated'
  | 'TutorResponseStarted'
  | 'TutorResponseCompleted'
  | 'QuizStarted'
  | 'QuizAnswerSaved'
  | 'QuizCompleted'
  | 'FlashcardReviewed'
  | 'MasteryUpdated'
  | 'ConnectivityChanged'
  | 'SyncOperationQueued'
  | 'SyncOperationCompleted'
  | 'PrivacyPolicyChanged'
  | 'InferenceStarted'
  | 'InferenceCompleted'
  | 'InferenceFailed';

export interface DomainEvent<T = Record<string, unknown>> {
  eventId: string;
  type: DomainEventType;
  timestamp: number;
  correlationId?: string;
  payload: T;
}

type DomainListener = (event: DomainEvent) => void;

export class DomainEventBus {
  private readonly listeners = new Map<DomainEventType, Set<DomainListener>>();
  private readonly seenEventIds = new Set<string>();
  private readonly recentEvents: DomainEvent[] = [];
  private readonly maxHistory: number;

  constructor(maxHistory = 100) {
    this.maxHistory = maxHistory;
  }

  subscribe(type: DomainEventType, listener: DomainListener): () => void {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }

  emit<T = Record<string, unknown>>(
    type: DomainEventType,
    payload: T,
    opts?: { eventId?: string; correlationId?: string }
  ): DomainEvent<T> | null {
    const eventId =
      opts?.eventId ?? `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (this.seenEventIds.has(eventId)) {
      return null;
    }
    this.seenEventIds.add(eventId);
    if (this.seenEventIds.size > 1000) {
      const oldest = this.seenEventIds.values().next().value;
      if (oldest) this.seenEventIds.delete(oldest);
    }

    const event: DomainEvent<T> = {
      eventId,
      type,
      timestamp: Date.now(),
      correlationId: opts?.correlationId,
      payload,
    };

    this.recentEvents.unshift(event as DomainEvent);
    if (this.recentEvents.length > this.maxHistory) {
      this.recentEvents.length = this.maxHistory;
    }

    const set = this.listeners.get(type);
    if (set) {
      for (const listener of set) {
        try {
          listener(event as DomainEvent);
        } catch {
          // Isolate listener failures
        }
      }
    }
    return event;
  }

  getHistory(): DomainEvent[] {
    return [...this.recentEvents];
  }
}

export const domainEventBus = new DomainEventBus(150);
