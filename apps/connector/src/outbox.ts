/** Why a held result was dropped unsent. */
export type OutboxDropReason = 'evicted' | 'expired';

/** What one send of a held result came to. */
export type OutboxSendResult = 'delivered' | 'retry' | 'dropped';

/** Results held at most this long: past it, the person has moved on. */
export const OUTBOX_MAX_AGE_MS = 60 * 60 * 1000;
/** At most this many held results; the oldest is dropped first. */
export const OUTBOX_MAX = 16;

interface Held {
  at: number;
  send: () => Promise<OutboxSendResult>;
}

/**
 * Agent results that finished while the link to Twring was down and could not be sent yet. Each is
 * kept under its turn id (the same key the gateway dedupes on) and sent again after the next
 * reconnect, so a late answer is not lost and a repeat is never shown twice. In memory only: a
 * restart of the connector drops them, like the turns themselves.
 */
export class ResultOutbox {
  private readonly held = new Map<string, Held>();
  private flushing: Promise<void> | undefined;
  private readonly max: number;
  private readonly maxAgeMs: number;
  private readonly now: () => number;
  private readonly onDrop: ((reason: OutboxDropReason) => void) | undefined;

  constructor(
    options: {
      max?: number;
      maxAgeMs?: number;
      now?: () => number;
      /** Told when a result is dropped unsent; content-free (no key or text). */
      onDrop?: (reason: OutboxDropReason) => void;
    } = {},
  ) {
    this.max = options.max ?? OUTBOX_MAX;
    this.maxAgeMs = options.maxAgeMs ?? OUTBOX_MAX_AGE_MS;
    this.now = options.now ?? Date.now;
    this.onDrop = options.onDrop;
  }

  get size(): number {
    return this.held.size;
  }

  keys(): string[] {
    return [...this.held.keys()];
  }

  /** Holds a result to send after the next reconnect; the same key replaces the earlier one. */
  hold(key: string, send: () => Promise<OutboxSendResult>): void {
    this.held.delete(key);
    this.held.set(key, { at: this.now(), send });
    while (this.held.size > this.max) {
      const oldest = this.held.keys().next().value;
      if (oldest === undefined) break;
      this.held.delete(oldest);
      this.reportDrop('evicted');
    }
  }

  /** Sends every held result once, in order; one flush at a time. */
  flush(): Promise<void> {
    this.flushing ??= this.drain().finally(() => (this.flushing = undefined));
    return this.flushing;
  }

  /**
   * Passes over the held results until a pass finds none it has not visited, so a result held
   * while a pass runs is sent by this drain too. Each entry is tried at most once per drain: one
   * that asked to retry waits for the next flush (no hot loop).
   */
  private async drain(): Promise<void> {
    const visited = new Set<Held>();
    for (;;) {
      const pending = [...this.held].filter(([, entry]) => !visited.has(entry));
      if (pending.length === 0) return;
      for (const [key, entry] of pending) await this.sendOne(key, entry, visited);
    }
  }

  private async sendOne(key: string, entry: Held, visited: Set<Held>): Promise<void> {
    visited.add(entry);
    if (this.held.get(key) !== entry) return;
    if (this.now() - entry.at > this.maxAgeMs) {
      this.held.delete(key);
      this.reportDrop('expired');
      return;
    }
    let result: OutboxSendResult;
    try {
      result = await entry.send();
    } catch {
      result = 'retry';
    }
    // A newer result held under the same key meanwhile stays.
    if (result !== 'retry' && this.held.get(key) === entry) this.held.delete(key);
  }

  /** A failing drop report must not break holding or flushing (flush() is not awaited). */
  private reportDrop(reason: OutboxDropReason): void {
    try {
      this.onDrop?.(reason);
    } catch {
      // The report is best effort.
    }
  }
}
