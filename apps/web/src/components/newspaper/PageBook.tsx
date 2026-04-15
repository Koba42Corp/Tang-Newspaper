'use client';

import { useMemo, useCallback, useRef, useEffect, createRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BookLeaf, type BookLeafHandle } from './PageMesh';
import { TextureManager } from '@/lib/three/texture-manager';
import { useNewspaperStore } from '@/store/newspaper-store';
import { usePageTurn } from '@/hooks/usePageTurn';
import { renderPageToCanvas } from '@/lib/newspaper/layout-engine';

/* ------------------------------------------------------------------ */
/*  Particles                                                          */
/* ------------------------------------------------------------------ */

const PARTICLE_COUNT = 280;

function GoldParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const frameCounter = useRef(0);

  const { positions, geometry } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 1] = Math.random() * 3 - 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { positions: pos, geometry: geo };
  }, []);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: 0xd4a053,
        size: 0.015,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  useFrame((state) => {
    // Update every 3rd frame for performance
    frameCounter.current += 1;
    if (frameCounter.current % 3 !== 0) return;

    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0004;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

function Scene() {
  const { currentPage, totalPages, pages } = useNewspaperStore();
  const { turnForward, turnBackward } = usePageTurn();

  // Book group ref for floating animation
  const bookGroupRef = useRef<THREE.Group>(null);

  // Each "leaf" holds a front page and back page (2 pages per leaf).
  // Total leaves = ceil(totalPages / 2)
  const totalLeaves = Math.max(1, Math.ceil(totalPages / 2));

  // The current leaf index determines which leaves are "opened" (turned left)
  // currentPage 0 = leaf 0 front, currentPage 1 = leaf 0 back (but in our model,
  // currentPage maps to which leaf we're looking at)
  const currentLeaf = Math.floor(currentPage / 2);

  // Texture manager
  const textureManager = useMemo(
    () =>
      new TextureManager((ctx, pageIndex, width, height) => {
        if (pages[pageIndex]) {
          renderPageToCanvas(ctx, pages[pageIndex], width, height);
        } else {
          // Blank page
          ctx.fillStyle = '#f5f0e1';
          ctx.fillRect(0, 0, width, height);
        }
      }),
    [pages]
  );

  // Eager preload first 8 pages, rest via requestIdleCallback
  useEffect(() => {
    const eagerCount = Math.min(8, totalPages);
    const eagerPages = Array.from({ length: eagerCount }, (_, i) => i);
    textureManager.preload(eagerPages);

    if (totalPages > 8 && typeof requestIdleCallback !== 'undefined') {
      let idx = 8;
      const loadNext = (deadline: IdleDeadline) => {
        while (idx < totalPages && deadline.timeRemaining() > 5) {
          textureManager.getTexture(idx);
          idx++;
        }
        if (idx < totalPages) {
          requestIdleCallback(loadNext);
        }
      };
      const handle = requestIdleCallback(loadNext);
      return () => {
        if (typeof cancelIdleCallback !== 'undefined') {
          cancelIdleCallback(handle);
        }
      };
    }
  }, [totalPages, textureManager]);

  useEffect(() => () => textureManager.dispose(), [textureManager]);

  // Blank texture for pages that don't exist
  const blankTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 1024;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f5f0e1';
    ctx.fillRect(0, 0, 768, 1024);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, []);

  const getTexture = useCallback(
    (pageIdx: number) => {
      if (pageIdx >= 0 && pageIdx < totalPages) {
        return textureManager.getTexture(pageIdx);
      }
      return blankTexture;
    },
    [textureManager, totalPages, blankTexture]
  );

  // Create refs array for all leaves
  const leafRefs = useMemo(() => {
    return Array.from({ length: totalLeaves }, () => createRef<BookLeafHandle>());
  }, [totalLeaves]);

  // Render loop: tick all leaves and float the book
  useFrame((state, delta) => {
    // Float the book gently
    if (bookGroupRef.current) {
      bookGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.015;
    }

    // Tick each leaf's bone animation
    for (let i = 0; i < totalLeaves; i++) {
      leafRefs[i]?.current?.tick(delta);
    }
  });

  // Shadow map reference for the key light
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    if (keyLightRef.current) {
      keyLightRef.current.shadow.mapSize.width = 2048;
      keyLightRef.current.shadow.mapSize.height = 2048;
      keyLightRef.current.shadow.camera.near = 0.1;
      keyLightRef.current.shadow.camera.far = 20;
      keyLightRef.current.shadow.camera.left = -3;
      keyLightRef.current.shadow.camera.right = 3;
      keyLightRef.current.shadow.camera.top = 3;
      keyLightRef.current.shadow.camera.bottom = -3;
    }
  }, []);

  return (
    <>
      {/* --- Lighting: matches Dracattus setup --- */}

      {/* Ambient: warm parchment fill */}
      <ambientLight color={0xfff5e0} intensity={0.5} />

      {/* Key directional: warm white from upper-right */}
      <directionalLight
        ref={keyLightRef}
        color={0xffeedd}
        intensity={2.5}
        position={[2, 5, 2]}
        castShadow
      />

      {/* Fill directional: softer warm from left */}
      <directionalLight
        color={0xffddaa}
        intensity={0.5}
        position={[-3, 2, -1]}
      />

      {/* Candle point lights */}
      <pointLight
        color={0xff9944}
        intensity={1.0}
        distance={5}
        decay={2}
        position={[1.5, 1.0, 1.2]}
      />
      <pointLight
        color={0xff8833}
        intensity={0.8}
        distance={5}
        decay={2}
        position={[-1.4, 0.9, 0.8]}
      />

      {/* --- Gold dust particles --- */}
      <GoldParticles />

      {/* --- Book group: rotation.y = PI/2, rotation.x = 0.18 --- */}
      <group
        ref={bookGroupRef}
        rotation={[0.18, Math.PI / 2, 0]}
      >
        {Array.from({ length: totalLeaves }, (_, leafIdx) => {
          const frontPageIdx = leafIdx * 2;
          const backPageIdx = leafIdx * 2 + 1;
          const isOpened = leafIdx < currentLeaf;

          return (
            <BookLeaf
              key={leafIdx}
              ref={leafRefs[leafIdx]}
              frontTexture={getTexture(frontPageIdx)}
              backTexture={getTexture(backPageIdx)}
              opened={isOpened}
              leafIndex={leafIdx}
              totalLeaves={totalLeaves}
              onClickFront={() => turnForward()}
              onClickBack={() => turnBackward()}
            />
          );
        })}
      </group>

      {/* --- Orbit controls with damping --- */}
      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        target={[0, -0.1, 0]}
        minDistance={1.5}
        maxDistance={5}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Canvas wrapper                                                     */
/* ------------------------------------------------------------------ */

export function PageBook() {
  return (
    <Canvas
      className="newspaper-canvas"
      camera={{
        fov: 45,
        near: 0.05,
        far: 50,
        position: [0, 1.0, -2.2],
      }}
      shadows
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ scene, gl }) => {
        // Background and fog matching Dracattus
        scene.background = new THREE.Color(0x08080f);
        scene.fog = new THREE.FogExp2(0x08080f, 0.09);

        // Renderer tone mapping
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
      }}
    >
      <Scene />
    </Canvas>
  );
}
