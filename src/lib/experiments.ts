/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Design goals:
 *  - Deterministic, sticky variant assignment per anonymous visitor.
 *  - No network calls unless a sink is explicitly wired up.
 *  - Works safely when localStorage is unavailable (SSR, private mode, iframes).
 *  - QA-friendly: variants can be forced via `?ab_<id>=<variant>` or localStorage.
 */

export interface Experiment<V extends string = string> {
  /** Stable identifier — also used as the storage/override key. */
  id: string;
  /** Ordered list of variant names. The first entry is treated as control. */
  variants: readonly V[];
  /**
   * Optional relative weights, aligned with `variants`. Defaults to an even
   * split. Values need not sum to 1; they are normalised internally.
   */
  weights?: readonly number[];
}

export interface AbEvent {
  /** Event name, e.g. "exposure" or "conversion". */
  name: string;
  /** Experiment id this event relates to, when applicable. */
  experimentId?: string;
  /** Assigned variant at the time of the event, when applicable. */
  variant?: string;
  /** Arbitrary extra properties. */
  props?: Record<string, unknown>;
  /** Epoch milliseconds. */
  ts: number;
  /** Stable anonymous visitor id. */
  anonId: string;
}

export type AbEventSink = (event: AbEvent) => void;

const ANON_ID_KEY = "ab_anon_id";
const ASSIGN_PREFIX = "ab_assign_";
const OVERRIDE_PREFIX = "ab_override_";
/** DOM event dispatched on every tracked event, for listeners/analytics glue. */
export const AB_EVENT_NAME = "ab:event";

const sinks = new Set<AbEventSink>();

/* ------------------------------------------------------------------ *
 * Storage helpers — every access is guarded so the harness never
 * throws in environments where storage is missing or blocked.
 * ------------------------------------------------------------------ */

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — assignment falls back to in-memory only */
  }
}

/* ------------------------------------------------------------------ *
 * Anonymous visitor id
 * ------------------------------------------------------------------ */

function randomId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through to Math.random */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

let memoryAnonId: string | null = null;

/** Returns a stable anonymous id for the current visitor, creating one if needed. */
export function getAnonId(): string {
  const stored = safeGet(ANON_ID_KEY);
  if (stored) return stored;
  if (!memoryAnonId) memoryAnonId = randomId();
  safeSet(ANON_ID_KEY, memoryAnonId);
  return memoryAnonId;
}

/* ------------------------------------------------------------------ *
 * Deterministic hashing (FNV-1a, 32-bit) → [0, 1)
 * ------------------------------------------------------------------ */

function hashToUnitInterval(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply, kept in unsigned range via >>> 0.
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (hash >>> 0) / 0xffffffff;
}

function pickByWeight<V extends string>(
  point: number,
  variants: readonly V[],
  weights?: readonly number[],
): V {
  const w = weights && weights.length === variants.length ? weights : variants.map(() => 1);
  const total = w.reduce((sum, x) => sum + (x > 0 ? x : 0), 0);
  if (total <= 0) return variants[0];
  const target = point * total;
  let acc = 0;
  for (let i = 0; i < variants.length; i++) {
    acc += w[i] > 0 ? w[i] : 0;
    if (target < acc) return variants[i];
  }
  return variants[variants.length - 1];
}

/* ------------------------------------------------------------------ *
 * Overrides — for QA and forced rollouts
 * ------------------------------------------------------------------ */

function readUrlOverride(id: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    const value = new URLSearchParams(window.location.search).get(`ab_${id}`);
    return value && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}

/** Force a variant for the current visitor (persists across reloads). */
export function setOverride(id: string, variant: string): void {
  safeSet(`${OVERRIDE_PREFIX}${id}`, variant);
}

function readOverride(id: string): string | null {
  return readUrlOverride(id) ?? safeGet(`${OVERRIDE_PREFIX}${id}`);
}

/* ------------------------------------------------------------------ *
 * Assignment
 * ------------------------------------------------------------------ */

/**
 * Deterministically assigns the current visitor to a variant. The result is
 * sticky: the same visitor always resolves to the same variant for a given
 * experiment id, and the choice is cached in storage.
 */
export function assignVariant<V extends string>(experiment: Experiment<V>): V {
  const { id, variants, weights } = experiment;
  if (variants.length === 0) {
    throw new Error(`Experiment "${id}" must declare at least one variant.`);
  }

  const override = readOverride(id);
  if (override && (variants as readonly string[]).includes(override)) {
    return override as V;
  }

  const cached = safeGet(`${ASSIGN_PREFIX}${id}`);
  if (cached && (variants as readonly string[]).includes(cached)) {
    return cached as V;
  }

  const point = hashToUnitInterval(`${getAnonId()}:${id}`);
  const variant = pickByWeight(point, variants, weights);
  safeSet(`${ASSIGN_PREFIX}${id}`, variant);
  return variant;
}

/* ------------------------------------------------------------------ *
 * Event tracking
 * ------------------------------------------------------------------ */

/**
 * Registers an event sink (e.g. an analytics forwarder). Returns an
 * unsubscribe function.
 */
export function addEventSink(sink: AbEventSink): () => void {
  sinks.add(sink);
  return () => sinks.delete(sink);
}

interface TrackOptions {
  experimentId?: string;
  variant?: string;
  props?: Record<string, unknown>;
}

/**
 * Records an A/B event. Delivery order:
 *  1. Every registered sink.
 *  2. A DOM CustomEvent (`ab:event`) for loosely-coupled listeners.
 *  3. `console.debug` in dev builds, so events are visible without a backend.
 */
export function trackEvent(name: string, options: TrackOptions = {}): AbEvent {
  const event: AbEvent = {
    name,
    experimentId: options.experimentId,
    variant: options.variant,
    props: options.props,
    ts: Date.now(),
    anonId: getAnonId(),
  };

  sinks.forEach((sink) => {
    try {
      sink(event);
    } catch {
      /* a broken sink must never break the app */
    }
  });

  try {
    if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") {
      window.dispatchEvent(new CustomEvent(AB_EVENT_NAME, { detail: event }));
    }
  } catch {
    /* dispatch is best-effort */
  }

  if (import.meta.env?.DEV) {
    console.debug("[ab]", name, event);
  }

  return event;
}
