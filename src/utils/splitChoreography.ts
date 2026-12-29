export interface DashRectPct {
  leftPct: number;
  rightPct: number;
  topPct: number;
  bottomPct: number;
}

export interface SplitState {
  leftPct: number;
  rightPct: number;
  topPct: number;
  bottomPct: number;
  borderAlpha: number;
  side: 'none' | 'left' | 'right' | 'bottom';
  bottomBand: number;
  panelOpacity: number;
  heroBackdropOpacity: number;
}

const DEFAULT_DASH: DashRectPct = {
  leftPct: 39.5,
  rightPct: 45.0,
  topPct: 31.8,
  bottomPct: 34.0,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function evaluateSplitState(
  progress: number,
  dashRect: DashRectPct = DEFAULT_DASH
): SplitState {
  const p = clamp01(progress);

  const heroBackdropOpacity = 1 - smoothstep(0.02, 0.08, p);

  let leftPct = 0;
  let rightPct = 0;
  let topPct = 0;
  let bottomPct = 100;
  let borderAlpha = 1;
  let bottomBand = 0;
  let panelOpacity = 1;
  let side: SplitState['side'] = 'none';

  if (p < 0.02) {
    leftPct = dashRect.leftPct;
    rightPct = dashRect.rightPct;
    topPct = dashRect.topPct;
    bottomPct = dashRect.bottomPct;
    borderAlpha = 0;
    panelOpacity = 0;
    side = 'left';
  } else if (p < 0.14) {
    const tX = smoothstep(0.02, 0.135, p);
    const tR = smoothstep(0.03, 0.14, p);
    const tY = smoothstep(0.035, 0.14, p);

    leftPct = dashRect.leftPct * (1 - tX);
    rightPct = dashRect.rightPct + (37 - dashRect.rightPct) * tR;
    topPct = dashRect.topPct * (1 - tY);
    bottomPct = dashRect.bottomPct + (100 - dashRect.bottomPct) * tY;
    borderAlpha = smoothstep(0.1, 0.14, p);
    panelOpacity = smoothstep(0.118, 0.14, p);
    side = 'left';
  } else if (p < 0.24) {
    leftPct = 0;
    rightPct = 37;
    panelOpacity = 1;
    side = 'left';
  } else if (p < 0.30) {
    rightPct = 37 + 63 * smoothstep(0.24, 0.285, p);
    leftPct = 63 * smoothstep(0.255, 0.30, p);
    panelOpacity = p < 0.27 ? 1 - smoothstep(0.24, 0.255, p) : smoothstep(0.286, 0.30, p);
    side = p < 0.27 ? 'left' : 'right';
  } else if (p < 0.38) {
    leftPct = 63;
    rightPct = 100;
    panelOpacity = 1;
    side = 'right';
  } else if (p < 0.44) {
    leftPct = 63 * (1 - smoothstep(0.38, 0.425, p));
    rightPct = 100 - 63 * smoothstep(0.395, 0.44, p);
    panelOpacity = p < 0.41 ? 1 - smoothstep(0.38, 0.395, p) : smoothstep(0.426, 0.44, p);
    side = p < 0.41 ? 'right' : 'left';
  } else if (p < 0.51) {
    leftPct = 0;
    rightPct = 37;
    panelOpacity = 1;
    side = 'left';
  } else if (p < 0.55) {
    leftPct = 0;
    rightPct = 37 * (1 - smoothstep(0.51, 0.545, p));
    bottomBand = smoothstep(0.515, 0.55, p);
    panelOpacity = p < 0.53 ? 1 - smoothstep(0.51, 0.525, p) : smoothstep(0.535, 0.55, p);
    side = p < 0.53 ? 'left' : 'bottom';
  } else if (p < 0.64) {
    leftPct = 0;
    rightPct = 0;
    bottomBand = 1;
    panelOpacity = 1;
    side = 'bottom';
  } else if (p < 0.68) {
    bottomBand = 1 - smoothstep(0.64, 0.675, p);
    rightPct = 100;
    leftPct = 100 - 40 * smoothstep(0.645, 0.68, p);
    panelOpacity = p < 0.66 ? 1 - smoothstep(0.64, 0.655, p) : smoothstep(0.665, 0.68, p);
    side = p < 0.66 ? 'bottom' : 'right';
  } else if (p < 0.76) {
    leftPct = 60;
    rightPct = 100;
    panelOpacity = 1;
    side = 'right';
  } else if (p < 0.81) {
    leftPct = 60 * (1 - smoothstep(0.76, 0.795, p));
    rightPct = 100 - 60 * smoothstep(0.775, 0.81, p);
    panelOpacity = p < 0.785 ? 1 - smoothstep(0.76, 0.775, p) : smoothstep(0.795, 0.81, p);
    side = p < 0.785 ? 'right' : 'left';
  } else if (p < 0.89) {
    leftPct = 0;
    rightPct = 40;
    panelOpacity = 1;
    side = 'left';
  } else if (p < 0.94) {
    rightPct = 40 + 60 * smoothstep(0.89, 0.925, p);
    leftPct = 60 * smoothstep(0.905, 0.94, p);
    panelOpacity = p < 0.915 ? 1 - smoothstep(0.89, 0.905, p) : smoothstep(0.925, 0.94, p);
    side = p < 0.915 ? 'left' : 'right';
  } else {
    leftPct = 60;
    rightPct = 100;
    panelOpacity = 1;
    side = 'right';
  }

  return {
    leftPct,
    rightPct,
    topPct,
    bottomPct,
    borderAlpha,
    side,
    bottomBand,
    panelOpacity,
    heroBackdropOpacity,
  };
}
