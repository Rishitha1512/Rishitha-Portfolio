import type { StageId } from '../data/portfolio';

export interface StageDefinition {
  id: StageId;
  label: string;
  sectionLabel: string;
  start: number;
  end: number;
  anchor: number;
  chapterNumber: string;
}

export const METAMORPHOSIS_STAGES: readonly StageDefinition[] = [
  {
    id: 'caterpillar',
    label: 'Caterpillar',
    sectionLabel: 'About',
    start: 0.0,
    end: 0.16,
    anchor: 0.0,
    chapterNumber: '01',
  },
  {
    id: 'chrysalis',
    label: 'Chrysalis',
    sectionLabel: 'Experience',
    start: 0.16,
    end: 0.40,
    anchor: 0.25,
    chapterNumber: '02',
  },
  {
    id: 'emerging',
    label: 'Emerging',
    sectionLabel: 'Projects',
    start: 0.40,
    end: 0.64,
    anchor: 0.50,
    chapterNumber: '03',
  },
  {
    id: 'butterfly',
    label: 'Butterfly',
    sectionLabel: 'Skills',
    start: 0.64,
    end: 0.87,
    anchor: 0.75,
    chapterNumber: '04',
  },
  {
    id: 'flight',
    label: 'Flight',
    sectionLabel: 'Contact',
    start: 0.87,
    end: 1.0,
    anchor: 1.0,
    chapterNumber: '05',
  },
] as const;

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface MetamorphosisPose {
  progress: number;
  stage: StageDefinition;
  /** 0 = hidden, 1 = caterpillar clearly visible crawling along twig */
  caterpillarReveal: number;
  /** 0..1 forward travel along twig toward chrysalis anchor point */
  caterpillarCrawl: number;
  /** 0 = flat crawling, 1 = curled beneath twig preparing to form chrysalis */
  caterpillarCurl: number;
  /** 0 = no silk yet, 1 = gossamer silk pad and suspension threads woven */
  silkForm: number;
  /** 0 = not yet formed, 1 = full pearlescent chrysalis materialized */
  shellForm: number;
  /** 0 = intact sealed chrysalis, 1 = shell halves parted as adult emerges */
  shellSplit: number;
  /** 0 = visible translucent shell, 1 = faded away into mist */
  shellFade: number;
  /** Vertical drift downward as spent shell drops away */
  shellDrop: number;
  /** 0 = hidden, 1 = adult butterfly visible */
  butterflyReveal: number;
  /** 0 = tucked inside chrysalis, 1 = emerged free */
  butterflyEmerge: number;
  /** 0 = damp wings folded vertically, 1 = full majestic wingspan open */
  wingUnfold: number;
  /** Wing scale bloom (0.54 damp stub -> 1.0 full adult span) */
  wingScale: number;
  /** Continuous wing flap speed (radians per second) */
  wingBeatSpeed: number;
  /** Continuous wing flap amplitude (radians) */
  wingBeatAmplitude: number;
  /** 0 = resting near twig, 1 = soaring freely across open sky */
  flightProgress: number;
  /** Continuous world anchor of the metamorphosis stage (right-side open sky) */
  butterflyOffset: Vec3Tuple;
  /** Rotation (Euler XYZ radians) of butterfly group */
  butterflyRotation: Vec3Tuple;
  /** Camera position in world space */
  cameraPosition: Vec3Tuple;
  /** Camera look-at target in world space */
  cameraTarget: Vec3Tuple;
  /** 0..1 atmospheric glow & pollen energy */
  shimmerIntensity: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function dampScalar(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  return lerp(current, target, 1 - Math.exp(-lambda * safeDt));
}

/**
 * Pure C1-continuous Catmull-Rom spline evaluator over an array of Vec3 control points.
 * Eliminates stop-and-go velocity breaks between metamorphosis chapters so camera,
 * subject, and rotation glide along a single uninterrupted arc.
 */
function catmullRomScalar(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function sampleSmoothPath(
  keyframes: ReadonlyArray<{ at: number; v: Vec3Tuple }>,
  progress: number,
): Vec3Tuple {
  const p = clamp01(progress);
  const n = keyframes.length;
  if (n === 0) return { x: 0, y: 0, z: 0 };
  if (n === 1 || p <= keyframes[0].at) return { ...keyframes[0].v };
  if (p >= keyframes[n - 1].at) return { ...keyframes[n - 1].v };

  let seg = 0;
  for (let i = 0; i < n - 1; i++) {
    if (p >= keyframes[i].at && p <= keyframes[i + 1].at) {
      seg = i;
      break;
    }
  }

  const a = keyframes[seg];
  const b = keyframes[seg + 1];
  const span = Math.max(1e-6, b.at - a.at);
  const localT = clamp01((p - a.at) / span);

  const p0 = keyframes[Math.max(0, seg - 1)].v;
  const p1 = a.v;
  const p2 = b.v;
  const p3 = keyframes[Math.min(n - 1, seg + 2)].v;

  return {
    x: catmullRomScalar(p0.x, p1.x, p2.x, p3.x, localT),
    y: catmullRomScalar(p0.y, p1.y, p2.y, p3.y, localT),
    z: catmullRomScalar(p0.z, p1.z, p2.z, p3.z, localT),
  };
}

export function getStageAtProgress(progress: number): StageDefinition {
  const p = clamp01(progress);
  for (let i = METAMORPHOSIS_STAGES.length - 1; i >= 0; i--) {
    if (p >= METAMORPHOSIS_STAGES[i].start) {
      return METAMORPHOSIS_STAGES[i];
    }
  }
  return METAMORPHOSIS_STAGES[0];
}

export function getStageById(id: StageId): StageDefinition {
  return METAMORPHOSIS_STAGES.find((s) => s.id === id) ?? METAMORPHOSIS_STAGES[0];
}

// Single unbroken graceful arc across the right-hand open sky so the text never
// covers the metamorphosis and the creature never zig-zags back and forth behind cards.
const SUBJECT_PATH: ReadonlyArray<{ at: number; v: Vec3Tuple }> = [
  { at: 0.0, v: { x: 1.55, y: -1.16, z: 0.0 } },  // Caterpillar resting comfortably in right-center sky
  { at: 0.25, v: { x: 1.54, y: -0.02, z: 0.1 } }, // Chrysalis suspended in full view head-to-toe
  { at: 0.50, v: { x: 1.60, y: 0.04, z: 0.16 } }, // Shell splits & adult climbs free cleanly below twig
  { at: 0.75, v: { x: 1.82, y: 0.22, z: 0.06 } }, // Full iridescent Morpho wingspan clear of text
  { at: 1.0, v: { x: 1.94, y: 0.58, z: -0.25 } }, // Graceful upward flight into sunlit mist
];

const ROTATION_PATH: ReadonlyArray<{ at: number; v: Vec3Tuple }> = [
  { at: 0.0, v: { x: 1.44, y: -0.34, z: 0.06 } },
  { at: 0.25, v: { x: 1.38, y: -0.22, z: 0.02 } },
  { at: 0.50, v: { x: 0.94, y: -0.32, z: 0.1 } },
  { at: 0.75, v: { x: 0.84, y: -0.44, z: 0.16 } },
  { at: 1.0, v: { x: 0.76, y: -0.52, z: 0.26 } },
];

const CAMERA_PATH: ReadonlyArray<{ at: number; v: Vec3Tuple }> = [
  { at: 0.0, v: { x: 0.05, y: 0.22, z: 7.35 } },
  { at: 0.25, v: { x: 0.08, y: 0.16, z: 7.25 } },
  { at: 0.50, v: { x: 0.14, y: 0.22, z: 7.65 } },
  { at: 0.75, v: { x: 0.24, y: 0.26, z: 8.55 } },
  { at: 1.0, v: { x: 0.30, y: 0.46, z: 8.95 } },
];

const TARGET_PATH: ReadonlyArray<{ at: number; v: Vec3Tuple }> = [
  { at: 0.0, v: { x: 0.06, y: 0.16, z: 0.0 } },
  { at: 0.25, v: { x: 0.08, y: 0.06, z: 0.0 } },
  { at: 0.50, v: { x: 0.16, y: 0.04, z: 0.0 } },
  { at: 0.75, v: { x: 0.24, y: 0.14, z: 0.0 } },
  { at: 1.0, v: { x: 0.34, y: 0.38, z: -0.15 } },
];

/**
 * Pure deterministic choreography mapping scroll progress [0..1] continuously across
 * Caterpillar -> Silk & J-Curl -> Chrysalis -> Adult Emerging -> Full-Grown Butterfly -> Flight.
 */
export function computeMetamorphosisState(rawProgress: number): MetamorphosisPose {
  const p = clamp01(rawProgress);
  const stage = getStageAtProgress(p);

  // 1. Caterpillar crawls along twig, gracefully bends into a J-curl, then dissolves inside the shell
  const caterpillarCrawl = easeInOutCubic(smoothstep(0.0, 0.17, p));
  const caterpillarCurl = easeInOutCubic(smoothstep(0.09, 0.20, p));
  const caterpillarReveal = 1 - smoothstep(0.15, 0.23, p);

  // 2. Gossamer silk weaves gently BEFORE the pearlescent chrysalis materializes around the larva
  const silkForm = easeInOutCubic(smoothstep(0.10, 0.20, p));
  const shellForm = easeInOutCubic(smoothstep(0.13, 0.23, p));

  // 3. Chrysalis peels open cleanly, then spent shell drifts gently down and fades into pale mist
  const shellSplit = easeInOutCubic(smoothstep(0.36, 0.54, p));
  const shellDrop = easeInOutCubic(smoothstep(0.49, 0.70, p)) * 2.2;
  const shellFade = smoothstep(0.54, 0.69, p);

  // 4. Emerging adult butterfly reveals inside, climbs free, pumps damp wings wider & wider
  const butterflyReveal = smoothstep(0.33, 0.45, p);
  const butterflyEmerge = easeInOutCubic(smoothstep(0.39, 0.60, p));

  const wingUnfold = easeInOutCubic(smoothstep(0.45, 0.71, p));
  const wingScale = lerp(0.54, 1.0, easeInOutCubic(smoothstep(0.42, 0.69, p)));

  const wingBeatSpeed = lerp(0.85, 2.75, smoothstep(0.50, 0.82, p));
  const wingBeatAmplitude =
    lerp(0.06, 0.52, smoothstep(0.48, 0.74, p)) * (1 - 0.14 * smoothstep(0.88, 1.0, p));

  const flightProgress = easeInOutCubic(smoothstep(0.65, 1.0, p));

  const butterflyOffset = sampleSmoothPath(SUBJECT_PATH, p);
  const butterflyRotation = sampleSmoothPath(ROTATION_PATH, p);
  const cameraPosition = sampleSmoothPath(CAMERA_PATH, p);
  const cameraTarget = sampleSmoothPath(TARGET_PATH, p);

  const shimmerIntensity = lerp(0.46, 1.0, smoothstep(0.16, 0.86, p));

  return {
    progress: p,
    stage,
    caterpillarReveal,
    caterpillarCrawl,
    caterpillarCurl,
    silkForm,
    shellForm,
    shellSplit,
    shellFade,
    shellDrop,
    butterflyReveal,
    butterflyEmerge,
    wingUnfold,
    wingScale,
    wingBeatSpeed,
    wingBeatAmplitude,
    flightProgress,
    butterflyOffset,
    butterflyRotation,
    cameraPosition,
    cameraTarget,
    shimmerIntensity,
  };
}

export interface ContactFormInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateContactForm(input: ContactFormInput): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief note (at least 10 characters).';
  }
  return errors;
}
