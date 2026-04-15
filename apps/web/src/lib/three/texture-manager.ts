import * as THREE from 'three';
import { PAGE_WIDTH, PAGE_HEIGHT } from '@tang/shared';

const MAX_TEXTURES = 6;

interface TextureEntry {
  pageIndex: number;
  texture: THREE.CanvasTexture;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  lastUsed: number;
}

export class TextureManager {
  private pool: Map<number, TextureEntry> = new Map();
  private renderPage: (
    ctx: CanvasRenderingContext2D,
    pageIndex: number,
    width: number,
    height: number
  ) => void;

  constructor(
    renderPage: (
      ctx: CanvasRenderingContext2D,
      pageIndex: number,
      width: number,
      height: number
    ) => void
  ) {
    this.renderPage = renderPage;
  }

  getTexture(pageIndex: number): THREE.CanvasTexture {
    const existing = this.pool.get(pageIndex);
    if (existing) {
      existing.lastUsed = Date.now();
      return existing.texture;
    }

    // Evict oldest if at capacity
    if (this.pool.size >= MAX_TEXTURES) {
      this.evictOldest();
    }

    // Create new canvas and texture
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_WIDTH;
    canvas.height = PAGE_HEIGHT;
    const ctx = canvas.getContext('2d')!;

    // Render the page content
    this.renderPage(ctx, pageIndex, PAGE_WIDTH, PAGE_HEIGHT);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;

    const entry: TextureEntry = {
      pageIndex,
      texture,
      canvas,
      ctx,
      lastUsed: Date.now(),
    };

    this.pool.set(pageIndex, entry);
    return texture;
  }

  invalidate(pageIndex: number): void {
    const entry = this.pool.get(pageIndex);
    if (entry) {
      this.renderPage(entry.ctx, pageIndex, PAGE_WIDTH, PAGE_HEIGHT);
      entry.texture.needsUpdate = true;
    }
  }

  preload(pageIndices: number[]): void {
    for (const idx of pageIndices) {
      if (!this.pool.has(idx)) {
        this.getTexture(idx);
      }
    }
  }

  private evictOldest(): void {
    let oldestTime = Infinity;
    let oldestKey: number | null = null;

    for (const [key, entry] of this.pool) {
      if (entry.lastUsed < oldestTime) {
        oldestTime = entry.lastUsed;
        oldestKey = key;
      }
    }

    if (oldestKey !== null) {
      const entry = this.pool.get(oldestKey)!;
      entry.texture.dispose();
      this.pool.delete(oldestKey);
    }
  }

  dispose(): void {
    for (const [, entry] of this.pool) {
      entry.texture.dispose();
    }
    this.pool.clear();
  }
}
