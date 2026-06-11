import { Canvas } from '@react-three/fiber';
import { CameraRig } from './CameraRig';
import { Shaft } from './Shaft';
import { ShaftLights } from './ShaftLights';
import { Particles } from './Particles';
import { SurfaceExterior } from './SurfaceExterior';

const VOID = '#04060a';

export function ShaftScene() {
  return (
    <Canvas
      className="shaft-canvas"
      dpr={[1, 2]}
      camera={{ position: [0, 1.8, 6], fov: 55, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[VOID]} />
      <fogExp2 attach="fog" args={[VOID, 0.045]} />
      <ambientLight color="#1a2230" intensity={0.4} />
      <SurfaceExterior />
      <Shaft />
      <ShaftLights />
      <Particles />
      <CameraRig />
    </Canvas>
  );
}
