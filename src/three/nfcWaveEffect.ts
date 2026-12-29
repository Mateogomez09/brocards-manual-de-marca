import * as THREE from 'three';

export class NfcWaveEffect {
  public readonly group = new THREE.Group();
  private readonly rings: THREE.Mesh[] = [];
  private readonly materials: THREE.MeshBasicMaterial[] = [];
  private pulseTime = -1;

  constructor() {
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.RingGeometry(0.42, 0.445, 64);
      const mat = new THREE.MeshBasicMaterial({
        color: '#FF81F3',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      this.rings.push(mesh);
      this.materials.push(mat);
      this.group.add(mesh);
    }
  }

  public triggerPulse(): void {
    this.pulseTime = 0;
  }

  public update(dt: number, ambientActive: boolean, elapsed: number): void {
    if (this.pulseTime >= 0) {
      this.pulseTime += dt;
      for (let i = 0; i < this.rings.length; i++) {
        const localT = this.pulseTime - i * 0.14;
        if (localT > 0 && localT < 1.25) {
          const p = localT / 1.25;
          const scale = 1 + p * 3.6;
          this.rings[i].scale.setScalar(scale);
          this.materials[i].opacity = (1 - p) * 0.72;
        } else {
          this.materials[i].opacity = 0;
        }
      }
      if (this.pulseTime > 1.65) {
        this.pulseTime = -1;
      }
      return;
    }

    if (ambientActive) {
      for (let i = 0; i < this.rings.length; i++) {
        const phase = ((elapsed * 0.45 + i * 0.33) % 1);
        this.rings[i].scale.setScalar(1 + phase * 2.5);
        this.materials[i].opacity = (1 - phase) * 0.28;
      }
    } else {
      for (const m of this.materials) {
        m.opacity = 0;
      }
    }
  }

  public dispose(): void {
    for (const r of this.rings) {
      r.geometry.dispose();
    }
    for (const m of this.materials) {
      m.dispose();
    }
  }
}
