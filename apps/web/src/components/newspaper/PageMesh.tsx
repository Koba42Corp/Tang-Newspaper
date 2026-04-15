'use client';

import { useRef, useMemo, useEffect, useImperativeHandle, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPageLeaf, createHitPlane, PAGE_WIDTH, PAGE_HEIGHT } from '@/lib/three/page-geometry';
import { updatePageBones } from '@/lib/three/page-curl-shader';

export interface BookLeafHandle {
  /** Called per frame from the parent's useFrame loop */
  tick: (delta: number) => void;
  /** The skinned mesh for direct access if needed */
  mesh: THREE.SkinnedMesh | null;
  /** The hit plane for raycasting */
  hitPlane: THREE.Mesh | null;
}

interface BookLeafProps {
  /** Front face texture (recto) */
  frontTexture: THREE.Texture;
  /** Back face texture (verso) */
  backTexture: THREE.Texture;
  /** Whether this leaf has been turned to the left (opened) */
  opened: boolean;
  /** Leaf index used for stacking z-offset to prevent z-fighting */
  leafIndex: number;
  /** Total number of leaves in the book */
  totalLeaves: number;
  /** Called when the hit plane is clicked */
  onClickFront?: () => void;
  /** Called when the back hit area is clicked */
  onClickBack?: () => void;
}

/**
 * BookLeaf — a single page leaf in the Dracattus bone-curl book system.
 *
 * Wraps a SkinnedMesh with a 31-bone chain and an invisible hit plane for
 * raycasting. The leaf curls via per-frame bone rotation driven by
 * dampAngle exponential decay — no shader deformation, no GSAP timeline.
 *
 * Usage in R3F:
 *   <BookLeaf ref={leafRef} frontTexture={...} backTexture={...} opened={false} ... />
 *
 * The parent calls leafRef.current.tick(delta) each frame via useFrame.
 */
export const BookLeaf = forwardRef<BookLeafHandle, BookLeafProps>(
  function BookLeaf(
    { frontTexture, backTexture, opened, leafIndex, totalLeaves, onClickFront, onClickBack },
    ref
  ) {
    const groupRef = useRef<THREE.Group>(null);
    const meshRef = useRef<THREE.SkinnedMesh | null>(null);
    const hitPlaneRef = useRef<THREE.Mesh | null>(null);
    const bonesRef = useRef<THREE.Bone[]>([]);
    const stateChangeTimeRef = useRef<number>(performance.now());
    const prevOpenedRef = useRef<boolean>(opened);

    // Track state changes for the turning time calculation
    useEffect(() => {
      if (prevOpenedRef.current !== opened) {
        stateChangeTimeRef.current = performance.now();
        prevOpenedRef.current = opened;
      }
    }, [opened]);

    // Build the leaf once, update textures when they change
    const { mesh, skeleton, bones, hitPlane } = useMemo(() => {
      const result = createPageLeaf(frontTexture, backTexture);
      const hp = createHitPlane();
      return { ...result, hitPlane: hp };
    }, []);

    // Update textures on the materials when props change
    useEffect(() => {
      const materials = mesh.material as THREE.MeshStandardMaterial[];
      // material index 4 = front face (+Z), index 5 = back face (-Z)
      if (materials[4]) materials[4].map = frontTexture;
      if (materials[5]) materials[5].map = backTexture;
      materials[4]?.map && (materials[4].map.needsUpdate = true);
      materials[5]?.map && (materials[5].map.needsUpdate = true);
    }, [frontTexture, backTexture, mesh]);

    // Store refs on mount
    useEffect(() => {
      meshRef.current = mesh;
      hitPlaneRef.current = hitPlane;
      bonesRef.current = bones;
    }, [mesh, hitPlane, bones]);

    // Expose tick method and mesh references to parent
    useImperativeHandle(ref, () => ({
      tick(delta: number) {
        const elapsed = performance.now() - stateChangeTimeRef.current;
        updatePageBones(bonesRef.current, opened, elapsed, delta);
      },
      get mesh() {
        return meshRef.current;
      },
      get hitPlane() {
        return hitPlaneRef.current;
      },
    }), [opened]);

    // Small z-offset per leaf to prevent z-fighting between stacked leaves
    const zOffset = (leafIndex / totalLeaves) * 0.003;

    return (
      <group ref={groupRef} position={[0, 0, zOffset]}>
        <primitive object={mesh} />
        <primitive
          object={hitPlane}
          onClick={(e: THREE.Event) => {
            (e as any).stopPropagation?.();
            if (opened && onClickBack) {
              onClickBack();
            } else if (!opened && onClickFront) {
              onClickFront();
            }
          }}
        />
      </group>
    );
  }
);
