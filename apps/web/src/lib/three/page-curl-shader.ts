/**
 * Bone-based page curl constants and update logic.
 *
 * Replaces the old vertex-shader curl approach. Page deformation is now driven
 * by rotating bones in a SkinnedMesh chain, matching the Dracattus Living Book
 * engine technique.
 *
 * Each page leaf has 31 bones (indices 0..30). Per frame, each bone's Y-rotation
 * is set via dampAngle() exponential decay easing toward a target angle computed
 * from three overlapping curve regions: inside curve, outside curve, and turning
 * intensity.
 */

import * as THREE from 'three';
import { PAGE_SEGMENTS } from './page-geometry';
import { dampAngle } from './easing';

/** Strength of the inner spine curl (bones 0..7) */
export const INSIDE_CURVE_STRENGTH = 0.18;

/** Strength of the outer edge curl (bones 8..30) */
export const OUTSIDE_CURVE_STRENGTH = 0.05;

/** Strength of the mid-turn bulge across all bones */
export const TURNING_CURVE_STRENGTH = 0.09;

/** Duration in ms of the turning animation pulse */
export const TURN_DURATION_MS = 400;

/** Smoothing factor for dampAngle easing (seconds) */
export const BONE_SMOOTH_TIME = 0.5;

/**
 * Computes the target rotation angle for a single bone during page curl.
 *
 * @param boneIndex - Index of the bone (0..PAGE_SEGMENTS)
 * @param targetRotation - Target page angle: -PI/2 when opened (turned left), PI/2 when closed (right)
 * @param turningTime - Normalized turning pulse: sin(clamp(elapsed, 0, 400) / 400 * PI)
 */
export function computeBoneTargetAngle(
  boneIndex: number,
  targetRotation: number,
  turningTime: number
): number {
  // Inside curve: stronger near the spine (bones 0..7)
  const insideCurveIntensity =
    boneIndex < 8 ? Math.sin(boneIndex * 0.2 + 0.25) : 0;

  // Outside curve: gentler at the trailing edge (bones 8..30)
  const outsideCurveIntensity =
    boneIndex >= 8 ? Math.cos(boneIndex * 0.3 + 0.09) : 0;

  // Turning intensity: a sine bulge across the full bone chain, modulated by turningTime
  const turningIntensity =
    Math.sin((boneIndex * Math.PI) / PAGE_SEGMENTS) * turningTime;

  return (
    INSIDE_CURVE_STRENGTH * insideCurveIntensity * targetRotation -
    OUTSIDE_CURVE_STRENGTH * outsideCurveIntensity * targetRotation +
    TURNING_CURVE_STRENGTH * turningIntensity * targetRotation
  );
}

/**
 * Updates all bones in a page leaf for one frame.
 *
 * @param bones - Array of 31 bones for this leaf
 * @param opened - Whether the page has been turned to the left (opened)
 * @param timeSinceStateChange - Milliseconds since the page started turning
 * @param delta - Frame delta time in seconds
 */
export function updatePageBones(
  bones: THREE.Bone[],
  opened: boolean,
  timeSinceStateChange: number,
  delta: number
): void {
  const targetRotation = opened ? -Math.PI / 2 : Math.PI / 2;
  const clampedTime = Math.min(TURN_DURATION_MS, timeSinceStateChange);
  const turningTime = Math.sin((clampedTime / TURN_DURATION_MS) * Math.PI);

  for (let i = 0; i <= PAGE_SEGMENTS; i++) {
    const targetAngle = computeBoneTargetAngle(i, targetRotation, turningTime);
    dampAngle(bones[i].rotation, 'y', targetAngle, BONE_SMOOTH_TIME, delta);
  }
}
