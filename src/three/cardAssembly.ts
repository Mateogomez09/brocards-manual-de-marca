import * as THREE from 'three';
import type { AnatomyLayerId, CardFinish } from '../types/brand';
import { generateCardTextures, type CardTextureBundle } from './cardTextures';

export const CARD_WIDTH = 1.712;
export const CARD_HEIGHT = 1.08;
export const CARD_RADIUS = 0.064;
export const CARD_THICKNESS = 0.026;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Crea una lámina de tarjeta con UVs normalizados [0,1] y grupos separados:
 * 0 = cara frontal (+Z), 1 = canto/bisel CNC, 2 = cara trasera (-Z, U invertido para evitar espejo)
 */
function createRoundedCardShell(depth: number, bevelSize: number): THREE.BufferGeometry {
  const innerW = CARD_WIDTH - bevelSize * 2;
  const innerH = CARD_HEIGHT - bevelSize * 2;
  const shape = createRoundedRectShape(innerW, innerH, Math.max(0.01, CARD_RADIUS - bevelSize));

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 24,
  });

  geo.center();
  const nonIndexed = geo.index ? geo.toNonIndexed() : geo;
  nonIndexed.computeVertexNormals();

  const pos = nonIndexed.getAttribute('position') as THREE.BufferAttribute;
  const norm = nonIndexed.getAttribute('normal') as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);

  const frontIdx: number[] = [];
  const bevelIdx: number[] = [];
  const backIdx: number[] = [];

  for (let i = 0; i < pos.count; i += 3) {
    const nz = (norm.getZ(i) + norm.getZ(i + 1) + norm.getZ(i + 2)) / 3;
    let group = 1;
    if (nz > 0.85) group = 0;
    else if (nz < -0.85) group = 2;

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const x = pos.getX(vi);
      const y = pos.getY(vi);
      let u = (x + CARD_WIDTH / 2) / CARD_WIDTH;
      const v = (y + CARD_HEIGHT / 2) / CARD_HEIGHT;
      if (group === 2) {
        u = 1 - u;
      }
      uv[vi * 2] = u;
      uv[vi * 2 + 1] = v;

      if (group === 0) frontIdx.push(vi);
      else if (group === 2) backIdx.push(vi);
      else bevelIdx.push(vi);
    }
  }

  // Reordenar vértices por grupo para asignaciones de material limpias
  const reorderedPos = new Float32Array(pos.count * 3);
  const reorderedNorm = new Float32Array(pos.count * 3);
  const reorderedUv = new Float32Array(pos.count * 2);

  const allIdx = [...frontIdx, ...bevelIdx, ...backIdx];
  for (let dst = 0; dst < allIdx.length; dst++) {
    const src = allIdx[dst];
    reorderedPos[dst * 3] = pos.getX(src);
    reorderedPos[dst * 3 + 1] = pos.getY(src);
    reorderedPos[dst * 3 + 2] = pos.getZ(src);

    reorderedNorm[dst * 3] = norm.getX(src);
    reorderedNorm[dst * 3 + 1] = norm.getY(src);
    reorderedNorm[dst * 3 + 2] = norm.getZ(src);

    reorderedUv[dst * 2] = uv[src * 2];
    reorderedUv[dst * 2 + 1] = uv[src * 2 + 1];
  }

  const finalGeo = new THREE.BufferGeometry();
  finalGeo.setAttribute('position', new THREE.BufferAttribute(reorderedPos, 3));
  finalGeo.setAttribute('normal', new THREE.BufferAttribute(reorderedNorm, 3));
  finalGeo.setAttribute('uv', new THREE.BufferAttribute(reorderedUv, 2));

  finalGeo.addGroup(0, frontIdx.length, 0);
  finalGeo.addGroup(frontIdx.length, bevelIdx.length, 1);
  finalGeo.addGroup(frontIdx.length + bevelIdx.length, backIdx.length, 2);

  if (nonIndexed !== geo) nonIndexed.dispose();
  geo.dispose();
  return finalGeo;
}

function createNfcCoilLayer(): THREE.Group {
  const group = new THREE.Group();

  const coilMat = new THREE.MeshPhysicalMaterial({
    color: '#ff81f3',
    emissive: '#ff81f3',
    emissiveIntensity: 0.65,
    metalness: 0.65,
    roughness: 0.2,
  });

  // 4 espiras rectangulares redondeadas concéntricas
  for (let i = 0; i < 4; i++) {
    const inset = 0.14 + i * 0.055;
    const w = CARD_WIDTH - inset * 2;
    const h = CARD_HEIGHT - inset * 2;
    const r = Math.max(0.02, CARD_RADIUS - inset * 0.25);

    const outer = createRoundedRectShape(w, h, r);
    const inner = createRoundedRectShape(w - 0.024, h - 0.024, Math.max(0.015, r - 0.012));
    outer.holes.push(inner);

    const spiralGeo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.004,
      bevelEnabled: false,
      curveSegments: 16,
    });
    spiralGeo.center();
    group.add(new THREE.Mesh(spiralGeo, coilMat));
  }

  // Microchip NFC central
  const chipGeo = new THREE.BoxGeometry(0.22, 0.18, 0.012);
  const chipMat = new THREE.MeshPhysicalMaterial({
    color: '#141418',
    metalness: 0.5,
    roughness: 0.28,
    clearcoat: 0.5,
  });
  const chip = new THREE.Mesh(chipGeo, chipMat);
  group.add(chip);

  const dieGeo = new THREE.BoxGeometry(0.09, 0.09, 0.015);
  const die = new THREE.Mesh(dieGeo, coilMat);
  group.add(die);

  return group;
}

function createMemoryCoreLayer(): THREE.Mesh {
  const shape = createRoundedRectShape(CARD_WIDTH - 0.06, CARD_HEIGHT - 0.06, CARD_RADIUS - 0.02);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: false,
    curveSegments: 18,
  });
  geo.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color: '#1e1e26',
    metalness: 0.15,
    roughness: 0.35,
    transparent: true,
    opacity: 0.88,
    clearcoat: 0.6,
  });

  return new THREE.Mesh(geo, mat);
}

export class CardAssembly {
  public readonly group = new THREE.Group();
  public readonly frontShell: THREE.Mesh;
  public readonly backShell: THREE.Mesh;
  public readonly nfcCoilLayer: THREE.Group;
  public readonly memoryCoreLayer: THREE.Mesh;

  private readonly frontMat: THREE.MeshPhysicalMaterial;
  private readonly backMat: THREE.MeshPhysicalMaterial;
  private readonly bevelMat: THREE.MeshPhysicalMaterial;
  private readonly innerMat: THREE.MeshStandardMaterial;

  private textures: CardTextureBundle | null = null;
  private readonly maxAnisotropy: number;

  constructor(maxAnisotropy: number) {
    this.maxAnisotropy = maxAnisotropy;

    this.frontMat = new THREE.MeshPhysicalMaterial({
      metalness: 0.36,
      roughness: 0.26,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      bumpScale: 0.0025,
      envMapIntensity: 1.25,
    });

    this.backMat = new THREE.MeshPhysicalMaterial({
      metalness: 0.36,
      roughness: 0.26,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      bumpScale: 0.0025,
      envMapIntensity: 1.25,
    });

    this.bevelMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e2e8',
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 0.5,
      envMapIntensity: 1.5,
    });

    this.innerMat = new THREE.MeshStandardMaterial({
      color: '#202026',
      metalness: 0.4,
      roughness: 0.45,
    });

    const halfDepth = CARD_THICKNESS / 2 - 0.004;
    const frontGeo = createRoundedCardShell(halfDepth, 0.004);
    const backGeo = createRoundedCardShell(halfDepth, 0.004);

    this.frontShell = new THREE.Mesh(frontGeo, [this.frontMat, this.bevelMat, this.innerMat]);
    this.backShell = new THREE.Mesh(backGeo, [this.innerMat, this.bevelMat, this.backMat]);
    this.nfcCoilLayer = createNfcCoilLayer();
    this.memoryCoreLayer = createMemoryCoreLayer();

    this.nfcCoilLayer.visible = false;
    this.memoryCoreLayer.visible = false;

    this.group.add(this.frontShell, this.nfcCoilLayer, this.memoryCoreLayer, this.backShell);
    this.setExplode(0);
  }

  public setFinishAndLabel(finish: CardFinish, label: string, uid: string): void {
    const nextTextures = generateCardTextures(finish, label, uid, this.maxAnisotropy);

    this.frontMat.map = nextTextures.frontMap;
    this.frontMat.roughnessMap = nextTextures.frontRoughness;
    this.frontMat.bumpMap = nextTextures.frontBump;

    this.backMat.map = nextTextures.backMap;
    this.backMat.roughnessMap = nextTextures.backRoughness;
    this.backMat.bumpMap = nextTextures.backBump;

    if (finish === 'blanco') {
      this.frontMat.metalness = 0.72;
      this.frontMat.roughness = 0.24;
      this.frontMat.clearcoat = 0.15;
      this.frontMat.envMapIntensity = 1.65;
      this.bevelMat.color.set('#d8dbe4');
      this.bevelMat.metalness = 0.96;
      this.bevelMat.roughness = 0.12;
    } else if (finish === 'negro') {
      this.frontMat.metalness = 0.86;
      this.frontMat.roughness = 0.26;
      this.frontMat.clearcoat = 0.18;
      this.frontMat.envMapIntensity = 1.75;
      this.bevelMat.color.set('#5a5c68');
      this.bevelMat.metalness = 0.96;
      this.bevelMat.roughness = 0.12;
    } else {
      this.frontMat.metalness = 0.74;
      this.frontMat.roughness = 0.23;
      this.frontMat.clearcoat = 0.2;
      this.frontMat.envMapIntensity = 1.65;
      this.bevelMat.color.set('#ff9df6');
      this.bevelMat.metalness = 0.94;
      this.bevelMat.roughness = 0.12;
    }

    this.backMat.metalness = this.frontMat.metalness;
    this.backMat.roughness = this.frontMat.roughness;
    this.backMat.clearcoat = this.frontMat.clearcoat;
    this.backMat.envMapIntensity = this.frontMat.envMapIntensity;

    this.frontMat.needsUpdate = true;
    this.backMat.needsUpdate = true;
    this.bevelMat.needsUpdate = true;

    if (this.textures) this.textures.dispose();
    this.textures = nextTextures;
  }

  public setExplode(amount: number): void {
    const clamped = Math.max(0, Math.min(1, amount));
    const showInner = clamped > 0.005;
    this.nfcCoilLayer.visible = showInner;
    this.memoryCoreLayer.visible = showInner;

    const baseHalf = CARD_THICKNESS * 0.25;
    this.frontShell.position.z = baseHalf + clamped * 0.46;
    this.nfcCoilLayer.position.z = clamped * 0.16;
    this.memoryCoreLayer.position.z = -clamped * 0.16;
    this.backShell.position.z = -baseHalf - clamped * 0.46;
  }

  public setHighlightLayer(layer: AnatomyLayerId): void {
    const pulse = (target: AnatomyLayerId) => (layer === target ? 0.18 : 0.0);
    this.frontMat.emissive.set('#ff81f3');
    this.frontMat.emissiveIntensity = pulse('front');

    this.backMat.emissive.set('#ff81f3');
    this.backMat.emissiveIntensity = pulse('back');

    const coreMat = this.memoryCoreLayer.material as THREE.MeshPhysicalMaterial;
    coreMat.emissive.set('#ff81f3');
    coreMat.emissiveIntensity = pulse('core') * 1.8;

    this.nfcCoilLayer.scale.setScalar(layer === 'coil' ? 1.035 : 1.0);
  }

  public dispose(): void {
    if (this.textures) this.textures.dispose();
    this.frontShell.geometry.dispose();
    this.backShell.geometry.dispose();
    this.memoryCoreLayer.geometry.dispose();
  }
}
