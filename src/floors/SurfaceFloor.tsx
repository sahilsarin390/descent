import { useEffect, useRef } from 'react';
import surface from '../content/surface.json';
import { onDescentFrame } from '../systems/scroll';

/** Depth in meters over which the plate fades out as the descent begins. */
const FADE_DEPTH = 5;

/**
 * The designation plate at the surface. Pure DOM — selectable text, fed by
 * content/. Fades against actual camera depth (not raw scroll) so it lets
 * go exactly as the camera tips into the shaft.
 */
export function SurfaceFloor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onDescentFrame(({ depth }) => {
        const el = root.current;
        if (!el) return;
        const opacity = Math.max(0, 1 - depth / FADE_DEPTH);
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity === 0 ? 'hidden' : 'visible';
      }),
    [],
  );

  const [designation, ...lines] = surface.plate;

  return (
    <div ref={root} className="surface-plate">
      <p className="surface-plate__designation">{designation}</p>
      {lines.map((line) => (
        <p key={line} className="surface-plate__line">
          {line}
        </p>
      ))}
    </div>
  );
}
