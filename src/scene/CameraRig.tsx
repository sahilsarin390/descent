import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CatmullRomCurve3, MathUtils, Vector2, Vector3 } from 'three';
import { TOTAL_DEPTH } from '../stations/stations';
import { descent } from '../systems/scroll';

/** Where the camera waits at progress 0: just off the platform, eye height. */
const SURFACE_EYE = new Vector3(0, 1.8, 6);
/** What it looks at while at the surface: the shaft mouth on the platform. */
const SURFACE_TARGET = new Vector3(0, 0.9, 0);

/** How far along the curve (0..1) the gaze leads the camera. */
const LOOK_AHEAD = 0.035;
/**
 * The spline continues past the end of the descent so the gaze always has
 * real curve (with sway) to lead into. Without this, the look-ahead clamps
 * to the curve end, the gaze collapses toward straight down — a lookAt
 * singularity — and the last meter jitters.
 */
const CURVE_OVERSHOOT = 12;
/** Portion of the descent over which the gaze tips from the plate to the shaft. */
const TIP_OVER_END = 0.06;
/** Mouse parallax: how far (meters) the viewpoint drifts at full deflection. */
const PARALLAX = new Vector2(0.28, 0.14);
/** Damping rate for the parallax drift — lower is heavier. */
const PARALLAX_LAMBDA = 2.2;

/**
 * The camera rides a Catmull-Rom spline built from the station depths:
 * it starts outside the shaft mouth, tips over the edge, then sinks with a
 * slight lateral sway so the descent reads as suspended rather than on
 * rails. The gaze leads the camera down the curve, which produces a natural
 * downward lean without any explicit rotation keyframes.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const curve = useMemo(buildDescentCurve, []);

  // Arc-length fraction where the camera ends: exactly TOTAL_DEPTH meters
  // down, even though the curve itself continues into the overshoot.
  const endT = useMemo(() => {
    const probe = new Vector3();
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      curve.getPointAt(mid, probe);
      if (probe.y > -TOTAL_DEPTH) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }, [curve]);

  const pos = useRef(new Vector3()).current;
  const ahead = useRef(new Vector3()).current;
  const target = useRef(new Vector3()).current;
  const parallax = useRef(new Vector2()).current;

  useFrame((state, delta) => {
    const t = MathUtils.clamp(descent.progress, 0, 1) * endT;

    curve.getPointAt(t, pos);
    curve.getPointAt(Math.min(t + LOOK_AHEAD, 1), ahead);
    ahead.y -= 2.5;

    // Blend the gaze from the surface plate to the shaft below as the
    // descent begins, so arrival frames the plate, not the hole.
    const tipOver = MathUtils.smoothstep(t, 0, TIP_OVER_END);
    target.lerpVectors(SURFACE_TARGET, ahead, tipOver);

    // Damped pointer drift, applied to the position only — the gaze stays
    // anchored on the spline target, so the head moves but the eyes don't.
    parallax.x = MathUtils.damp(parallax.x, state.pointer.x, PARALLAX_LAMBDA, delta);
    parallax.y = MathUtils.damp(parallax.y, state.pointer.y, PARALLAX_LAMBDA, delta);

    camera.position.copy(pos);
    camera.position.x += parallax.x * PARALLAX.x;
    camera.position.y += parallax.y * PARALLAX.y;
    camera.lookAt(target);

    descent.depth = Math.max(0, -pos.y);
  });

  return null;
}

function buildDescentCurve(): CatmullRomCurve3 {
  const points: Vector3[] = [
    SURFACE_EYE.clone(),
    new Vector3(0, 1.2, 2.4),
    new Vector3(0, -2.5, 0),
  ];

  // Sway is eased in below the mouth so the tip-over stays clean, then
  // wanders within ~0.45m of the shaft axis.
  for (let d = 8; d <= TOTAL_DEPTH + CURVE_OVERSHOOT; d += 6) {
    const sway = MathUtils.smoothstep(d, 8, 20) * 0.45;
    points.push(
      new Vector3(Math.sin(d * 0.33) * sway, -d, Math.cos(d * 0.21) * sway),
    );
  }

  return new CatmullRomCurve3(points);
}
