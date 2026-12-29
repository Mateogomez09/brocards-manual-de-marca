export interface SpatialPose {
  camPos: [number, number, number];
  camLookAt: [number, number, number];
  stagePos: [number, number, number];
  boxPos: [number, number, number];
  boxRot: [number, number, number];
  boxVisible: number;
  lidLift: number;
  baseDrop: number;
  cardPos: [number, number, number];
  cardRot: [number, number, number];
  cardScale: number;
  explodeAmount: number;
  memoriesVisibility: number;
  trioVisibility: number;
}

interface Keyframe {
  p: number;
  pose: SpatialPose;
}

const KEYFRAMES: Keyframe[] = [
  // 01 · Portada (Caja deja despejado el guion rosa arriba y pisa levemente la base de BRO-CARDS)
  {
    p: 0.0,
    pose: {
      camPos: [0, 1.38, 5.6],
      camLookAt: [0, 0.04, 0],
      stagePos: [0.02, -0.3, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.46, -0.32, 0.03],
      boxVisible: 1,
      lidLift: 0,
      baseDrop: 0,
      cardPos: [0, 0.034, 0],
      cardRot: [-Math.PI / 2, 0, 0],
      cardScale: 1.0,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // Hold Portada
  {
    p: 0.06,
    pose: {
      camPos: [0, 1.42, 5.5],
      camLookAt: [0, 0.04, 0],
      stagePos: [0.02, -0.3, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.48, -0.24, 0.02],
      boxVisible: 1,
      lidLift: 0,
      baseDrop: 0,
      cardPos: [0, 0.034, 0],
      cardRot: [-Math.PI / 2, 0, 0],
      cardScale: 1.0,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 02 · El Estuche (Vista cenital superior contenida, tapa retirada atrás, tarjeta ENCAJADA)
  {
    p: 0.14,
    pose: {
      camPos: [0, 5.15, 1.75],
      camLookAt: [0, 0, 0],
      stagePos: [0.68, -0.04, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.06, 0.0, 0.0],
      boxVisible: 1,
      lidLift: 1.0,
      baseDrop: 0,
      cardPos: [0, 0.034, 0],
      cardRot: [-Math.PI / 2, 0, 0],
      cardScale: 1.0,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // Hold Vista Cenital Interior
  {
    p: 0.22,
    pose: {
      camPos: [0, 4.95, 1.6],
      camLookAt: [0, 0, 0],
      stagePos: [0.68, -0.04, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.08, -0.04, 0.0],
      boxVisible: 1,
      lidLift: 1.0,
      baseDrop: 0,
      cardPos: [0, 0.034, 0],
      cardRot: [-Math.PI / 2, 0, 0],
      cardScale: 1.0,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // Extracción de la tarjeta dejando ver el hueco vacío
  {
    p: 0.27,
    pose: {
      camPos: [0, 1.9, 4.4],
      camLookAt: [0, 0.05, 0],
      stagePos: [0.0, -0.05, 0],
      boxPos: [0, -0.35, -0.15],
      boxRot: [0.22, -0.12, 0],
      boxVisible: 1,
      lidLift: 1.0,
      baseDrop: 0.0,
      cardPos: [0, 0.52, 0.16],
      cardRot: [-0.55, 0.12, 0],
      cardScale: 0.94,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 03 · Tarjeta Metálica (Split a la Derecha -> Objeto a la Izquierda)
  {
    p: 0.33,
    pose: {
      camPos: [0, 0.14, 4.85],
      camLookAt: [0, 0.02, 0],
      stagePos: [-0.78, 0.04, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.2, 0, 0],
      boxVisible: 0,
      lidLift: 1.0,
      baseDrop: 1.0,
      cardPos: [0, 0.04, 0.1],
      cardRot: [-0.12, 0.26, -0.02],
      cardScale: 0.86,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 04 · Anatomía NFC (Split a la Izquierda -> Capas explosionadas a la Derecha)
  {
    p: 0.47,
    pose: {
      camPos: [0, 0.26, 5.05],
      camLookAt: [0, 0.04, 0],
      stagePos: [0.92, 0.06, 0],
      boxPos: [0, 0, 0],
      boxRot: [0.2, 0, 0],
      boxVisible: 0,
      lidLift: 1.0,
      baseDrop: 1.0,
      cardPos: [0, 0.04, 0],
      cardRot: [-0.26, -1.02, -0.05],
      cardScale: 0.86,
      explodeAmount: 1.0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 05 · Recuerdos (Banda inferior -> Constelación centrada)
  {
    p: 0.6,
    pose: {
      camPos: [0, 0.12, 4.65],
      camLookAt: [0, 0.12, 0],
      stagePos: [0, 0.28, 0],
      boxPos: [0, 0, 0],
      boxRot: [0, 0, 0],
      boxVisible: 0,
      lidLift: 1.0,
      baseDrop: 1.0,
      cardPos: [0, 0, 0],
      cardRot: [-0.08, 0.08, 0],
      cardScale: 0.86,
      explodeAmount: 0,
      memoriesVisibility: 1.0,
      trioVisibility: 0,
    },
  },
  // 06 · Logotipo B-C (Split a la Derecha -> Tarjeta a la Izquierda)
  {
    p: 0.72,
    pose: {
      camPos: [0, 0.06, 4.65],
      camLookAt: [0, 0.02, 0],
      stagePos: [-0.82, 0.04, 0],
      boxPos: [0, 0, 0],
      boxRot: [0, 0, 0],
      boxVisible: 0,
      lidLift: 1.0,
      baseDrop: 1.0,
      cardPos: [0, 0.02, 0.08],
      cardRot: [-0.04, 0.16, 0],
      cardScale: 0.86,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 07 · Sistema Visual (Split a la Izquierda -> Tarjeta a la Derecha)
  {
    p: 0.85,
    pose: {
      camPos: [0, 0.18, 4.65],
      camLookAt: [0, 0, 0],
      stagePos: [0.82, 0.04, 0],
      boxPos: [0, 0, 0],
      boxRot: [0, 0, 0],
      boxVisible: 0,
      lidLift: 1.0,
      baseDrop: 1.0,
      cardPos: [0, 0.02, 0.08],
      cardRot: [-0.22, -0.34, 0.05],
      cardScale: 0.86,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0,
    },
  },
  // 08 · Ecosistema (Split a la Derecha -> Abanico centrado sobre la caja abierta)
  {
    p: 0.94,
    pose: {
      camPos: [0, 0.88, 6.15],
      camLookAt: [0, 0.02, 0],
      stagePos: [-1.18, 0.14, 0],
      boxPos: [0, -0.34, -0.2],
      boxRot: [0.22, 0.0, 0],
      boxVisible: 1,
      lidLift: 1.0,
      baseDrop: 0.0,
      cardPos: [0, 0.42, 0.14],
      cardRot: [-0.08, 0.0, 0.0],
      cardScale: 0.68,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 1.0,
    },
  },
  // Cierre circular: caja recta pero con vista más elevada para leer B-C y MEMORIES con nitidez
  {
    p: 1.0,
    pose: {
      camPos: [0, 1.38, 5.75],
      camLookAt: [0, 0.02, 0],
      stagePos: [-1.18, 0.14, 0],
      boxPos: [0, -0.34, -0.2],
      boxRot: [0.44, 0.0, 0],
      boxVisible: 1,
      lidLift: 0.0,
      baseDrop: 0.0,
      cardPos: [0, 0.034, 0],
      cardRot: [-Math.PI / 2, 0, 0],
      cardScale: 1.0,
      explodeAmount: 0,
      memoriesVisibility: 0,
      trioVisibility: 0.0,
    },
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpTuple(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function evaluateChoreography(progress: number): SpatialPose {
  const p = Math.max(0, Math.min(1, progress));

  let idx = 0;
  while (idx < KEYFRAMES.length - 2 && p > KEYFRAMES[idx + 1].p) {
    idx++;
  }

  const k0 = KEYFRAMES[idx];
  const k1 = KEYFRAMES[idx + 1];
  const span = Math.max(0.0001, k1.p - k0.p);
  const t = smoothstep((p - k0.p) / span);

  return {
    camPos: lerpTuple(k0.pose.camPos, k1.pose.camPos, t),
    camLookAt: lerpTuple(k0.pose.camLookAt, k1.pose.camLookAt, t),
    stagePos: lerpTuple(k0.pose.stagePos, k1.pose.stagePos, t),
    boxPos: lerpTuple(k0.pose.boxPos, k1.pose.boxPos, t),
    boxRot: lerpTuple(k0.pose.boxRot, k1.pose.boxRot, t),
    boxVisible: lerp(k0.pose.boxVisible, k1.pose.boxVisible, t),
    lidLift: lerp(k0.pose.lidLift, k1.pose.lidLift, t),
    baseDrop: lerp(k0.pose.baseDrop, k1.pose.baseDrop, t),
    cardPos: lerpTuple(k0.pose.cardPos, k1.pose.cardPos, t),
    cardRot: lerpTuple(k0.pose.cardRot, k1.pose.cardRot, t),
    cardScale: lerp(k0.pose.cardScale, k1.pose.cardScale, t),
    explodeAmount: lerp(k0.pose.explodeAmount, k1.pose.explodeAmount, t),
    memoriesVisibility: lerp(k0.pose.memoriesVisibility, k1.pose.memoriesVisibility, t),
    trioVisibility: lerp(k0.pose.trioVisibility, k1.pose.trioVisibility, t),
  };
}
