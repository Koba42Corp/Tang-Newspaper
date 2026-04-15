import * as THREE from 'three';

/**
 * Exponential-decay angle damping — replaces GSAP-based timeline easing.
 *
 * Smoothly interpolates an Euler rotation axis toward a target angle using
 * a critically-damped exponential decay. The difference is wrapped to [-PI, PI]
 * so the rotation always takes the shortest path.
 *
 * This is the core easing primitive for the Dracattus bone-curl system.
 *
 * @param rotation - The THREE.Euler to mutate
 * @param axis - Which axis to interpolate: 'x', 'y', or 'z'
 * @param target - Target angle in radians
 * @param smoothTime - Damping time constant in seconds (higher = slower convergence)
 * @param delta - Frame delta time in seconds
 */
export function dampAngle(
  rotation: THREE.Euler,
  axis: 'x' | 'y' | 'z',
  target: number,
  smoothTime: number,
  delta: number
): void {
  const current = rotation[axis];
  let diff = target - current;

  // Wrap to [-PI, PI] for shortest-path rotation
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  const t = 1 - Math.exp(-delta / Math.max(0.001, smoothTime));
  rotation[axis] = current + diff * t;
}

/**
 * Scalar version of dampAngle for non-Euler values.
 * Returns the new value (does not mutate).
 *
 * @param current - Current value
 * @param target - Target value
 * @param smoothTime - Damping time constant in seconds
 * @param delta - Frame delta time in seconds
 * @returns The interpolated value
 */
export function dampScalar(
  current: number,
  target: number,
  smoothTime: number,
  delta: number
): number {
  const diff = target - current;
  const t = 1 - Math.exp(-delta / Math.max(0.001, smoothTime));
  return current + diff * t;
}
