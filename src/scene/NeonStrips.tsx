import { useRef } from 'react';
import { Color, InstancedMesh, MathUtils } from 'three';
import { NEON_RAMP, PALETTE } from '../stations/stations';
import { layoutHash, useInstances } from './instancing';
import type { InstanceSpec } from './instancing';
import { RING_SPACING, SHAFT_BOTTOM } from './Shaft';

/** Dimmer cyan for the small LED runner dashes — guide markers, not lighting. */
const LED_CYAN = '#1d96a3';
/** Magenta reads perceptually louder than cyan at equal emissive — pull it back. */
const MAGENTA_STRIP = new Color(PALETTE.magenta).multiplyScalar(0.82);
/** Fraction of strips that carry the magenta information accent. */
const MAGENTA_SHARE = 0.18;

const CABLE_CORNERS: [number, number][] = [
  [2.5, 2.5],
  [-2.5, 2.5],
  [2.5, -2.5],
  [-2.5, -2.5],
];

/**
 * The neon ramp (visual direction spec §3): strip coverage per bay eases
 * from sparse/broken near the surface to every bay lit by NEON_RAMP.full
 * meters. Layout is deterministic via layoutHash, so which bays glow — and
 * in which color — is a fixed property of the facility, not a dice roll.
 */
function coverage(depth: number): number {
  return 0.12 + 0.88 * MathUtils.smoothstep(depth, NEON_RAMP.start, NEON_RAMP.full);
}

const LAYOUT = buildLayout();

function buildLayout() {
  const cyan: InstanceSpec[] = [];
  const magenta: InstanceSpec[] = [];
  const leds: InstanceSpec[] = [];

  let bay = 0;
  for (let y = -1.5; y > SHAFT_BOTTOM; y -= RING_SPACING, bay += 1) {
    const density = coverage(-y);

    // Horizontal strips riding the north/south ring beams.
    for (const side of [-1, 1]) {
      if (layoutHash(bay * 2 + (side + 1) / 2) >= density) continue;
      const strip: InstanceSpec = {
        position: [0, y + 0.16, side * 2.79],
        scale: [4.8, 0.055, 0.055],
      };
      (layoutHash(bay * 7 + side * 3 + 1) < MAGENTA_SHARE ? magenta : cyan).push(
        strip,
      );
    }

    // Occasional vertical strip down a corner column.
    if (layoutHash(bay * 5 + 2) < density * 0.35) {
      const corner = CABLE_CORNERS[Math.floor(layoutHash(bay * 9 + 4) * 4)];
      const strip: InstanceSpec = {
        position: [corner[0] * 1.08, y - RING_SPACING / 2, corner[1] * 1.08],
        scale: [0.055, 2.6, 0.055],
      };
      (layoutHash(bay * 11 + 6) < 0.85 ? cyan : magenta).push(strip);
    }
  }

  // LED runner dashes climbing the four corner guide cables.
  CABLE_CORNERS.forEach(([x, z], cable) => {
    let dash = 0;
    for (let y = -2; y > SHAFT_BOTTOM; y -= 1.6, dash += 1) {
      const density = coverage(-y);
      if (layoutHash(cable * 1000 + dash) >= (0.25 + 0.75 * density) * 0.8) {
        continue;
      }
      leds.push({ position: [x, y, z], scale: [0.035, 0.22, 0.035] });
    }
  });

  return { cyan, magenta, leds };
}

export function NeonStrips() {
  const cyanMesh = useRef<InstancedMesh>(null);
  const magentaMesh = useRef<InstancedMesh>(null);
  const ledMesh = useRef<InstancedMesh>(null);
  useInstances(cyanMesh, LAYOUT.cyan);
  useInstances(magentaMesh, LAYOUT.magenta);
  useInstances(ledMesh, LAYOUT.leds);

  return (
    <group>
      <instancedMesh
        ref={cyanMesh}
        args={[undefined, undefined, LAYOUT.cyan.length]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial color={PALETTE.cyan} toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={magentaMesh}
        args={[undefined, undefined, LAYOUT.magenta.length]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial color={MAGENTA_STRIP} toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={ledMesh}
        args={[undefined, undefined, LAYOUT.leds.length]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial color={LED_CYAN} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
