import { useSyncExternalStore } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { CameraRig } from './CameraRig';
import { Shaft } from './Shaft';
import { ShaftLights } from './ShaftLights';
import { NeonStrips } from './NeonStrips';
import { HazardMarks } from './HazardMarks';
import { SignagePlanes } from './SignagePlanes';
import { Particles } from './Particles';
import { SurfaceExterior } from './SurfaceExterior';
import { perf } from '../systems/performance';
import type { QualityTier } from '../systems/performance';
import { PALETTE } from '../stations/stations';

const PARTICLE_COUNTS: Record<QualityTier, number> = {
  high: 1200,
  medium: 800,
  low: 400,
};

export function ShaftScene() {
  const { tier, dpr, maxDpr } = useSyncExternalStore(perf.subscribe, perf.get);

  return (
    <Canvas
      className="shaft-canvas"
      dpr={dpr}
      camera={{ position: [0, 1.8, 6], fov: 55, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor
        // factor eases 0..1 with sustained performance; map it across the
        // device's DPR range so resolution sheds first, effects last.
        onChange={({ factor }) => perf.setDpr(1 + factor * (maxDpr - 1))}
        onDecline={() => perf.degrade()}
        onIncline={() => perf.recover()}
        flipflops={3}
        onFallback={() => perf.degrade()}
      />
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.042]} />
      <ambientLight color="#1d2440" intensity={0.5} />
      <SurfaceExterior />
      <Shaft />
      <NeonStrips />
      <HazardMarks />
      <SignagePlanes />
      <ShaftLights />
      <Particles count={PARTICLE_COUNTS[tier]} />
      <CameraRig />
    </Canvas>
  );
}
