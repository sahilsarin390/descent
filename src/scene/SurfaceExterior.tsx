import { useMemo } from 'react';
import { AdditiveBlending, BackSide, Object3D, Path, Shape, ShapeGeometry } from 'three';
import { PALETTE } from '../stations/stations';

/** The opening in the ground is slightly wider than the shaft walls. */
const MOUTH_HALF = 3.2;
const RIM = 1.8;

function buildGroundGeometry(): ShapeGeometry {
  const shape = new Shape();
  shape.moveTo(-120, -120);
  shape.lineTo(120, -120);
  shape.lineTo(120, 120);
  shape.lineTo(-120, 120);

  const mouth = new Path();
  mouth.moveTo(-MOUTH_HALF, -MOUTH_HALF);
  mouth.lineTo(-MOUTH_HALF, MOUTH_HALF);
  mouth.lineTo(MOUTH_HALF, MOUTH_HALF);
  mouth.lineTo(MOUTH_HALF, -MOUTH_HALF);
  shape.holes.push(mouth);

  const geometry = new ShapeGeometry(shape, 1);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/**
 * Level 0: night exterior. Flat ground with the shaft mouth cut out of it,
 * a freight platform rim, a headframe over the opening, and the site's one
 * light hung from the headframe beam. The designation plate is DOM
 * (floors/SurfaceFloor) so its text stays selectable.
 */
export function SurfaceExterior() {
  const ground = useMemo(buildGroundGeometry, []);
  const lightTarget = useMemo(() => {
    const target = new Object3D();
    target.position.set(0, 0, 0);
    return target;
  }, []);

  return (
    <group>
      <mesh geometry={ground}>
        <meshStandardMaterial color="#0a0d12" roughness={1} metalness={0} />
      </mesh>

      {/* Freight platform rim around the mouth */}
      {([
        [0, -(MOUTH_HALF + RIM / 2), MOUTH_HALF * 2 + RIM * 2, RIM],
        [0, MOUTH_HALF + RIM / 2, MOUTH_HALF * 2 + RIM * 2, RIM],
        [-(MOUTH_HALF + RIM / 2), 0, RIM, MOUTH_HALF * 2],
        [MOUTH_HALF + RIM / 2, 0, RIM, MOUTH_HALF * 2],
      ] as const).map(([x, z, width, depth]) => (
        <mesh key={`${x},${z}`} position={[x, 0.06, z]}>
          <boxGeometry args={[width, 0.12, depth]} />
          <meshStandardMaterial
            color="#141921"
            roughness={0.7}
            metalness={0.4}
          />
        </mesh>
      ))}

      {/* Headframe: four posts and a crossbeam carrying the light */}
      {([
        [-3.5, -3.5],
        [3.5, -3.5],
        [-3.5, 3.5],
        [3.5, 3.5],
      ] as const).map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, 2.6, z]}>
          <boxGeometry args={[0.22, 5.2, 0.22]} />
          <meshStandardMaterial
            color="#1c222c"
            roughness={0.75}
            metalness={0.5}
          />
        </mesh>
      ))}
      {([-3.5, 3.5] as const).map((z) => (
        <mesh key={z} position={[0, 5.31, z]}>
          <boxGeometry args={[7.2, 0.26, 0.26]} />
          <meshStandardMaterial
            color="#1c222c"
            roughness={0.75}
            metalness={0.5}
          />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0]}>
        <boxGeometry args={[0.3, 0.3, 7.2]} />
        <meshStandardMaterial color="#1c222c" roughness={0.75} metalness={0.5} />
      </mesh>

      {/* The site's single light, hung from the crossbeam */}
      <primitive object={lightTarget} />
      <mesh position={[0.6, 5.16, 1.1]}>
        <boxGeometry args={[0.34, 0.16, 0.34]} />
        <meshBasicMaterial color="#dcebf7" />
      </mesh>
      <spotLight
        position={[0.6, 5.1, 1.1]}
        target={lightTarget}
        color="#d8e6f2"
        intensity={420}
        angle={0.68}
        penumbra={0.65}
        decay={2}
      />
      {/* Faint cold sky fill — just enough to separate the headframe
          silhouettes from the night. Reads as moonless sky, not a lamp. */}
      <hemisphereLight
        color="#1e2a44"
        groundColor="#070910"
        intensity={0.25}
      />

      {/* Cyan leaking up out of the mouth — the surface tease of what's
          below (visual direction spec §4). The shaft below is the implied
          source; the cone is a faked volume, the uplight catches the
          headframe's underside. */}
      <pointLight
        position={[0, -3, 0]}
        color={PALETTE.cyan}
        intensity={18}
        distance={15}
        decay={2}
      />
      {/* Kept low and narrow: at arrival the camera stands 3m away, so a
          tall cone would fill the whole frame and drown the night. BackSide
          shows only the far inner faces — one additive layer, reads as a
          column of haze standing in the mouth. */}
      <mesh position={[0, 0.45, 0]} rotation-y={Math.PI / 4}>
        <cylinderGeometry args={[2.1, 3.05, 2.1, 4, 1, true]} />
        <meshBasicMaterial
          color={PALETTE.cyan}
          transparent
          opacity={0.022}
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
