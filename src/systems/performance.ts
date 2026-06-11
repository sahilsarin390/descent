/**
 * Quality tier + adaptive DPR store, fed by drei's PerformanceMonitor in
 * the scene. Deliberately Three-free: in a later phase, the fallback
 * renderer decision (spec §7) reads this same store — a device that sits
 * at 'low' is a candidate for the layered-parallax DOM descent.
 */
export type QualityTier = 'high' | 'medium' | 'low';

export interface PerfState {
  tier: QualityTier;
  dpr: number;
  maxDpr: number;
}

const TIERS: QualityTier[] = ['low', 'medium', 'high'];

const maxDpr =
  typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2);

let state: PerfState = { tier: 'high', dpr: maxDpr, maxDpr };

const listeners = new Set<() => void>();

function patch(partial: Partial<PerfState>) {
  state = { ...state, ...partial };
  listeners.forEach((listener) => listener());
}

export const perf = {
  get: (): PerfState => state,

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Quantized to quarter steps so the canvas isn't resized every sample. */
  setDpr(dpr: number) {
    const next =
      Math.round(Math.min(state.maxDpr, Math.max(1, dpr)) * 4) / 4;
    if (next !== state.dpr) patch({ dpr: next });
  },

  degrade() {
    const i = TIERS.indexOf(state.tier);
    if (i > 0) patch({ tier: TIERS[i - 1] });
  },

  recover() {
    const i = TIERS.indexOf(state.tier);
    if (i < TIERS.length - 1) patch({ tier: TIERS[i + 1] });
  },
};
