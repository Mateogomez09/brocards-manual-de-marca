import * as THREE from 'three';
import { MEMORY_PHOTOS } from '../data/brandManualData';
import type { MemoryPhotoSpec } from '../types/brand';

interface MemoryNode {
  mesh: THREE.Mesh;
  spec: MemoryPhotoSpec;
  index: number;
  baseOrbitPos: THREE.Vector3;
  baseOrbitRot: THREE.Euler;
}

function renderMemoryCardCanvas(
  canvas: HTMLCanvasElement,
  spec: MemoryPhotoSpec,
  img: HTMLImageElement | null
): void {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d')!;

  // Marco editorial blanco galería
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Borde sutil
  ctx.strokeStyle = 'rgba(10, 10, 12, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const pad = 44;
  const photoW = W - pad * 2;
  const photoH = H - 220;

  // Placeholder degradado cálido mientras carga la imagen
  const grad = ctx.createLinearGradient(pad, pad, pad + photoW, pad + photoH);
  grad.addColorStop(0, '#F1EEF6');
  grad.addColorStop(1, '#E6D9EA');
  ctx.fillStyle = grad;
  ctx.fillRect(pad, pad, photoW, photoH);

  if (img && img.complete && img.naturalWidth > 0) {
    // Cover crop centrado
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = photoW / photoH;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, pad, pad, photoW, photoH);
  }

  // Pie editorial de memoria
  ctx.fillStyle = '#FF81F3';
  ctx.beginPath();
  ctx.arc(pad + 10, H - 118, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0A0A0C';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(spec.caption, pad + 32, H - 108);

  ctx.fillStyle = '#6E6E73';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`${spec.author} · ${spec.timestamp}`, pad, H - 56);
}

export class MemoryConstellation {
  public readonly group = new THREE.Group();
  private readonly nodes: MemoryNode[] = [];
  private readonly textures: THREE.CanvasTexture[] = [];
  private sealAnim = 0; // 0 = desplegado en órbita, 1 = sellado dentro de la tarjeta
  private hoveredIndex: number | null = null;
  private featuredIndex = 0;

  constructor() {
    const orbitPositions: [number, number, number, number, number][] = [
      [-1.18, 0.48, 0.22, 0.22, -0.05],
      [1.20, 0.46, 0.16, -0.22, 0.05],
      [-1.30, -0.24, -0.14, 0.25, 0.04],
      [1.28, -0.26, -0.10, -0.24, -0.05],
      [-0.64, 0.78, -0.38, 0.12, -0.04],
      [0.66, 0.76, -0.36, -0.14, 0.04],
    ];

    const planeGeo = new THREE.PlaneGeometry(0.66, 0.81);

    MEMORY_PHOTOS.forEach((spec, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 768;
      canvas.height = 944;
      renderMemoryCardCanvas(canvas, spec, null);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.textures.push(tex);

      const img = new Image();
      img.onload = () => {
        renderMemoryCardCanvas(canvas, spec, img);
        tex.needsUpdate = true;
      };
      img.src = spec.url;

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.userData = { memoryIndex: idx };

      const [ox, oy, oz, ry, rz] = orbitPositions[idx];
      this.nodes.push({
        mesh,
        spec,
        index: idx,
        baseOrbitPos: new THREE.Vector3(ox, oy, oz),
        baseOrbitRot: new THREE.Euler(0, ry, rz),
      });
      this.group.add(mesh);
    });
  }

  public setFeaturedIndex(idx: number): void {
    this.featuredIndex = idx;
  }

  public setHoveredMesh(mesh: THREE.Object3D | null): void {
    if (mesh && typeof mesh.userData.memoryIndex === 'number') {
      this.hoveredIndex = mesh.userData.memoryIndex;
    } else {
      this.hoveredIndex = null;
    }
  }

  public getInteractableMeshes(): THREE.Mesh[] {
    return this.nodes.map((n) => n.mesh);
  }

  public update(dt: number, visibility: number, isSealed: boolean, elapsed: number): void {
    const targetSeal = isSealed ? 1 : 0;
    this.sealAnim += (targetSeal - this.sealAnim) * (1 - Math.exp(-6.5 * dt));

    this.group.visible = visibility > 0.01;
    if (!this.group.visible) return;

    const spread = (1 - this.sealAnim) * visibility;

    for (const node of this.nodes) {
      const floatY = Math.sin(elapsed * 1.3 + node.index * 1.15) * 0.045;
      const spiralAngle = this.sealAnim * Math.PI * 1.3;
      const cosA = Math.cos(spiralAngle);
      const sinA = Math.sin(spiralAngle);

      const ox = node.baseOrbitPos.x * spread;
      const oy = (node.baseOrbitPos.y + floatY) * spread;
      const oz = node.baseOrbitPos.z * spread;

      node.mesh.position.set(ox * cosA - oz * sinA, oy, ox * sinA + oz * cosA);
      node.mesh.rotation.set(
        node.baseOrbitRot.x,
        node.baseOrbitRot.y + Math.sin(elapsed * 0.6 + node.index) * 0.04,
        node.baseOrbitRot.z * (1 - this.sealAnim)
      );

      const isFeatured = node.index === this.featuredIndex;
      const isHovered = node.index === this.hoveredIndex;
      const baseScale = isHovered ? 1.14 : isFeatured ? 1.07 : 0.96;
      const finalScale = Math.max(0.04, baseScale * (1 - this.sealAnim * 0.92) * (0.3 + 0.7 * visibility));
      node.mesh.scale.setScalar(finalScale);

      const mat = node.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = visibility * (1 - this.sealAnim * 0.95);
    }
  }

  public dispose(): void {
    for (const t of this.textures) t.dispose();
    for (const n of this.nodes) {
      n.mesh.geometry.dispose();
      (n.mesh.material as THREE.Material).dispose();
    }
  }
}
