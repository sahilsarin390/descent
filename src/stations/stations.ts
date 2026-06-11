/**
 * Station configs — depth waypoints the camera spline passes through.
 * Adding a floor later means adding an entry here plus a content file;
 * scene code never changes (spec §8/§9).
 */
export interface Station {
  id: string;
  /** Meters below the surface. Positive numbers go down. */
  depth: number;
  lightingPreset: 'surface-night' | 'shaft';
}

export const stations: Station[] = [
  { id: 'surface', depth: 0, lightingPreset: 'surface-night' },
  { id: 'shaft-end', depth: 60, lightingPreset: 'shaft' },
];

export const TOTAL_DEPTH = stations[stations.length - 1].depth;

/** Scroll track sizing: how many meters of descent one viewport-height of scroll covers. */
export const METERS_PER_VIEWPORT = 10;
