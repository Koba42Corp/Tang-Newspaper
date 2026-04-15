/**
 * Explosive text effect.
 *
 * Characters blast apart on click and reassemble back to their rest positions
 * using spring physics. Used for headline entrance animations.
 */

interface PhysicsChar {
  char: string;
  restX: number;
  restY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  angularVelocity: number;
  opacity: number;
}

export class PhysicsTextSim {
  private chars: PhysicsChar[] = [];
  private animationId: number | null = null;
  private isExploding = false;
  private isReassembling = false;
  private gravity = 0.5;
  private airResistance = 0.98;
  private reassembleSpringK = 0.08;
  private reassembleDamping = 0.9;

  private onRender: ((chars: PhysicsChar[]) => void) | null = null;

  setCharacters(chars: Array<{ char: string; x: number; y: number }>): void {
    this.chars = chars.map((c) => ({
      char: c.char,
      restX: c.x,
      restY: c.y,
      x: c.x,
      y: c.y,
      vx: 0,
      vy: 0,
      rotation: 0,
      angularVelocity: 0,
      opacity: 1,
    }));
  }

  setRenderCallback(cb: (chars: PhysicsChar[]) => void): void {
    this.onRender = cb;
  }

  /**
   * Explode characters from a click point.
   */
  explode(clickX: number, clickY: number): void {
    this.isExploding = true;
    this.isReassembling = false;

    for (const char of this.chars) {
      const dx = char.x - clickX;
      const dy = char.y - clickY;
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 10);

      // Impulse inversely proportional to distance
      const impulse = Math.min(30, 300 / dist);
      const angle = Math.atan2(dy, dx);

      // Add randomness
      const spread = (Math.random() - 0.5) * 0.8;

      char.vx = Math.cos(angle + spread) * impulse * (0.8 + Math.random() * 0.4);
      char.vy = Math.sin(angle + spread) * impulse * (0.8 + Math.random() * 0.4) - 5;
      char.angularVelocity = (Math.random() - 0.5) * 0.3;
    }

    this.start();

    // Auto-reassemble after 1.5 seconds
    setTimeout(() => this.reassemble(), 1500);
  }

  /**
   * Start pulling characters back to rest positions.
   */
  reassemble(): void {
    this.isExploding = false;
    this.isReassembling = true;
  }

  private start(): void {
    if (this.animationId !== null) return;

    const tick = () => {
      this.step();
      this.animationId = requestAnimationFrame(tick);
    };

    this.animationId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private step(): void {
    let allSettled = true;

    for (const char of this.chars) {
      if (this.isExploding) {
        // Gravity
        char.vy += this.gravity;
        // Air resistance
        char.vx *= this.airResistance;
        char.vy *= this.airResistance;
      }

      if (this.isReassembling) {
        // Spring force toward rest position
        const dx = char.restX - char.x;
        const dy = char.restY - char.y;

        char.vx = (char.vx + dx * this.reassembleSpringK) * this.reassembleDamping;
        char.vy = (char.vy + dy * this.reassembleSpringK) * this.reassembleDamping;
        char.angularVelocity *= this.reassembleDamping;

        // Check if settled
        if (
          Math.abs(dx) > 0.5 ||
          Math.abs(dy) > 0.5 ||
          Math.abs(char.vx) > 0.1 ||
          Math.abs(char.vy) > 0.1
        ) {
          allSettled = false;
        }
      } else {
        allSettled = false;
      }

      // Integrate
      char.x += char.vx;
      char.y += char.vy;
      char.rotation += char.angularVelocity;
    }

    this.onRender?.(this.chars);

    // Stop when all characters have settled back
    if (allSettled && this.isReassembling) {
      // Snap to rest positions
      for (const char of this.chars) {
        char.x = char.restX;
        char.y = char.restY;
        char.rotation = 0;
        char.vx = 0;
        char.vy = 0;
        char.angularVelocity = 0;
      }
      this.onRender?.(this.chars);
      this.isReassembling = false;
      this.stop();
    }
  }

  dispose(): void {
    this.stop();
    this.chars = [];
    this.onRender = null;
  }
}
