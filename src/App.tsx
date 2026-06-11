import { useEffect, useRef } from 'react';
import { TOTAL_DEPTH, METERS_PER_VIEWPORT } from './stations/stations';
import { initScroll } from './systems/scroll';
import { ShaftScene } from './scene/ShaftScene';
import { SurfaceFloor } from './floors/SurfaceFloor';
import { DepthCounter } from './hud/DepthCounter';

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => initScroll(trackRef.current!), []);

  return (
    <>
      <div className="canvas-root">
        <ShaftScene />
      </div>
      <div
        ref={trackRef}
        className="descent-track"
        style={{ height: `${(TOTAL_DEPTH / METERS_PER_VIEWPORT) * 100}vh` }}
      />
      <SurfaceFloor />
      <DepthCounter />
    </>
  );
}
