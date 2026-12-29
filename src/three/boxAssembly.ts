import * as THREE from 'three';

function createRoundedRectPath(w: number, h: number, r: number): THREE.Path {
  const p = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  p.moveTo(-hw + r, -hh);
  p.lineTo(hw - r, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + r);
  p.lineTo(hw, hh - r);
  p.quadraticCurveTo(hw, hh, hw - r, hh);
  p.lineTo(-hw + r, hh);
  p.quadraticCurveTo(-hw, hh, -hw, hh - r);
  p.lineTo(-hw, -hh + r);
  p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return p;
}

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

function createFrameGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  innerW: number,
  innerH: number,
  innerR: number,
  depth: number,
  bevelSize: number
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(outerW, outerH, outerR);
  shape.holes.push(createRoundedRectPath(innerW, innerH, innerR));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}

/**
 * Tapa monolítica de una sola pieza (sin escalones ni picos en esquinas).
 * Grupos: 0 = cara superior (+Z local -> +Y mundo), 1 = laterales y biseles (UVs box-mapped), 2 = cara inferior (-Z local).
 */
function createMonolithicLidGeometry(
  w: number,
  h: number,
  r: number,
  depth: number,
  bevel: number
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.006, r - bevel));
  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 36,
  });
  raw.center();

  const geo = raw.index ? raw.toNonIndexed() : raw;
  geo.computeVertexNormals();

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);

  const topIdx: number[] = [];
  const sideIdx: number[] = [];
  const bottomIdx: number[] = [];

  const uvScale = 1.15;

  for (let i = 0; i < pos.count; i += 3) {
    const nz = (norm.getZ(i) + norm.getZ(i + 1) + norm.getZ(i + 2)) / 3;
    const nx = Math.abs((norm.getX(i) + norm.getX(i + 1) + norm.getX(i + 2)) / 3);
    const ny = Math.abs((norm.getY(i) + norm.getY(i + 1) + norm.getY(i + 2)) / 3);

    let group = 1;
    if (nz > 0.94) group = 0;
    else if (nz < -0.94) group = 2;

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      const x = pos.getX(vi);
      const y = pos.getY(vi);
      const z = pos.getZ(vi);

      if (group === 0 || group === 2) {
        uv[vi * 2] = (x + w / 2) / w;
        uv[vi * 2 + 1] = (y + h / 2) / h;
      } else {
        // Proyección cúbica uniforme para textura continua en paredes y biseles
        if (nx > ny) {
          uv[vi * 2] = (y + h / 2) * uvScale;
          uv[vi * 2 + 1] = (z + depth / 2) * uvScale;
        } else {
          uv[vi * 2] = (x + w / 2) * uvScale;
          uv[vi * 2 + 1] = (z + depth / 2) * uvScale;
        }
      }

      if (group === 0) topIdx.push(vi);
      else if (group === 2) bottomIdx.push(vi);
      else sideIdx.push(vi);
    }
  }

  const allIdx = [...topIdx, ...sideIdx, ...bottomIdx];
  const rPos = new Float32Array(pos.count * 3);
  const rNorm = new Float32Array(pos.count * 3);
  const rUv = new Float32Array(pos.count * 2);

  for (let dst = 0; dst < allIdx.length; dst++) {
    const src = allIdx[dst];
    rPos[dst * 3] = pos.getX(src);
    rPos[dst * 3 + 1] = pos.getY(src);
    rPos[dst * 3 + 2] = pos.getZ(src);
    rNorm[dst * 3] = norm.getX(src);
    rNorm[dst * 3 + 1] = norm.getY(src);
    rNorm[dst * 3 + 2] = norm.getZ(src);
    rUv[dst * 2] = uv[src * 2];
    rUv[dst * 2 + 1] = uv[src * 2 + 1];
  }

  const finalGeo = new THREE.BufferGeometry();
  finalGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  finalGeo.setAttribute('normal', new THREE.BufferAttribute(rNorm, 3));
  finalGeo.setAttribute('uv', new THREE.BufferAttribute(rUv, 2));
  finalGeo.addGroup(0, topIdx.length, 0);
  finalGeo.addGroup(topIdx.length, sideIdx.length, 1);
  finalGeo.addGroup(topIdx.length + sideIdx.length, bottomIdx.length, 2);

  if (geo !== raw) geo.dispose();
  raw.dispose();
  return finalGeo;
}

/**
 * Pared exterior de la base con UVs cúbicos uniformes para compartir la misma textura de papel.
 */
function createOuterBaseWallGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  innerW: number,
  innerH: number,
  innerR: number,
  depth: number,
  bevel: number
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(outerW - bevel * 2, outerH - bevel * 2, Math.max(0.006, outerR - bevel));
  shape.holes.push(createRoundedRectPath(innerW, innerH, innerR));
  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 36,
  });
  raw.center();

  const geo = raw.index ? raw.toNonIndexed() : raw;
  geo.computeVertexNormals();
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const uvScale = 1.15;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (nz > 0.8) {
      uv[i * 2] = (x + outerW / 2) * uvScale;
      uv[i * 2 + 1] = (y + outerH / 2) * uvScale;
    } else if (nx > ny) {
      uv[i * 2] = (y + outerH / 2) * uvScale;
      uv[i * 2 + 1] = (z + depth / 2) * uvScale;
    } else {
      uv[i * 2] = (x + outerW / 2) * uvScale;
      uv[i * 2 + 1] = (z + depth / 2) * uvScale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (geo !== raw) raw.dispose();
  return geo;
}

/**
 * Crea el troquel negro mate con hueco exacto de la tarjeta + 2 muescas semicirculares para los dedos.
 */
function createDieCutInsertGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  slotW: number,
  slotH: number,
  slotR: number,
  notchR: number,
  depth: number
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(outerW, outerH, outerR);

  const hw = slotW / 2;
  const hh = slotH / 2;
  const hole = new THREE.Path();
  hole.moveTo(-hw + slotR, -hh);
  hole.lineTo(-notchR, -hh);
  hole.absarc(0, -hh, notchR, Math.PI, 0, false);
  hole.lineTo(hw - slotR, -hh);
  hole.quadraticCurveTo(hw, -hh, hw, -hh + slotR);
  hole.lineTo(hw, hh - slotR);
  hole.quadraticCurveTo(hw, hh, hw - slotR, hh);
  hole.lineTo(notchR, hh);
  hole.absarc(0, hh, notchR, 0, Math.PI, false);
  hole.lineTo(-hw + slotR, hh);
  hole.quadraticCurveTo(-hw, hh, -hw, hh - slotR);
  hole.lineTo(-hw, -hh + slotR);
  hole.quadraticCurveTo(-hw, -hh, -hw + slotR, -hh);

  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.center();

  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + outerW / 2) / outerW;
    uv[i * 2 + 1] = (pos.getY(i) + outerH / 2) / outerH;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number
): void {
  const chars = text.split('');
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((acc, w) => acc + w, 0) + tracking * Math.max(0, chars.length - 1);
  let x = cx - totalW / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + tracking;
  }
}

interface PaperTexturePack {
  albedoCanvas: HTMLCanvasElement;
  heightField: Float32Array;
  size: number;
  albedoTex: THREE.CanvasTexture;
  normalTex: THREE.CanvasTexture;
  roughnessTex: THREE.CanvasTexture;
}

function hash2D(ix: number, iy: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function tileableValueNoise(
  u: number,
  v: number,
  gridSize: number,
  seed: number
): number {
  const fx = u * gridSize;
  const fy = v * gridSize;
  const x0 = Math.floor(fx) % gridSize;
  const y0 = Math.floor(fy) % gridSize;
  const x1 = (x0 + 1) % gridSize;
  const y1 = (y0 + 1) % gridSize;
  const tx = fx - Math.floor(fx);
  const ty = fy - Math.floor(fy);
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const v00 = hash2D(x0, y0, seed);
  const v10 = hash2D(x1, y0, seed);
  const v01 = hash2D(x0, y1, seed);
  const v11 = hash2D(x1, y1, seed);

  const nx0 = v00 + (v10 - v00) * sx;
  const nx1 = v01 + (v11 - v01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/**
 * Genera mapas PBR tileables 1024x1024 de cartón algodón/buckram prensado real.
 */
function generatePaperTexturePack(maxAnisotropy: number): PaperTexturePack {
  const SIZE = 1024;
  const heightField = new Float32Array(SIZE * SIZE);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = SIZE;
  albedoCanvas.height = SIZE;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(SIZE, SIZE);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = SIZE;
  roughCanvas.height = SIZE;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(SIZE, SIZE);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = SIZE;
  normalCanvas.height = SIZE;
  const nCtx = normalCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(SIZE, SIZE);

  const twoPi = Math.PI * 2;
  const weaveCycles = 148; // ~6.9 px por ciclo para sobrevivir al mipmapping y dar tacto textil

  for (let y = 0; y < SIZE; y++) {
    const v = y / SIZE;
    for (let x = 0; x < SIZE; x++) {
      const u = x / SIZE;
      const idx = y * SIZE + x;

      // 1. Ondulación orgánica de pulpa de cartón (baja y media frecuencia)
      const pulpLow = tileableValueNoise(u, v, 32, 11);
      const pulpMid = tileableValueNoise(u, v, 96, 27);
      const pulpFine = hash2D(x, y, 53);

      // 2. Micro-trama buckram / algodón prensado modulada por ruido orgánico
      const weaveX = Math.sin(u * twoPi * weaveCycles + pulpMid * 0.9);
      const weaveY = Math.sin(v * twoPi * weaveCycles + pulpLow * 0.9);
      const buckram = 0.5 + 0.25 * (weaveX * weaveY + 0.35 * (weaveX + weaveY));

      const h = pulpLow * 0.34 + pulpMid * 0.28 + buckram * 0.28 + pulpFine * 0.1;
      heightField[idx] = h;

      // Albedo hueso/algodón natural (#ECEAE4 base) para conservar micro-sombras sin quemarse
      const shade = (h - 0.5) * 18;
      const p4 = idx * 4;
      aImg.data[p4] = Math.max(210, Math.min(248, 237 + shade));
      aImg.data[p4 + 1] = Math.max(208, Math.min(246, 235 + shade));
      aImg.data[p4 + 2] = Math.max(202, Math.min(242, 229 + shade));
      aImg.data[p4 + 3] = 255;

      // Rugosidad mate natural entre 0.84 y 0.98
      const rVal = Math.max(214, Math.min(252, Math.round(224 + (1 - h) * 28)));
      rImg.data[p4] = rVal;
      rImg.data[p4 + 1] = rVal;
      rImg.data[p4 + 2] = rVal;
      rImg.data[p4 + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Fibras finas de celulosa sutiles sobre el albedo
  aCtx.lineWidth = 1;
  for (let i = 0; i < 420; i++) {
    const fx = hash2D(i, 1, 91) * SIZE;
    const fy = hash2D(i, 2, 91) * SIZE;
    const ang = hash2D(i, 3, 91) * Math.PI * 2;
    const len = 5 + hash2D(i, 4, 91) * 11;
    aCtx.strokeStyle = i % 2 === 0 ? 'rgba(175, 170, 160, 0.22)' : 'rgba(255, 253, 248, 0.35)';
    aCtx.beginPath();
    aCtx.moveTo(fx, fy);
    aCtx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
    aCtx.stroke();
  }

  // Derivar mapa de normales tangente real desde heightField
  const strength = 2.6;
  for (let y = 0; y < SIZE; y++) {
    const ym = (y - 1 + SIZE) % SIZE;
    const yp = (y + 1) % SIZE;
    for (let x = 0; x < SIZE; x++) {
      const xm = (x - 1 + SIZE) % SIZE;
      const xp = (x + 1) % SIZE;

      const dX = (heightField[y * SIZE + xp] - heightField[y * SIZE + xm]) * strength;
      const dY = (heightField[yp * SIZE + x] - heightField[ym * SIZE + x]) * strength;

      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const p4 = (y * SIZE + x) * 4;
      nImg.data[p4] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      nImg.data[p4 + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      nImg.data[p4 + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      nImg.data[p4 + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.anisotropy = maxAnisotropy;

  const normalTex = new THREE.CanvasTexture(normalCanvas);
  normalTex.colorSpace = THREE.NoColorSpace;
  normalTex.wrapS = THREE.RepeatWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.anisotropy = maxAnisotropy;

  const roughnessTex = new THREE.CanvasTexture(roughCanvas);
  roughnessTex.colorSpace = THREE.NoColorSpace;
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.RepeatWrapping;
  roughnessTex.anisotropy = maxAnisotropy;

  return {
    albedoCanvas,
    heightField,
    size: SIZE,
    albedoTex,
    normalTex,
    roughnessTex,
  };
}

function createLidTopTextures(
  paper: PaperTexturePack,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const W = 3072;
  const H = 2184;

  // 1. Albedo compuesto 3K con patrón de papel repetido + branding nítido
  const cCanvas = document.createElement('canvas');
  cCanvas.width = W;
  cCanvas.height = H;
  const ctx = cCanvas.getContext('2d')!;
  const pat = ctx.createPattern(paper.albedoCanvas, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = '#ECEAE4';
    ctx.fillRect(0, 0, W, H);
  }

  // Viñeta de pliegue perimetral muy sutil
  const edgeGrad = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.72);
  edgeGrad.addColorStop(0, 'rgba(255,255,255,0.03)');
  edgeGrad.addColorStop(1, 'rgba(10,10,12,0.035)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, W, H);

  // Marco hendido fino
  ctx.strokeStyle = 'rgba(10,10,12,0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(86, 86, W - 172, H - 172);

  // Wordmark BRO-CARD ultra nítido en negro tinta (#0A0A0C)
  ctx.fillStyle = '#0A0A0C';
  ctx.font = '700 170px "Plus Jakarta Sans", sans-serif';
  drawSpacedText(ctx, 'BRO-CARD', W / 2, H / 2 - 40, 6);

  // Subtítulo MEMORIES en rosa #FF81F3
  ctx.fillStyle = '#FF81F3';
  ctx.font = '700 68px "Plus Jakarta Sans", sans-serif';
  drawSpacedText(ctx, 'MEMORIES', W / 2, H / 2 + 120, 26);

  // 2. Normal map compuesto (tapa base + estampado ligero en logo)
  const nCanvas = document.createElement('canvas');
  nCanvas.width = W;
  nCanvas.height = H;
  const nCtx = nCanvas.getContext('2d')!;
  const nPat = nCtx.createPattern(paper.normalTex.image as HTMLCanvasElement, 'repeat');
  if (nPat) {
    nCtx.fillStyle = nPat;
    nCtx.fillRect(0, 0, W, H);
  }
  nCtx.strokeStyle = 'rgb(112, 112, 255)';
  nCtx.lineWidth = 5;
  nCtx.strokeRect(86, 86, W - 172, H - 172);

  // 3. Roughness map compuesto (papel mate 0.94, letras ligeramente más satinadas 0.62)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = W;
  rCanvas.height = H;
  const rCtx = rCanvas.getContext('2d')!;
  const rPat = rCtx.createPattern(paper.roughnessTex.image as HTMLCanvasElement, 'repeat');
  if (rPat) {
    rCtx.fillStyle = rPat;
    rCtx.fillRect(0, 0, W, H);
  }
  rCtx.fillStyle = 'rgb(158,158,158)';
  rCtx.font = '700 170px "Plus Jakarta Sans", sans-serif';
  drawSpacedText(rCtx, 'BRO-CARD', W / 2, H / 2 - 40, 6);
  rCtx.fillStyle = 'rgb(158,158,158)';
  rCtx.font = '700 68px "Plus Jakarta Sans", sans-serif';
  drawSpacedText(rCtx, 'MEMORIES', W / 2, H / 2 + 120, 26);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;

  const normal = new THREE.CanvasTexture(nCanvas);
  normal.colorSpace = THREE.NoColorSpace;
  normal.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.colorSpace = THREE.NoColorSpace;
  roughness.anisotropy = maxAnisotropy;

  return { map, normal, roughness };
}

function createInsertDeckTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const W = 2048;
  const H = 1396;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = W;
  cCanvas.height = H;
  const ctx = cCanvas.getContext('2d')!;

  ctx.fillStyle = '#121215';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 11000; i++) {
    const x = (i * 8191) % W;
    const y = (i * 5987) % H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  const bCanvas = document.createElement('canvas');
  bCanvas.width = W;
  bCanvas.height = H;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) {
    const x = (i * 6173) % W;
    const y = (i * 4999) % H;
    bCtx.fillStyle = i % 2 === 0 ? 'rgb(136,136,136)' : 'rgb(120,120,120)';
    bCtx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  const bump = new THREE.CanvasTexture(bCanvas);
  bump.anisotropy = maxAnisotropy;
  return { map, bump };
}

function createCavityFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 2048;
  const H = 1380;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B0B0E';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#23232B';
  ctx.lineWidth = 3;
  ctx.strokeRect(210, 190, W - 420, H - 380);

  // Wordmark BRO-CARD (BRO y CARD en blanco, guion en #FF81F3)
  ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
  const broW = ctx.measureText('BRO').width;
  const dashW = ctx.measureText('-').width;
  const cardW = ctx.measureText('CARD').width;
  const totalW = broW + dashW + cardW + 8;
  const startX = W / 2 - totalW / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('BRO', startX, H / 2 - 4);
  ctx.fillStyle = '#FF81F3';
  ctx.fillText('-', startX + broW + 4, H / 2 - 6);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('CARD', startX + broW + dashW + 8, H / 2 - 4);

  ctx.fillStyle = '#FF81F3';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  drawSpacedText(ctx, 'LOS RECUERDOS SON INFINITOS', W / 2, H / 2 + 88, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export class BoxAssembly {
  public readonly group = new THREE.Group();
  public readonly lidGroup = new THREE.Group();
  public readonly baseGroup = new THREE.Group();

  private readonly paperPack: PaperTexturePack;
  private readonly lidTopTextures: {
    map: THREE.CanvasTexture;
    normal: THREE.CanvasTexture;
    roughness: THREE.CanvasTexture;
  };
  private readonly insertTextures: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
  private readonly cavityTexture: THREE.CanvasTexture;

  constructor(maxAnisotropy = 8) {
    this.paperPack = generatePaperTexturePack(maxAnisotropy);
    this.lidTopTextures = createLidTopTextures(this.paperPack, maxAnisotropy);
    this.insertTextures = createInsertDeckTextures(maxAnisotropy);
    this.cavityTexture = createCavityFloorTexture(maxAnisotropy);

    // Cartón algodón/buckram mate PBR para laterales y biseles
    const whitePaperSideMat = new THREE.MeshStandardMaterial({
      map: this.paperPack.albedoTex,
      normalMap: this.paperPack.normalTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: this.paperPack.roughnessTex,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });

    // Cara superior de la tapa con texto nítido 3K y textura táctil
    const lidTopMat = new THREE.MeshStandardMaterial({
      map: this.lidTopTextures.map,
      normalMap: this.lidTopTextures.normal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: this.lidTopTextures.roughness,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0.22,
    });

    const blackInteriorMat = new THREE.MeshStandardMaterial({
      color: '#121215',
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.1,
    });

    const insertDeckMat = new THREE.MeshStandardMaterial({
      map: this.insertTextures.map,
      bumpMap: this.insertTextures.bump,
      bumpScale: 0.002,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.1,
    });

    const cavityFloorMat = new THREE.MeshStandardMaterial({
      map: this.cavityTexture,
      roughness: 0.97,
      metalness: 0.0,
      envMapIntensity: 0.08,
    });

    const mattePinkAccentMat = new THREE.MeshStandardMaterial({
      color: '#FF81F3',
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.16,
    });

    // === BASE (misma huella 2.28 x 1.62, r = 0.024 que la tapa, cero picos salientes) ===
    const outerWhiteWall = new THREE.Mesh(
      createOuterBaseWallGeometry(2.28, 1.62, 0.024, 2.14, 1.48, 0.014, 0.164, 0.005),
      whitePaperSideMat
    );
    outerWhiteWall.rotation.x = -Math.PI / 2;
    outerWhiteWall.position.y = -0.088;

    const bottomFloorPlug = new THREE.Mesh(
      new THREE.BoxGeometry(2.13, 0.02, 1.47),
      whitePaperSideMat
    );
    bottomFloorPlug.position.y = -0.155;

    const blackInnerNeck = new THREE.Mesh(
      createFrameGeometry(2.236, 1.576, 0.02, 2.08, 1.42, 0.012, 0.195, 0.003),
      blackInteriorMat
    );
    blackInnerNeck.rotation.x = -Math.PI / 2;
    blackInnerNeck.position.y = -0.0475;

    const pinkStepTrim = new THREE.Mesh(
      createFrameGeometry(2.15, 1.49, 0.013, 2.11, 1.45, 0.01, 0.008, 0.001),
      mattePinkAccentMat
    );
    pinkStepTrim.rotation.x = -Math.PI / 2;
    pinkStepTrim.position.y = 0.004;

    const dieCutInsert = new THREE.Mesh(
      createDieCutInsertGeometry(2.068, 1.408, 0.01, 1.726, 1.094, 0.068, 0.115, 0.052),
      insertDeckMat
    );
    dieCutInsert.rotation.x = -Math.PI / 2;
    dieCutInsert.position.y = 0.022;

    const cavityFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.38), cavityFloorMat);
    cavityFloor.rotation.x = -Math.PI / 2;
    cavityFloor.position.y = -0.004;

    this.baseGroup.add(
      bottomFloorPlug,
      outerWhiteWall,
      blackInnerNeck,
      pinkStepTrim,
      dieCutInsert,
      cavityFloor
    );

    // === TAPA MONOLÍTICA DE UNA SOLA PIEZA (2.28 x 1.62, r = 0.024, depth = 0.150) ===
    const lidMesh = new THREE.Mesh(
      createMonolithicLidGeometry(2.28, 1.62, 0.024, 0.15, 0.006),
      [lidTopMat, whitePaperSideMat, blackInteriorMat]
    );
    lidMesh.rotation.x = -Math.PI / 2;
    lidMesh.position.y = 0.081;

    this.lidGroup.add(lidMesh);
    this.group.add(this.baseGroup, this.lidGroup);

    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  public setState(lidOpen: number, baseDrop: number, visible: boolean): void {
    const t = Math.max(0, Math.min(1, lidOpen));
    const unseal = t < 0.35 ? (t / 0.35) * (t / 0.35) * (3 - 2 * (t / 0.35)) : 1;
    const s = Math.max(0, Math.min(1, (t - 0.28) / 0.72));
    const slideAway = s * s * (3 - 2 * s);

    this.lidGroup.position.set(
      0,
      unseal * 0.44 + slideAway * 0.75,
      -slideAway * 5.2
    );
    this.lidGroup.rotation.x = -slideAway * 0.18;
    this.lidGroup.visible = visible && lidOpen < 0.96;

    this.baseGroup.position.y = -baseDrop * 3.4;
    this.group.visible = visible && baseDrop < 0.98;
  }

  public dispose(): void {
    this.paperPack.albedoTex.dispose();
    this.paperPack.normalTex.dispose();
    this.paperPack.roughnessTex.dispose();
    this.lidTopTextures.map.dispose();
    this.lidTopTextures.normal.dispose();
    this.lidTopTextures.roughness.dispose();
    this.insertTextures.map.dispose();
    this.insertTextures.bump.dispose();
    this.cavityTexture.dispose();
  }
}
