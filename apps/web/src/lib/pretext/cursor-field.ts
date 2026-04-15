import { TEXT_PHYSICS } from '@tang/shared';

interface CharPosition {
  char: string;
  restX: number;
  restY: number;
  currentX: number;
  currentY: number;
  velocityX: number;
  velocityY: number;
}

/**
 * Cursor-reactive text physics simulation.
 *
 * Runs in a requestAnimationFrame loop, completely outside React's render cycle.
 * Characters are repelled from the cursor position using a spring-damper model.
 *
 * The cursor position is provided in canvas pixel coordinates (mapped from
 * Three.js UV coordinates via raycasting).
 */
export class CursorField {
  private characters: CharPosition[] = [];
  private cursorX = -1000;
  private cursorY = -1000;
  private animationId: number | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private onUpdate: (() => void) | null = null;
  private font = '14px "Source Serif Pro", serif';

  private readonly springK = TEXT_PHYSICS.springK;
  private readonly damping = TEXT_PHYSICS.damping;
  private readonly influenceRadius = TEXT_PHYSICS.influenceRadius;
  private readonly maxDisplacement = TEXT_PHYSICS.maxDisplacement;

  /**
   * Initialize with character positions from the layout engine.
   */
  setCharacters(
    chars: Array<{ char: string; x: number; y: number }>,
    font?: string
  ): void {
    if (font) this.font = font;
    this.characters = chars.map((c) => ({
      char: c.char,
      restX: c.x,
      restY: c.y,
      currentX: c.x,
      currentY: c.y,
      velocityX: 0,
      velocityY: 0,
    }));
  }

  /**
   * Set the canvas to render displaced characters onto.
   */
  setCanvas(
    canvas: HTMLCanvasElement,
    onUpdate: () => void
  ): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onUpdate = onUpdate;
  }

  /**
   * Update cursor position in canvas pixel coordinates.
   */
  setCursorPosition(x: number, y: number): void {
    this.cursorX = x;
    this.cursorY = y;
  }

  /**
   * Start the physics simulation loop.
   */
  start(): void {
    if (this.animationId !== null) return;

    const tick = () => {
      this.step();
      this.animationId = requestAnimationFrame(tick);
    };

    this.animationId = requestAnimationFrame(tick);
  }

  /**
   * Stop the simulation.
   */
  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * Single physics step + render.
   */
  private step(): void {
    let anyMoved = false;

    for (const char of this.characters) {
      // Distance from cursor
      const dx = char.currentX - this.cursorX;
      const dy = char.currentY - this.cursorY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Repulsion force (within influence radius)
      let forceX = 0;
      let forceY = 0;

      if (dist < this.influenceRadius && dist > 0.1) {
        const strength =
          (1 - dist / this.influenceRadius) * this.maxDisplacement * 0.5;
        forceX = (dx / dist) * strength;
        forceY = (dy / dist) * strength;
      }

      // Spring force pulling back to rest position
      const springX = (char.restX - char.currentX) * this.springK;
      const springY = (char.restY - char.currentY) * this.springK;

      // Apply forces
      char.velocityX = (char.velocityX + forceX + springX) * this.damping;
      char.velocityY = (char.velocityY + forceY + springY) * this.damping;

      // Integrate position
      char.currentX += char.velocityX;
      char.currentY += char.velocityY;

      // Clamp displacement
      const dispX = char.currentX - char.restX;
      const dispY = char.currentY - char.restY;
      const dispDist = Math.sqrt(dispX * dispX + dispY * dispY);
      if (dispDist > this.maxDisplacement) {
        const scale = this.maxDisplacement / dispDist;
        char.currentX = char.restX + dispX * scale;
        char.currentY = char.restY + dispY * scale;
      }

      // Check if any character has meaningful displacement
      if (Math.abs(char.velocityX) > 0.01 || Math.abs(char.velocityY) > 0.01) {
        anyMoved = true;
      }
    }

    // Only redraw if something moved
    if (anyMoved) {
      this.render();
    }
  }

  /**
   * Render displaced characters to canvas.
   */
  private render(): void {
    if (!this.ctx || !this.canvas) return;

    // Clear the affected region (dirty rect optimization would go here)
    // For now, clear and redraw all characters
    this.ctx.font = this.font;
    this.ctx.fillStyle = '#1a1a1a';

    for (const char of this.characters) {
      this.ctx.fillText(char.char, char.currentX, char.currentY);
    }

    // Notify texture manager to update
    this.onUpdate?.();
  }

  /**
   * Cleanup.
   */
  dispose(): void {
    this.stop();
    this.characters = [];
    this.canvas = null;
    this.ctx = null;
    this.onUpdate = null;
  }
}
