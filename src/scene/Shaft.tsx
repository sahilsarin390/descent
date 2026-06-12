import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { TOTAL_DEPTH } from '../stations/stations';

/** Shaft half-width: the walls sit at ±3m. */
const HALF = 3;
/** Steelwork rises slightly above the mouth and continues well past the end
 * of the descent, so looking down always reads as more shaft, never a floor. */
const TOP = 0.5;
const BOTTOM = -(TOTAL_DEPTH + 30);
const SPAN = TOP - BOTTOM;
const MID = (TOP + BOTTOM) / 2;
const RING_SPACING = 3;

interface InstanceSpec {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
}

/**
 * All girders share one unit-box geometry stretched per instance, and all
 * cables one unit cylinder — the whole shaft structure is two draw calls.
 * Layouts are deterministic module-level data so counts are known up front.
 */
const GIRDERS = buildGirders();
const CABLES = buildCables();

function buildGirders(): InstanceSpec[] {
  const specs: InstanceSpec[] = [];

  // Four corner columns running the full span.
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      specs.push({
        position: [x * 2.8, MID, z * 2.8],
        scale: [0.28, SPAN, 0.28],
      });
    }
  }

  // Horizontal ring braces every few meters.
  for (let y = -1.5; y > BOTTOM; y -= RING_SPACING) {
    specs.push(
      { position: [0, y, -2.85], scale: [5.6, 0.2, 0.16] },
      { position: [0, y, 2.85], scale: [5.6, 0.2, 0.16] },
      { position: [-2.85, y, 0], scale: [0.16, 0.2, 5.6] },
      { position: [2.85, y, 0], scale: [0.16, 0.2, 5.6] },
    );
  }

  // Diagonal braces on the east/west walls, every other bay, alternating lean.
  const diagonalLength = Math.hypot(5.6, RING_SPACING);
  const diagonalAngle = Math.atan2(RING_SPACING, 5.6);
  let bay = 0;
  for (let y = -1.5; y - RING_SPACING > BOTTOM; y -= RING_SPACING * 2) {
    const lean = bay % 2 === 0 ? diagonalAngle : -diagonalAngle;
    specs.push(
      {
        position: [-2.85, y - RING_SPACING / 2, 0],
        scale: [0.1, 0.12, diagonalLength],
        rotation: [lean, 0, 0],
      },
      {
        position: [2.85, y - RING_SPACING / 2, 0],
        scale: [0.1, 0.12, diagonalLength],
        rotation: [-lean, 0, 0],
      },
    );
    bay += 1;
  }

  return specs;
}

function buildCables(): InstanceSpec[] {
  // A loose central cluster (the implied cab's hoist cables) plus guide
  // cables tucked near the corner columns.
  const runs: [number, number][] = [
    [0.5, 0.3],
    [-0.45, 0.5],
    [-0.2, -0.55],
    [0.35, -0.4],
    [2.5, 2.5],
    [-2.5, 2.5],
    [2.5, -2.5],
    [-2.5, -2.5],
  ];
  return runs.map(([x, z]) => ({
    position: [x, MID, z],
    scale: [0.018, SPAN, 0.018],
  }));
}

function useInstances(
  ref: RefObject<InstancedMesh | null>,
  specs: InstanceSpec[],
) {
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    const position = new Vector3();
    const quaternion = new Quaternion();
    const euler = new Euler();
    const scale = new Vector3();
    specs.forEach((spec, i) => {
      position.set(...spec.position);
      euler.set(...(spec.rotation ?? [0, 0, 0]));
      quaternion.setFromEuler(euler);
      scale.set(...spec.scale);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [ref, specs]);
}

const WALL_SIDES: { position: [number, number, number]; rotationY: number }[] =
  [
    { position: [0, MID, -HALF], rotationY: 0 },
    { position: [0, MID, HALF], rotationY: Math.PI },
    { position: [-HALF, MID, 0], rotationY: Math.PI / 2 },
    { position: [HALF, MID, 0], rotationY: -Math.PI / 2 },
  ];

export function Shaft() {
  const girders = useRef<InstancedMesh>(null);
  const cables = useRef<InstancedMesh>(null);
  useInstances(girders, GIRDERS);
  useInstances(cables, CABLES);

  return (
    <group>
      {WALL_SIDES.map((side) => (
        <mesh
          key={side.rotationY}
          position={side.position}
          rotation-y={side.rotationY}
        >
          <planeGeometry args={[HALF * 2, SPAN]} />
          <meshStandardMaterial color="#0a0d16" roughness={0.9} metalness={0.1} />
        </mesh>
      ))}
      {/* The camera travels inside the structure, so culling by the combined
          bounds would blink everything out mid-shaft. */}
      <instancedMesh
        ref={girders}
        args={[undefined, undefined, GIRDERS.length]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshStandardMaterial color="#10141f" roughness={0.55} metalness={0.75} />
      </instancedMesh>
      <instancedMesh
        ref={cables}
        args={[undefined, undefined, CABLES.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[1, 1, 1, 6]} />
        <meshStandardMaterial color="#0c0f15" roughness={0.5} metalness={0.85} />
      </instancedMesh>
    </group>
  );
}
