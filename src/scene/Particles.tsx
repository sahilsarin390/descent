import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Color, ShaderMaterial } from 'three';
import { PALETTE, TOTAL_DEPTH } from '../stations/stations';

const TOP = 2;
const BOTTOM = -(TOTAL_DEPTH + 6);
const SPAN = TOP - BOTTOM;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vFade;
  varying float vSeed;
  varying float vDepthMix;

  void main() {
    vec3 p = position;

    // Slow upward drift, wrapped over the shaft's vertical span: against
    // the camera's downward travel it reinforces the sense of sinking.
    float drift = uTime * (0.15 + aSeed * 0.2);
    p.y = ${BOTTOM.toFixed(1)} + mod(p.y + drift - ${BOTTOM.toFixed(1)}, ${SPAN.toFixed(1)});
    p.x += sin(uTime * 0.2 + aSeed * 40.0) * 0.3;
    p.z += cos(uTime * 0.16 + aSeed * 30.0) * 0.3;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.4 + aSeed * 2.2) * uPixelRatio * (8.0 / -mv.z);
    vFade = smoothstep(26.0, 4.0, -mv.z);
    vSeed = aSeed;
    vDepthMix = clamp((-p.y - 12.0) / 34.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCyan;
  uniform vec3 uMagenta;
  varying float vFade;
  varying float vSeed;
  varying float vDepthMix;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.08, d) * vFade * 0.38;
    // Motes take the color of their depth band: cyan up top, a growing
    // magenta share deeper down — dust as part of the lighting, not snow.
    float magentaShare = 0.12 + 0.38 * vDepthMix;
    vec3 tint = mix(uCyan, uMagenta, step(vSeed, magentaShare));
    gl_FragColor = vec4(tint, alpha);
  }
`;

export function Particles({ count = 1200 }: { count?: number }) {
  const material = useRef<ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 5.6;
      positions[i * 3 + 1] = TOP - Math.random() * SPAN;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5.6;
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uCyan: { value: new Color(PALETTE.cyan).multiplyScalar(0.75) },
      uMagenta: { value: new Color(PALETTE.magenta).multiplyScalar(0.8) },
    }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    material.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry key={count}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
