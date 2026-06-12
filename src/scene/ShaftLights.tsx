import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Matrix4, PointLight, Vector3 } from 'three';
import { PALETTE, TOTAL_DEPTH } from '../stations/stations';
import { descent } from '../systems/scroll';

const FIRST_FIXTURE = 8;
const FIXTURE_SPACING = 10;
/** Fixtures continue past the end of the descent: receding glows below the
 * camera sell the unknown depth. Only the slabs are paid for down there —
 * the real lights never leave the camera's neighborhood. */
const FIXTURE_COUNT =
  Math.floor((TOTAL_DEPTH + 24 - FIRST_FIXTURE) / FIXTURE_SPACING) + 1;

/** Fixtures alternate between the north and south walls on the way down. */
function fixturePosition(index: number, out: Vector3): Vector3 {
  const side = index % 2 === 0 ? -1 : 1;
  return out.set(0.0, -(FIRST_FIXTURE + index * FIXTURE_SPACING), side * 2.78);
}

/**
 * Every fixture is a cheap emissive slab, but only the two nearest the
 * camera carry real PointLights — the lights are recycled to whichever
 * fixtures bracket the current depth, so passing them reads as sweeping
 * flares without paying for a light per fixture.
 */
export function ShaftLights() {
  const fixtures = useRef<InstancedMesh>(null);
  const lightA = useRef<PointLight>(null);
  const lightB = useRef<PointLight>(null);
  const scratch = useRef(new Vector3()).current;

  useLayoutEffect(() => {
    const mesh = fixtures.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    const position = new Vector3();
    for (let i = 0; i < FIXTURE_COUNT; i += 1) {
      fixturePosition(i, position);
      matrix.makeScale(0.6, 0.12, 0.08);
      matrix.setPosition(position);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const nearest = Math.max(
      0,
      Math.min(
        FIXTURE_COUNT - 2,
        Math.round((descent.depth - FIRST_FIXTURE) / FIXTURE_SPACING),
      ),
    );
    if (lightA.current) {
      fixturePosition(nearest, scratch);
      // Pull the light off the wall so it grazes the girders instead of
      // burying itself in the fixture slab.
      lightA.current.position.set(scratch.x, scratch.y, scratch.z * 0.8);
    }
    if (lightB.current) {
      fixturePosition(nearest + 1, scratch);
      lightB.current.position.set(scratch.x, scratch.y, scratch.z * 0.8);
    }
  });

  return (
    <group>
      <instancedMesh
        ref={fixtures}
        args={[undefined, undefined, FIXTURE_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial color={PALETTE.cyan} toneMapped={false} />
      </instancedMesh>
      {/* The sweep pair alternates color roles: cyan structure light chased
          by a magenta one, per the visual direction spec. */}
      <pointLight
        ref={lightA}
        color={PALETTE.cyan}
        intensity={26}
        distance={16}
        decay={2}
      />
      <pointLight
        ref={lightB}
        color={PALETTE.magenta}
        intensity={20}
        distance={16}
        decay={2}
      />
    </group>
  );
}
