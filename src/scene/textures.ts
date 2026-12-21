import * as THREE from 'three';

export interface ChrysalisTextureSet {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface WingTextureSet {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Generates an iridescent, pearlescent sky-blue, soft periwinkle-lavender, and warm
 * champagne-ivory chrysalis texture inspired by translucent glass-like butterfly pupae.
 * Calibrated for ACESFilmic tone mapping so sculptural contours stay rich against mist.
 */
export function createChrysalisTextureSet(maxAnisotropy: number): ChrysalisTextureSet {
  const w = 512;
  const h = 512;

  const [cCanvas, cCtx] = makeCanvas(w, h);
  const bg = cCtx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, '#96876d'); // dark champagne cremaster neck
  bg.addColorStop(0.10, '#c8d6e8');
  bg.addColorStop(0.24, '#92b6e3'); // crisp glacier sky blue
  bg.addColorStop(0.42, '#a39ee0'); // delicate opalescent lavender
  bg.addColorStop(0.62, '#7baee3'); // luminous translucent ice blue
  bg.addColorStop(0.80, '#b5c8eb'); // pearl blue wing case lower glow
  bg.addColorStop(0.92, '#cbbda1'); // soft warm champagne tip
  bg.addColorStop(1.0, '#8fb8e6');
  cCtx.fillStyle = bg;
  cCtx.fillRect(0, 0, w, h);

  // Sculpted horizontal abdominal segment rings across upper half
  for (let i = 0; i < 8; i++) {
    const y = 34 + i * 26;
    const grad = cCtx.createLinearGradient(0, y - 10, 0, y + 12);
    grad.addColorStop(0, 'rgba(62, 92, 146, 0)');
    grad.addColorStop(0.35, 'rgba(62, 92, 146, 0.36)');
    grad.addColorStop(0.65, 'rgba(244, 249, 255, 0.72)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, y - 10, w, 22);
  }

  // Soft swirling glass-like internal wing-case folds with lavender & champagne shimmer
  const drawSwirl = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    inner: string,
    mid: string,
    alpha: number,
  ) => {
    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.rotate(rot);
    cCtx.globalAlpha = alpha;
    const g = cCtx.createRadialGradient(0, 0, 8, 0, 0, Math.max(rx, ry));
    g.addColorStop(0, inner);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  };

  drawSwirl(140, 335, 110, 145, 0.16, '#4f86cc', 'rgba(136, 174, 232, 0.45)', 0.72);
  drawSwirl(365, 325, 115, 138, -0.22, '#917fd9', 'rgba(166, 152, 230, 0.45)', 0.65);
  drawSwirl(256, 378, 86, 118, 0.08, '#c7af82', 'rgba(220, 202, 166, 0.35)', 0.68);
  drawSwirl(195, 290, 75, 95, -0.15, '#eaf4ff', 'rgba(195, 222, 252, 0.3)', 0.62);

  // Inner curved butterfly wing contour visible through the translucent shell
  cCtx.strokeStyle = 'rgba(42, 74, 132, 0.42)';
  cCtx.lineWidth = 4.5;
  for (let i = 0; i < 7; i++) {
    cCtx.beginPath();
    const startX = 48 + i * 68;
    cCtx.moveTo(startX, 208);
    cCtx.bezierCurveTo(startX - 30, 302, startX + 38, 398, 256 + (i - 3) * 40, 486);
    cCtx.stroke();

    cCtx.strokeStyle = 'rgba(245, 250, 255, 0.55)';
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.moveTo(startX + 4, 208);
    cCtx.bezierCurveTo(startX - 24, 302, startX + 42, 398, 260 + (i - 3) * 40, 486);
    cCtx.stroke();
    cCtx.strokeStyle = 'rgba(42, 74, 132, 0.42)';
    cCtx.lineWidth = 4.5;
  }

  // Deep iridescent side contour shading so cylindrical pupa reads richly in 3D
  const sideGrad = cCtx.createLinearGradient(0, 0, w, 0);
  sideGrad.addColorStop(0.0, 'rgba(68, 108, 174, 0.42)');
  sideGrad.addColorStop(0.24, 'rgba(255, 255, 255, 0)');
  sideGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  sideGrad.addColorStop(0.76, 'rgba(255, 255, 255, 0)');
  sideGrad.addColorStop(1.0, 'rgba(68, 108, 174, 0.42)');
  cCtx.fillStyle = sideGrad;
  cCtx.fillRect(0, 0, w, h);

  // Delicate ivory-gold speckles along the ridge crease
  cCtx.fillStyle = 'rgba(218, 188, 128, 0.9)';
  for (let i = 0; i < 24; i++) {
    const x = 48 + ((i * 89) % (w - 96));
    const y = 178 + Math.sin(i * 1.7) * 16;
    const r = 1.9 + (i % 3) * 0.9;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Bump map for sculpted ridges & organic wing-case relief
  const [bCanvas, bCtx] = makeCanvas(w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 8; i++) {
    const y = 34 + i * 26;
    const g = bCtx.createLinearGradient(0, y - 11, 0, y + 11);
    g.addColorStop(0, '#5a5a5a');
    g.addColorStop(0.5, '#e2e2e2');
    g.addColorStop(1, '#4c4c4c');
    bCtx.fillStyle = g;
    bCtx.fillRect(0, y - 11, w, 22);
  }

  bCtx.strokeStyle = '#d0d0d0';
  bCtx.lineWidth = 7;
  for (let i = 0; i < 7; i++) {
    bCtx.beginPath();
    const startX = 48 + i * 68;
    bCtx.moveTo(startX, 208);
    bCtx.bezierCurveTo(startX - 30, 302, startX + 38, 398, 256 + (i - 3) * 40, 486);
    bCtx.stroke();
  }

  // Roughness map: glassy smooth on wing cases, slightly satin along creases
  const [rCanvas, rCtx] = makeCanvas(w, h);
  rCtx.fillStyle = '#202020';
  rCtx.fillRect(0, 0, w, h);
  rCtx.strokeStyle = '#606060';
  rCtx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const y = 34 + i * 26;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(w, y);
    rCtx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    colorMap,
    bumpMap,
    roughnessMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a luminous blue Morpho-inspired butterfly wing texture calibrated
 * with rich cerulean/sapphire midtones, iridescent sky azure sheen, periwinkle glow,
 * fine dark-indigo venation, and crisp ivory pearl margin spots.
 */
export function createWingTextureSet(
  isForewing: boolean,
  maxAnisotropy: number,
): WingTextureSet {
  const w = 512;
  const h = 512;

  const [cCanvas, cCtx] = makeCanvas(w, h);
  const [bCanvas, bCtx] = makeCanvas(w, h);

  // Rich Morpho radial gradient radiating from thorax hinge (left-center UV 0, 0.5)
  const rad = cCtx.createRadialGradient(24, isForewing ? 275 : 210, 12, 230, 256, 420);
  rad.addColorStop(0.0, '#0f2d64'); // deep velvety sapphire base
  rad.addColorStop(0.18, '#1b59b3'); // rich cobalt morpho blue
  rad.addColorStop(0.42, '#3d90e8'); // vibrant luminous azure
  rad.addColorStop(0.64, '#79baf7'); // airy sky-blue iridescence
  rad.addColorStop(0.80, '#4f6eb8'); // periwinkle-indigo transition
  rad.addColorStop(0.92, '#17294f'); // crisp dark slate-navy margin
  rad.addColorStop(1.0, '#101d38');
  cCtx.fillStyle = rad;
  cCtx.fillRect(0, 0, w, h);

  // Subtle pearlescent cyan-violet opalescent shimmer patch in center wing disc
  const opal = cCtx.createRadialGradient(200, isForewing ? 235 : 255, 14, 200, 245, 205);
  opal.addColorStop(0, 'rgba(186, 224, 255, 0.65)');
  opal.addColorStop(0.42, 'rgba(154, 152, 238, 0.34)');
  opal.addColorStop(1, 'rgba(55, 118, 212, 0)');
  cCtx.fillStyle = opal;
  cCtx.fillRect(0, 0, w, h);

  // Deep crisp scalloped outer border contrast so wings read vibrantly on light sky
  const edgeGrad = cCtx.createLinearGradient(0, 0, w, 0);
  edgeGrad.addColorStop(0.0, 'rgba(12, 28, 62, 0.42)');
  edgeGrad.addColorStop(0.16, 'rgba(12, 28, 62, 0)');
  edgeGrad.addColorStop(0.70, 'rgba(16, 34, 72, 0)');
  edgeGrad.addColorStop(0.88, 'rgba(16, 30, 62, 0.72)');
  edgeGrad.addColorStop(1.0, 'rgba(10, 18, 40, 0.96)');
  cCtx.fillStyle = edgeGrad;
  cCtx.fillRect(0, 0, w, h);

  // Fine branching biological veins
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, w, h);

  const veinCount = isForewing ? 9 : 8;
  const rootX = 14;
  const rootY = isForewing ? 298 : 185;

  for (let i = 0; i < veinCount; i++) {
    const t = i / (veinCount - 1);
    const endX = 496 - Math.abs(t - 0.5) * 38;
    const endY = isForewing ? 42 + t * 428 : 48 + t * 412;
    const cp1X = 146 + t * 68;
    const cp1Y = rootY + (endY - rootY) * 0.24 - 18 * Math.sin(t * Math.PI);
    const cp2X = 325;
    const cp2Y = rootY + (endY - rootY) * 0.78;

    // Dark sapphire primary vein
    cCtx.strokeStyle = i === 0 ? 'rgba(14, 28, 62, 0.92)' : 'rgba(16, 42, 92, 0.62)';
    cCtx.lineWidth = i === 0 ? 8 : 3.8 - t * 0.8;
    cCtx.beginPath();
    cCtx.moveTo(rootX, rootY);
    cCtx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
    cCtx.stroke();

    // Iridescent pale ice-blue highlight running alongside vein
    cCtx.strokeStyle = 'rgba(218, 240, 255, 0.42)';
    cCtx.lineWidth = 1.6;
    cCtx.beginPath();
    cCtx.moveTo(rootX, rootY + 2.5);
    cCtx.bezierCurveTo(cp1X, cp1Y + 2.5, cp2X, cp2Y + 2.5, endX, endY + 2.5);
    cCtx.stroke();

    // Raised ridge on bump map
    bCtx.strokeStyle = '#dcdcdc';
    bCtx.lineWidth = i === 0 ? 8 : 4.2;
    bCtx.beginPath();
    bCtx.moveTo(rootX, rootY);
    bCtx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
    bCtx.stroke();
  }

  // Luminous ivory-pearl crescents along the dark outer margin
  const spotCount = isForewing ? 7 : 6;
  for (let i = 0; i < spotCount; i++) {
    const t = (i + 0.5) / spotCount;
    const sx = isForewing ? 426 - t * 44 : 416 - Math.abs(t - 0.5) * 66;
    const sy = isForewing ? 72 + t * 356 : 92 + t * 324;
    cCtx.fillStyle = 'rgba(246, 251, 255, 0.94)';
    cCtx.beginPath();
    cCtx.ellipse(sx, sy, isForewing ? 9 : 7.5, 5.4, -0.25, 0, Math.PI * 2);
    cCtx.fill();

    cCtx.fillStyle = 'rgba(196, 226, 255, 0.72)';
    cCtx.beginPath();
    cCtx.ellipse(sx + 26, sy + 6, 4.8, 3.2, -0.2, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Fine shimmering micro-scale grain across the wing surface
  for (let i = 0; i < 720; i++) {
    const gx = (i * 197) % w;
    const gy = (i * 313) % h;
    const alpha = 0.05 + (i % 5) * 0.018;
    cCtx.fillStyle = i % 2 === 0 ? `rgba(225,244,255,${alpha})` : `rgba(18,52,118,${alpha})`;
    cCtx.fillRect(gx, gy, 3, 2);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return {
    colorMap,
    bumpMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates soft organic pale taupe-brown twig bark texture matching the natural
 * branch at the top of the reference photograph.
 */
export function createTwigTexture(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const [cCanvas, cCtx] = makeCanvas(256, 64);
  const [bCanvas, bCtx] = makeCanvas(256, 64);

  cCtx.fillStyle = '#7e766b';
  cCtx.fillRect(0, 0, 256, 64);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 64);

  for (let i = 0; i < 95; i++) {
    const x = (i * 37) % 256;
    const y = (i * 19) % 64;
    const len = 18 + (i % 34);
    cCtx.fillStyle = i % 3 === 0 ? 'rgba(84, 76, 66, 0.6)' : 'rgba(176, 168, 156, 0.42)';
    cCtx.fillRect(x, y, len, 2);
    bCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
    bCtx.fillRect(x, y, len, 2);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return {
    colorMap,
    bumpMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Creates a soft glowing pearl-white & ice-blue bokeh mote sprite.
 */
export function createSoftMoteTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(148, 200, 250, 0.72)');
  g.addColorStop(0.65, 'rgba(142, 188, 245, 0.14)');
  g.addColorStop(1, 'rgba(142, 188, 245, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
