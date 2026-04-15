'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CursorField } from '@/lib/pretext/cursor-field';
import { PAGE_WIDTH, PAGE_HEIGHT } from '@tang/shared';

/**
 * Hook that maps mouse position from Three.js UV space
 * to canvas pixel coordinates for cursor-reactive text.
 *
 * Uses raycasting to find the intersection point on the page mesh,
 * converts to UV, then to canvas pixels.
 */
export function useMousePhysics(
  meshRef: React.RefObject<THREE.Mesh | null>,
  cursorField: CursorField | null
) {
  const { camera, gl } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!meshRef.current || !cursorField) return;

      // Normalize mouse position
      const rect = gl.domElement.getBoundingClientRect();
      mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Raycast
      raycaster.current.setFromCamera(mouse.current, camera);
      const intersects = raycaster.current.intersectObject(meshRef.current);

      if (intersects.length > 0 && intersects[0].uv) {
        // Convert UV to canvas pixel coordinates
        const uv = intersects[0].uv;
        const canvasX = uv.x * PAGE_WIDTH;
        const canvasY = (1 - uv.y) * PAGE_HEIGHT; // Flip Y

        cursorField.setCursorPosition(canvasX, canvasY);
      } else {
        // Cursor off-page
        cursorField.setCursorPosition(-1000, -1000);
      }
    },
    [camera, gl, meshRef, cursorField]
  );

  useEffect(() => {
    const domElement = gl.domElement;
    domElement.addEventListener('mousemove', handleMouseMove);
    return () => domElement.removeEventListener('mousemove', handleMouseMove);
  }, [gl, handleMouseMove]);
}
