import { TOTAL_DEPTH, METERS_PER_VIEWPORT } from './stations/stations';

export default function App() {
  return (
    <div
      className="descent-track"
      style={{ height: `${(TOTAL_DEPTH / METERS_PER_VIEWPORT) * 100}vh` }}
    />
  );
}
