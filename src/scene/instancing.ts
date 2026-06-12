import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';

export interface InstanceSpec {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
}

/** Write a static layout of InstanceSpecs into an InstancedMesh once. */
export function useInstances(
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

/**
 * Deterministic 0..1 hash for layout decisions (which bays get strips,
 * which color). Stable across reloads so the shaft always looks the same.
 */
export function layoutHash(n: number): number {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}
