import { useEffect, useRef } from 'react';
import { TOTAL_DEPTH, METERS_PER_VIEWPORT } from './stations/stations';
import { initScroll } from './systems/scroll';

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => initScroll(trackRef.current!), []);

  return (
    <div
      ref={trackRef}
      className="descent-track"
      style={{ height: `${(TOTAL_DEPTH / METERS_PER_VIEWPORT) * 100}vh` }}
    />
  );
}
