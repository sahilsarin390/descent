import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Single source of truth for descent state, written by the scroll system
 * (and `depth` by the camera rig) every frame. A mutable object rather than
 * React state so consumers can read it at 60fps without re-renders.
 */
export interface DescentState {
  /** Normalized scroll progress through the whole descent, 0..1. */
  progress: number;
  /** Scroll velocity in px/s, signed (positive = descending). */
  velocity: number;
  /** Actual camera depth in meters below the surface (set by the camera rig). */
  depth: number;
}

export const descent: DescentState = { progress: 0, velocity: 0, depth: 0 };

/**
 * Run a callback on GSAP's shared ticker with the current descent state.
 * Lets DOM-side modules (floors/, hud/) animate per frame without touching
 * Three.js or React state. Returns an unsubscribe function.
 */
export function onDescentFrame(cb: (state: DescentState) => void): () => void {
  const fn = () => cb(descent);
  gsap.ticker.add(fn);
  return () => gsap.ticker.remove(fn);
}

/**
 * Lenis provides the inertial weight (lerp ~0.08); ScrollTrigger maps the
 * scroll track to normalized progress. ScrollTrigger is also what gives us
 * scroll-snap around docking points in Phase 2, so it owns the mapping even
 * though Lenis alone could report progress.
 */
export function initScroll(track: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    lerp: 0.08,
    wheelMultiplier: 0.9,
  });

  if (import.meta.env.DEV) {
    // Dev-only handle so tooling can drive the descent (Lenis swallows
    // external window.scrollTo while smoothing is active).
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
  }

  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const trigger = ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    // Lenis already smooths the scroll itself, so the trigger scrubs
    // directly; adding scrub-lag here would double-smooth and feel floaty.
    scrub: true,
    onUpdate: (self) => {
      descent.progress = self.progress;
      descent.velocity = self.getVelocity();
    },
  });

  return () => {
    trigger.kill();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
