import * as THREE from 'three';

const GRID_W = 24;
const GRID_H = 16;

/**
 * Low-resolution 2D velocity field (24x16) for pointer gusts, touch drags, and ambient wind.
 * Updates both CPU sampling (mist parting & leaf advection) and a GPU RGBA DataTexture
 * for vertex shaders without requiring float-texture linear filtering extensions.
 */
export class WindField {
  readonly width = GRID_W;
  readonly height = GRID_H;
  readonly vx = new Float32Array(GRID_W * GRID_H);
  readonly vy = new Float32Array(GRID_W * GRID_H);
  private readonly nextVx = new Float32Array(GRID_W * GRID_H);
  private readonly nextVy = new Float32Array(GRID_W * GRID_H);
  private readonly texData = new Uint8Array(GRID_W * GRID_H * 4);
  readonly texture: THREE.DataTexture;

  pointerX = 0.5;
  pointerY = 0.5;
  pointerActive = false;
  private lastImpulseTime = -10;

  constructor() {
    this.texture = new THREE.DataTexture(
      this.texData,
      GRID_W,
      GRID_H,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.needsUpdate = true;
  }

  /**
   * Inject a directional wind gust around normalized screen coordinates (nx, ny in 0..1).
   */
  addGust(nx: number, ny: number, dirX: number, dirY: number, strength = 1.0) {
    this.pointerX = Math.min(1, Math.max(0, nx));
    this.pointerY = Math.min(1, Math.max(0, ny));
    this.pointerActive = true;
    this.lastImpulseTime = performance.now() * 0.001;

    const gx = this.pointerX * (GRID_W - 1);
    const gy = this.pointerY * (GRID_H - 1);
    const radiusSq = 11.5;

    const clampedDx = Math.max(-2.4, Math.min(2.4, dirX * strength));
    const clampedDy = Math.max(-2.4, Math.min(2.4, dirY * strength));

    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const dx = x - gx;
        const dy = y - gy;
        const d2 = dx * dx + dy * dy;
        if (d2 > radiusSq * 2.2) continue;
        const falloff = Math.exp(-d2 / radiusSq);
        const idx = y * GRID_W + x;
        this.vx[idx] = Math.max(-3.0, Math.min(3.0, this.vx[idx] + clampedDx * falloff));
        this.vy[idx] = Math.max(-3.0, Math.min(3.0, this.vy[idx] + clampedDy * falloff));
      }
    }
  }

  /**
   * Advance ambient breeze, simple semi-Lagrangian advection, diffusion, and decay.
   */
  step(dt: number, timeSec: number) {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    if (timeSec - this.lastImpulseTime > 2.2) {
      this.pointerActive = false;
    }

    // 1. Ambient idle wind + simple neighbor diffusion + damping
    const decay = Math.pow(0.28, safeDt);
    for (let y = 0; y < GRID_H; y++) {
      const ny = y / (GRID_H - 1);
      for (let x = 0; x < GRID_W; x++) {
        const nx = x / (GRID_W - 1);
        const idx = y * GRID_W + x;

        // Semi-Lagrangian backtrace
        const srcX = Math.max(0, Math.min(GRID_W - 1.001, x - this.vx[idx] * safeDt * 3.5));
        const srcY = Math.max(0, Math.min(GRID_H - 1.001, y - this.vy[idx] * safeDt * 3.5));
        const x0 = Math.floor(srcX);
        const y0 = Math.floor(srcY);
        const x1 = Math.min(GRID_W - 1, x0 + 1);
        const y1 = Math.min(GRID_H - 1, y0 + 1);
        const tx = srcX - x0;
        const ty = srcY - y0;

        const i00 = y0 * GRID_W + x0;
        const i10 = y0 * GRID_W + x1;
        const i01 = y1 * GRID_W + x0;
        const i11 = y1 * GRID_W + x1;

        const advX =
          (this.vx[i00] * (1 - tx) + this.vx[i10] * tx) * (1 - ty) +
          (this.vx[i01] * (1 - tx) + this.vx[i11] * tx) * ty;
        const advY =
          (this.vy[i00] * (1 - tx) + this.vy[i10] * tx) * (1 - ty) +
          (this.vy[i01] * (1 - tx) + this.vy[i11] * tx) * ty;

        // Gentle rolling ambient wind
        const ambX = 0.24 + 0.16 * Math.sin(timeSec * 0.65 + ny * 3.8 + nx * 1.4);
        const ambY = 0.06 * Math.cos(timeSec * 0.48 + nx * 4.2 - ny * 1.8);

        this.nextVx[idx] = advX * decay + ambX * (1 - decay);
        this.nextVy[idx] = advY * decay + ambY * (1 - decay);
      }
    }

    // 2. Copy back & pack into RGBA DataTexture (centered at 0.5, range [-1.5, 1.5])
    for (let i = 0; i < GRID_W * GRID_H; i++) {
      const u = this.nextVx[i];
      const v = this.nextVy[i];
      this.vx[i] = u;
      this.vy[i] = v;

      const encX = Math.max(0, Math.min(255, Math.round(((u / 1.5) * 0.5 + 0.5) * 255)));
      const encY = Math.max(0, Math.min(255, Math.round(((v / 1.5) * 0.5 + 0.5) * 255)));
      const mag = Math.min(1, Math.hypot(u, v) / 1.5);

      const p = i * 4;
      this.texData[p] = encX;
      this.texData[p + 1] = encY;
      this.texData[p + 2] = Math.round(mag * 255);
      this.texData[p + 3] = 255;
    }

    this.texture.needsUpdate = true;
  }

  /**
   * Bilinearly sample velocity at normalized screen coordinates (nx, ny in 0..1).
   */
  sample(nx: number, ny: number): [number, number] {
    const x = Math.max(0, Math.min(1, nx)) * (GRID_W - 1);
    const y = Math.max(0, Math.min(1, ny)) * (GRID_H - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(GRID_W - 1, x0 + 1);
    const y1 = Math.min(GRID_H - 1, y0 + 1);
    const tx = x - x0;
    const ty = y - y0;

    const i00 = y0 * GRID_W + x0;
    const i10 = y0 * GRID_W + x1;
    const i01 = y1 * GRID_W + x0;
    const i11 = y1 * GRID_W + x1;

    const vx =
      (this.vx[i00] * (1 - tx) + this.vx[i10] * tx) * (1 - ty) +
      (this.vx[i01] * (1 - tx) + this.vx[i11] * tx) * ty;
    const vy =
      (this.vy[i00] * (1 - tx) + this.vy[i10] * tx) * (1 - ty) +
      (this.vy[i01] * (1 - tx) + this.vy[i11] * tx) * ty;

    return [vx, vy];
  }

  dispose() {
    this.texture.dispose();
  }
}

