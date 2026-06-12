import { useMemo } from 'react';
import { PALETTE, TOTAL_DEPTH } from '../stations/stations';
import { hazardStripeTexture } from './textures';

/** Striped sleeves wrap a ring beam every 15m down the shaft. */
const SLEEVE_DEPTHS: number[] = [];
for (let d = 12; d <= TOTAL_DEPTH + 12; d += 15) SLEEVE_DEPTHS.push(d);

/**
 * Amber hazard marks (visual direction spec §5): the only place amber is
 * allowed. Slight emissive lift so the stripes stay legible between sweep
 * lights without reading as a light source.
 */
export function HazardMarks() {
  const sleeveMap = useMemo(() => hazardStripeTexture(6), []);
  const rimMap = useMemo(() => hazardStripeTexture(9), []);

  return (
    <group>
      {SLEEVE_DEPTHS.map((depth, i) => (
        <mesh
          key={depth}
          position={[0, -depth - 1.5, (i % 2 === 0 ? -1 : 1) * 2.84]}
        >
          <boxGeometry args={[5.7, 0.26, 0.2]} />
          <meshStandardMaterial
            map={sleeveMap}
            emissive={PALETTE.amber}
            emissiveMap={sleeveMap}
            emissiveIntensity={0.35}
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>
      ))}
      {/* Warning border around the mouth on the freight platform rim */}
      {([
        [0, -3.05, 0],
        [0, 3.05, 0],
        [-3.05, 0, Math.PI / 2],
        [3.05, 0, Math.PI / 2],
      ] as const).map(([x, z, rotY]) => (
        <mesh key={`${x},${z}`} position={[x, 0.135, z]} rotation-y={rotY}>
          <boxGeometry args={[6.45, 0.035, 0.34]} />
          <meshStandardMaterial
            map={rimMap}
            emissive={PALETTE.amber}
            emissiveMap={rimMap}
            emissiveIntensity={0.3}
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
