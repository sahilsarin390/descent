import { useEffect, useRef } from 'react';
import { onDescentFrame } from '../systems/scroll';

/** U+2212 minus sign — wider than a hyphen, matches the plate's tone. */
const MINUS = '−';

/**
 * Live depth readout during the descent. Driven off the shared ticker by
 * mutating textContent directly — never React state — so it runs every
 * frame for free. Hidden at the surface; fades in once the camera is
 * properly underground.
 */
export function DepthCounter() {
  const root = useRef<HTMLDivElement>(null);
  const value = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      onDescentFrame(({ depth }) => {
        if (!root.current || !value.current) return;
        const meters = Math.round(depth);
        value.current.textContent =
          meters === 0 ? '0m' : `${MINUS}${meters}m`;
        const opacity = Math.min(1, Math.max(0, (depth - 1.5) / 3));
        root.current.style.opacity = opacity.toFixed(3);
      }),
    [],
  );

  return (
    <div ref={root} className="depth-counter" style={{ opacity: 0 }}>
      DEPTH <span ref={value}>0m</span>
    </div>
  );
}
