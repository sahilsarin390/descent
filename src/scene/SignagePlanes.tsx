import { useMemo } from 'react';
import { PALETTE, shaftSignage } from '../stations/stations';
import { signTexture } from './textures';

/**
 * Glowing facility signage on the east/west walls (the strips own
 * north/south). Planes alternate sides going down; text and tone come
 * entirely from stations config — adding a sign never touches scene code.
 */
export function SignagePlanes() {
  const textures = useMemo(
    () => shaftSignage.map((sign) => signTexture(sign.text, PALETTE[sign.tone])),
    [],
  );

  return (
    <group>
      {shaftSignage.map((sign, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <group
            key={`${sign.depth}:${sign.text}`}
            position={[side * 2.87, -sign.depth, 0]}
            rotation-y={(-side * Math.PI) / 2}
          >
            <mesh position={[0, 0, -0.03]}>
              <boxGeometry args={[3.6, 0.7, 0.05]} />
              <meshStandardMaterial
                color="#0d1018"
                roughness={0.5}
                metalness={0.6}
              />
            </mesh>
            <mesh>
              <planeGeometry args={[3.4, 0.53]} />
              <meshBasicMaterial
                map={textures[i]}
                transparent
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
