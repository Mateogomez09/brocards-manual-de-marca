import * as THREE from 'three';
import type { CardFinish } from '../types/brand';
import { FINISH_SPECS } from '../data/brandManualData';

export interface CardTextureBundle {
  frontMap: THREE.CanvasTexture;
  frontRoughness: THREE.CanvasTexture;
  frontBump: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  backRoughness: THREE.CanvasTexture;
  backBump: THREE.CanvasTexture;
  dispose: () => void;
}

const TEX_W = 2048;
const TEX_H = 1292;

export function drawBCLogoOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  targetWidth: number,
  color: string,
  dashColor: string
): void {
  const scale = targetWidth / 240;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Letra B geométrica (exacta a BCLogo.tsx)
  const bPath = new Path2D(
    'M18 16H62.5C72.4411 16 79 22.268 79 31.5C79 38.6 74.9 43.8 68.5 46.2C76.2 48.2 82 54.4 82 63.5C82 73.7173 74.7173 80 64.5 80H18V16ZM31 28V41.5H59.5C63.6421 41.5 66 39.1421 66 34.75C66 30.3579 63.6421 28 59.5 28H31ZM31 53.5V68H61.5C66.1944 68 69 65.1944 69 60.75C69 56.3056 66.1944 53.5 61.5 53.5H31Z'
  );
  ctx.fillStyle = color;
  ctx.fill(bPath, 'evenodd');

  // Guion puente NFC
  ctx.fillStyle = dashColor;
  ctx.beginPath();
  ctx.roundRect(101, 42, 38, 12, 2);
  ctx.fill();

  // Letra C geométrica
  const cPath = new Path2D(
    'M222 33.8C217.5 22.5 207.2 16 193.5 16C173.3 16 158 30.2 158 48C158 65.8 173.3 80 193.5 80C207.4 80 217.8 73.3 222 61.8H207.2C204.2 66.1 199.5 68 193.5 68C180.5 68 171.2 59.5 171.2 48C171.2 36.5 180.5 28 193.5 28C199.5 28 204.2 29.9 207.2 33.8H222Z'
  );
  ctx.fillStyle = color;
  ctx.fill(cPath);

  ctx.restore();
}

function paintBrushedMetalBase(
  ctx: CanvasRenderingContext2D,
  baseHex: string,
  isDark: boolean,
  isPink: boolean
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Gradiente metálico satinado limpio (aluminio anodizado sin rayas)
  const sheen = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  if (isPink) {
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
    sheen.addColorStop(0.32, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(0.54, 'rgba(255, 255, 255, 0.12)');
    sheen.addColorStop(1, 'rgba(120, 20, 110, 0.14)');
  } else if (isDark) {
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0.01)');
    sheen.addColorStop(0.58, 'rgba(255, 255, 255, 0.09)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  } else {
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    sheen.addColorStop(0.34, 'rgba(225, 228, 236, 0.16)');
    sheen.addColorStop(0.56, 'rgba(255, 255, 255, 0.38)');
    sheen.addColorStop(1, 'rgba(186, 192, 204, 0.28)');
  }
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
}

function createRoughnessAndBump(
  baseRoughnessByte: number,
  drawMask: (ctx: CanvasRenderingContext2D) => void
): { roughness: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const rCanvas = document.createElement('canvas');
  rCanvas.width = TEX_W;
  rCanvas.height = TEX_H;
  const rCtx = rCanvas.getContext('2d')!;

  // Textura anodizada suave uniforme sin líneas horizontales
  rCtx.fillStyle = `rgb(${baseRoughnessByte}, ${baseRoughnessByte}, ${baseRoughnessByte})`;
  rCtx.fillRect(0, 0, TEX_W, TEX_H);

  // El grabado láser tiene un acabado ligeramente más mate
  rCtx.save();
  drawMask(rCtx);
  rCtx.restore();

  const bCanvas = document.createElement('canvas');
  bCanvas.width = TEX_W;
  bCanvas.height = TEX_H;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = 'rgb(138, 138, 138)';
  bCtx.fillRect(0, 0, TEX_W, TEX_H);
  bCtx.save();
  drawMask(bCtx);
  bCtx.restore();

  const roughness = new THREE.CanvasTexture(rCanvas);
  const bump = new THREE.CanvasTexture(bCanvas);
  return { roughness, bump };
}

export function generateCardTextures(
  finish: CardFinish,
  occasionLabel: string,
  uid: string,
  maxAnisotropy: number
): CardTextureBundle {
  const spec = FINISH_SPECS[finish];
  const isDark = finish === 'negro';
  const isPink = finish === 'rosa';

  const ink = spec.inkHex;
  const accent = spec.accentHex;
  const mutedInk =
    finish === 'blanco'
      ? 'rgba(10, 10, 12, 0.56)'
      : finish === 'negro'
      ? 'rgba(255, 255, 255, 0.62)'
      : 'rgba(255, 255, 255, 0.85)';

  // 1. ANVERSO
  const fCanvas = document.createElement('canvas');
  fCanvas.width = TEX_W;
  fCanvas.height = TEX_H;
  const fCtx = fCanvas.getContext('2d')!;
  paintBrushedMetalBase(fCtx, spec.surfaceHex, isDark, isPink);

  const drawFrontGraphics = (
    ctx: CanvasRenderingContext2D,
    gInk: string,
    gAccent: string,
    gMuted: string
  ) => {
    // Marco interior ultrafino casi imperceptible
    ctx.strokeStyle = finish === 'blanco' ? 'rgba(10,10,12,0.06)' : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(56, 56, TEX_W - 112, TEX_H - 112, 44);
    ctx.stroke();

    // Wordmark BRO-CARD arriba izquierda (con guion en acento)
    ctx.textAlign = 'left';
    ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = gInk;
    ctx.fillText('BRO', 118, 158);
    const broW = ctx.measureText('BRO').width;
    ctx.fillStyle = gAccent;
    ctx.fillText('-', 118 + broW + 2, 156);
    const dashW = ctx.measureText('-').width;
    ctx.fillStyle = gInk;
    ctx.fillText('CARD', 118 + broW + dashW + 4, 158);

    // Abajo derecha: MEMORIES en rosa (#FF81F3) o blanco puro sobre tarjeta rosa + etiqueta personalizada
    ctx.fillStyle = gAccent;
    ctx.textAlign = 'right';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MEMORIES', TEX_W - 124, TEX_H - 190);

    ctx.fillStyle = gMuted;
    ctx.textAlign = 'right';
    ctx.font = '500 28px "JetBrains Mono", monospace';
    ctx.fillText(occasionLabel.toUpperCase(), TEX_W - 124, TEX_H - 126);
  };

  drawFrontGraphics(fCtx, ink, accent, mutedInk);

  const frontMap = new THREE.CanvasTexture(fCanvas);
  frontMap.colorSpace = THREE.SRGBColorSpace;
  frontMap.anisotropy = maxAnisotropy;

  const frontMaps = createRoughnessAndBump(
    isDark ? 92 : isPink ? 86 : 78,
    (ctx) => drawFrontGraphics(ctx, 'rgb(112,112,112)', 'rgb(112,112,112)', 'rgb(112,112,112)')
  );

  // 2. REVERSO
  const bCanvas = document.createElement('canvas');
  bCanvas.width = TEX_W;
  bCanvas.height = TEX_H;
  const bCtx = bCanvas.getContext('2d')!;
  paintBrushedMetalBase(bCtx, spec.surfaceHex, isDark, isPink);

  const drawBackGraphics = (
    ctx: CanvasRenderingContext2D,
    gInk: string,
    _gAccent: string,
    gMuted: string
  ) => {
    // Reverso ultra-minimalista: línea fina, indicación limpia y marca discreta
    ctx.strokeStyle = finish === 'blanco' ? 'rgba(10,10,12,0.12)' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(124, TEX_H / 2 - 42);
    ctx.lineTo(TEX_W - 124, TEX_H / 2 - 42);
    ctx.stroke();

    ctx.fillStyle = gInk;
    ctx.textAlign = 'center';
    ctx.font = '600 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Acerca cualquier móvil para abrir', TEX_W / 2, TEX_H / 2 + 28);

    ctx.fillStyle = gMuted;
    ctx.textAlign = 'left';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText('BROCARDS', 124, TEX_H - 118);

    ctx.fillStyle = gMuted;
    ctx.textAlign = 'right';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(uid, TEX_W - 124, TEX_H - 118);
  };

  drawBackGraphics(bCtx, ink, accent, mutedInk);

  const backMap = new THREE.CanvasTexture(bCanvas);
  backMap.colorSpace = THREE.SRGBColorSpace;
  backMap.anisotropy = maxAnisotropy;

  const backMaps = createRoughnessAndBump(
    isDark ? 92 : isPink ? 86 : 78,
    (ctx) => drawBackGraphics(ctx, 'rgb(112,112,112)', 'rgb(112,112,112)', 'rgb(112,112,112)')
  );

  return {
    frontMap,
    frontRoughness: frontMaps.roughness,
    frontBump: frontMaps.bump,
    backMap,
    backRoughness: backMaps.roughness,
    backBump: backMaps.bump,
    dispose: () => {
      frontMap.dispose();
      frontMaps.roughness.dispose();
      frontMaps.bump.dispose();
      backMap.dispose();
      backMaps.roughness.dispose();
      backMaps.bump.dispose();
    },
  };
}
