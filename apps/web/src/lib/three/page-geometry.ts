import * as THREE from 'three';

/**
 * Page dimensions in world units — matches Dracattus Living Book engine.
 * BoxGeometry(1.28, 1.71, 0.0025) with 30 X-segments for bone deformation.
 */
export const PAGE_WIDTH = 1.28;
export const PAGE_HEIGHT = 1.71;
export const PAGE_DEPTH = 0.0025;
export const PAGE_SEGMENTS = 30;
export const SEGMENT_WIDTH = PAGE_WIDTH / PAGE_SEGMENTS;

/**
 * Builds the BoxGeometry for a single page leaf, with vertex skin weights
 * assigned to a chain of bones. The geometry is translated so the left edge
 * (the spine) is at x=0, and the page extends to x=PAGE_WIDTH.
 *
 * Each vertex is weighted to the two nearest bones based on its X position.
 */
export function buildPageGeometry(): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(
    PAGE_WIDTH,
    PAGE_HEIGHT,
    PAGE_DEPTH,
    PAGE_SEGMENTS,
    2,
    1
  );

  // Shift so the spine pivot sits at x=0
  geo.translate(PAGE_WIDTH / 2, 0, 0);

  const posAttr = geo.getAttribute('position');
  const vertexCount = posAttr.count;

  const skinIndices = new Uint16Array(vertexCount * 4);
  const skinWeights = new Float32Array(vertexCount * 4);

  for (let i = 0; i < vertexCount; i++) {
    const x = posAttr.getX(i);

    // Determine which bone segment this vertex falls in
    const boneFloat = x / SEGMENT_WIDTH;
    const boneIndex = Math.floor(boneFloat);
    const boneNext = Math.min(boneIndex + 1, PAGE_SEGMENTS);
    const fraction = boneFloat - boneIndex;

    // Clamp to valid range
    const bi0 = Math.max(0, Math.min(boneIndex, PAGE_SEGMENTS));
    const bi1 = Math.max(0, Math.min(boneNext, PAGE_SEGMENTS));

    // Two-bone weighting — bone0 gets (1 - fraction), bone1 gets fraction
    const offset = i * 4;
    skinIndices[offset] = bi0;
    skinIndices[offset + 1] = bi1;
    skinIndices[offset + 2] = 0;
    skinIndices[offset + 3] = 0;

    skinWeights[offset] = 1 - fraction;
    skinWeights[offset + 1] = fraction;
    skinWeights[offset + 2] = 0;
    skinWeights[offset + 3] = 0;
  }

  geo.setAttribute(
    'skinIndex',
    new THREE.BufferAttribute(skinIndices, 4)
  );
  geo.setAttribute(
    'skinWeight',
    new THREE.BufferAttribute(skinWeights, 4)
  );

  return geo;
}

/**
 * Creates the bone chain for a single page leaf.
 * 31 bones (PAGE_SEGMENTS + 1), each positioned SEGMENT_WIDTH apart.
 * Returns the root bone and the full array for the skeleton.
 */
export function createBoneChain(): { rootBone: THREE.Bone; bones: THREE.Bone[] } {
  const bones: THREE.Bone[] = [];

  for (let i = 0; i <= PAGE_SEGMENTS; i++) {
    const bone = new THREE.Bone();
    bone.position.x = i === 0 ? 0 : SEGMENT_WIDTH;
    bones.push(bone);

    if (i > 0) {
      bones[i - 1].add(bone);
    }
  }

  return { rootBone: bones[0], bones };
}

/**
 * Assembles a complete page leaf: SkinnedMesh with bone chain, skeleton,
 * and the 6-material setup (spine, edges, front face, back face).
 *
 * Material order for BoxGeometry faces:
 *   0: +X (right edge)
 *   1: -X (left edge / spine)
 *   2: +Y (top edge)
 *   3: -Y (bottom edge)
 *   4: +Z (front face)
 *   5: -Z (back face)
 */
export function createPageLeaf(
  frontTexture: THREE.Texture,
  backTexture: THREE.Texture
): {
  mesh: THREE.SkinnedMesh;
  skeleton: THREE.Skeleton;
  bones: THREE.Bone[];
} {
  const geometry = buildPageGeometry();
  const { rootBone, bones } = createBoneChain();

  const spineMat = new THREE.MeshStandardMaterial({
    color: 0x2a1005,
    roughness: 0.85,
    metalness: 0,
  });

  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0xf0e8d0,
    roughness: 0.85,
    metalness: 0,
  });

  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTexture,
    roughness: 0.85,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const backMat = new THREE.MeshStandardMaterial({
    map: backTexture,
    roughness: 0.85,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // BoxGeometry face order: +X, -X, +Y, -Y, +Z, -Z
  const materials = [
    edgeMat,   // +X right edge
    spineMat,  // -X spine
    edgeMat,   // +Y top edge
    edgeMat,   // -Y bottom edge
    frontMat,  // +Z front face
    backMat,   // -Z back face
  ];

  const mesh = new THREE.SkinnedMesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const skeleton = new THREE.Skeleton(bones);
  mesh.add(rootBone);
  mesh.bind(skeleton);

  return { mesh, skeleton, bones };
}

/**
 * Creates an invisible flat plane for raycasting a page leaf.
 * SkinnedMesh breaks standard raycasting, so we place a flat hit plane
 * at the same position that follows the leaf's overall rotation.
 */
export function createHitPlane(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT);
  geo.translate(PAGE_WIDTH / 2, 0, 0);
  const mat = new THREE.MeshBasicMaterial({
    visible: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, mat);
}
