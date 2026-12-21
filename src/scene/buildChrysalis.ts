import * as THREE from 'three';
import { createChrysalisTextureSet, createTwigTexture } from './textures';

export interface ChrysalisRig {
  group: THREE.Group;
  shellPivot: THREE.Group;
  leftHalf: THREE.Group;
  rightHalf: THREE.Group;
  silkGroup: THREE.Group;
  twigGroup: THREE.Group;
  materialsToFade: THREE.Material[];
  baseOpacities: number[];
  updateSplit: (
    splitAmount: number,
    fadeAmount: number,
    dropAmount: number,
    formAmount?: number,
    silkAmount?: number,
  ) => void;
  dispose: () => void;
}

/**
 * Sleek, asymmetric teardrop butterfly chrysalis profile along u in [0..1]
 * (0 = rounded bottom tip, 1 = tapered top cremaster neck).
 * Sculpted to match the delicate organic contours of the reference photograph.
 */
function evalChrysalisSurface(u: number, theta: number, out: THREE.Vector3): void {
  const height = 2.48;
  const y = (u - 0.5) * height;

  // Sleek elongated pupa silhouette (smooth teardrop, gentle upper abdominal taper)
  let baseR = 0;
  if (u < 0.08) {
    baseR = 0.42 * Math.sin((u / 0.08) * (Math.PI * 0.5)) * 0.85;
  } else if (u < 0.58) {
    const t = (u - 0.08) / 0.50;
    baseR = 0.36 + 0.21 * Math.sin(t * Math.PI * 0.92);
  } else {
    const t = Math.max(0, Math.min(1, (u - 0.58) / 0.42));
    const rem = Math.max(0, 1 - t);
    baseR = 0.56 * Math.pow(rem, 1.18) + 0.045 * rem;
  }

  // Subtle horizontal abdominal segmentation rings on upper half
  const segZone =
    THREE.MathUtils.smoothstep(u, 0.56, 0.65) * (1 - THREE.MathUtils.smoothstep(u, 0.92, 0.99));
  const segRidge = Math.sin(u * Math.PI * 18.0) * 0.022 * segZone;

  // Gentle organic thoracic shoulder swell (not a flared flange!)
  const shoulderZone = Math.exp(-Math.pow((u - 0.60) / 0.11, 2));
  const shoulder = shoulderZone * (0.045 + 0.032 * Math.cos(theta * 2));

  // Softly contoured ventral wing-case bulge on lower-front side
  const wingZone = Math.exp(-Math.pow((u - 0.35) / 0.21, 2));
  const wingLobe = wingZone * 0.062 * Math.sin(theta * 0.5) * Math.max(0.2, Math.cos(theta - 0.35));

  const r = Math.max(0.016, baseR + segRidge + shoulder + wingLobe);

  // Subtle flat-oval cross section + graceful organic C-curve sway like reference
  const xScale = 0.78;
  const zScale = 1.08;
  const bendX = Math.sin(u * Math.PI) * 0.045;
  const bendZ = Math.sin(u * Math.PI) * 0.16 - (1 - u) * 0.08;

  out.set(
    Math.sin(theta) * r * xScale + bendX,
    y,
    Math.cos(theta) * r * zScale + bendZ,
  );
}

function buildShellHalfGeometry(isLeft: boolean, uSegs = 42, vSegs = 26): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const thetaStart = isLeft ? Math.PI : 0;
  const thetaEnd = isLeft ? Math.PI * 2 : Math.PI;
  const p = new THREE.Vector3();

  for (let iu = 0; iu <= uSegs; iu++) {
    const u = iu / uSegs;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, v);
      evalChrysalisSurface(u, theta, p);
      positions.push(p.x, p.y, p.z);
      uvs.push(isLeft ? 0.5 + v * 0.5 : v * 0.5, 1 - u);
    }
  }

  const row = vSegs + 1;
  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = iu * row + iv;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the delicate suspended pearlescent chrysalis, cremaster anchor stem,
 * gossamer silk web threads, and natural upper twig inspired by the reference photo.
 */
export function buildChrysalisRig(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ChrysalisRig {
  const group = new THREE.Group();
  const shellPivot = new THREE.Group();
  const leftHalf = new THREE.Group();
  const rightHalf = new THREE.Group();
  const silkGroup = new THREE.Group();
  const twigGroup = new THREE.Group();

  const textures = createChrysalisTextureSet(maxAnisotropy);
  const twigTex = createTwigTexture(maxAnisotropy);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const materialsToFade: THREE.Material[] = [];
  const baseOpacities: number[] = [];

  const trackFade = (mat: THREE.Material, baseOpacity: number) => {
    materialsToFade.push(mat);
    baseOpacities.push(baseOpacity);
  };

  // Outer iridescent translucent glass-pearl shell (updated to modern Three.js iridescence props)
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.colorMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.042,
    roughnessMap: textures.roughnessMap,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.62,
    clearcoatRoughness: 0.22,
    iridescence: 0.82,
    iridescenceIOR: 1.4,
    iridescenceThicknessMinimum: 190,
    iridescenceThicknessMaximum: 460,
    transmission: isSoftwareGl ? 0 : 0.3,
    thickness: 0.85,
    ior: 1.44,
    transparent: true,
    opacity: isSoftwareGl ? 0.84 : 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  materials.push(outerMat);
  trackFade(outerMat, isSoftwareGl ? 0.84 : 0.9);

  // Inner opalescent sapphire-lavender glow shell for layered depth
  const innerMat = new THREE.MeshPhysicalMaterial({
    color: 0x80a6d8,
    emissive: 0x3b67a8,
    emissiveIntensity: 0.08,
    roughness: 0.42,
    metalness: 0.08,
    iridescence: 0.68,
    iridescenceIOR: 1.35,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.BackSide,
  });
  materials.push(innerMat);
  trackFade(innerMat, 0.42);

  // Subtle warm champagne-gold ridge beads along the upper shoulder contour
  const dotMat = new THREE.MeshStandardMaterial({
    color: 0xd4b678,
    roughness: 0.22,
    metalness: 0.82,
    transparent: true,
    opacity: 0.94,
  });
  materials.push(dotMat);
  trackFade(dotMat, 0.94);

  const leftGeo = buildShellHalfGeometry(true);
  const rightGeo = buildShellHalfGeometry(false);
  geometries.push(leftGeo, rightGeo);

  const leftOuter = new THREE.Mesh(leftGeo, outerMat);
  leftOuter.renderOrder = 3;
  leftOuter.castShadow = !isSoftwareGl;
  const leftInner = new THREE.Mesh(leftGeo, innerMat);
  leftInner.scale.set(0.88, 0.94, 0.88);
  leftInner.renderOrder = 2;
  leftHalf.add(leftInner, leftOuter);

  const rightOuter = new THREE.Mesh(rightGeo, outerMat);
  rightOuter.renderOrder = 3;
  rightOuter.castShadow = !isSoftwareGl;
  const rightInner = new THREE.Mesh(rightGeo, innerMat);
  rightInner.scale.set(0.88, 0.94, 0.88);
  rightInner.renderOrder = 2;
  rightHalf.add(rightInner, rightOuter);

  // Tiny champagne-gold beads nestled cleanly along the pupal shoulder
  const beadGeo = new THREE.SphereGeometry(0.019, 10, 10);
  geometries.push(beadGeo);
  const ridgePos = new THREE.Vector3();
  for (let i = 0; i < 6; i++) {
    const u = 0.59 + i * 0.032;
    evalChrysalisSurface(u, Math.PI * (0.26 + i * 0.09), ridgePos);
    const rDot = new THREE.Mesh(beadGeo, dotMat);
    rDot.position.copy(ridgePos).multiplyScalar(1.015);
    rightHalf.add(rDot);

    evalChrysalisSurface(u, Math.PI * (1.74 - i * 0.09), ridgePos);
    const lDot = new THREE.Mesh(beadGeo, dotMat);
    lDot.position.copy(ridgePos).multiplyScalar(1.015);
    leftHalf.add(lDot);
  }

  shellPivot.add(leftHalf, rightHalf);

  // Organic cremaster stem connecting top tip of chrysalis to silk knot
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 1.16, 0.02),
    new THREE.Vector3(0.0, 1.32, 0.03),
    new THREE.Vector3(0.02, 1.48, 0.0),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 10, 0.024, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x5c5347,
    roughness: 0.72,
    metalness: 0.05,
    transparent: true,
    opacity: 0.96,
  });
  geometries.push(stemGeo);
  materials.push(stemMat);
  trackFade(stemMat, 0.96);
  shellPivot.add(new THREE.Mesh(stemGeo, stemMat));

  // Delicate silk pad knot at cremaster apex
  const padGeo = new THREE.ConeGeometry(0.095, 0.14, 12);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0xd8e4f2,
    roughness: 0.85,
    metalness: 0,
    transparent: true,
    opacity: 0.82,
  });
  geometries.push(padGeo);
  materials.push(padMat);
  trackFade(padMat, 0.82);
  const padMesh = new THREE.Mesh(padGeo, padMat);
  padMesh.position.set(0.02, 1.47, 0.0);
  padMesh.rotation.x = Math.PI;
  shellPivot.add(padMesh);

  // Natural delicate twig positioned clearly inside the upper-mid frame
  const twigCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.65, 1.54, -0.12),
    new THREE.Vector3(-0.48, 1.46, 0.02),
    new THREE.Vector3(0.55, 1.52, 0.06),
    new THREE.Vector3(1.5, 1.64, -0.08),
  ]);
  const twigGeo = new THREE.TubeGeometry(twigCurve, 28, 0.036, 10, false);
  const twigMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: twigTex.colorMap,
    bumpMap: twigTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.02,
    transparent: true,
    opacity: 0.96,
  });
  geometries.push(twigGeo);
  materials.push(twigMat);
  const twigMesh = new THREE.Mesh(twigGeo, twigMat);
  twigMesh.castShadow = !isSoftwareGl;
  twigGroup.add(twigMesh);

  // Small delicate bud fork on the twig
  const forkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 1.47, 0.02),
    new THREE.Vector3(-0.18, 1.69, 0.12),
    new THREE.Vector3(0.06, 1.82, 0.16),
  ]);
  const forkGeo = new THREE.TubeGeometry(forkCurve, 10, 0.018, 7, false);
  geometries.push(forkGeo);
  twigGroup.add(new THREE.Mesh(forkGeo, twigMat));

  // Gossamer translucent silk threads tracked separately so they weave in before the shell
  const silkMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
  });
  const fineSilkMat = new THREE.LineBasicMaterial({
    color: 0xb7cbe4,
    transparent: true,
    opacity: 0.58,
  });
  materials.push(silkMat, fineSilkMat);

  const threadDefs: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3, boolean]> = [
    [new THREE.Vector3(-1.05, 1.5, -0.06), new THREE.Vector3(-0.36, 1.38, 0.12), new THREE.Vector3(0.02, 1.35, 0.0), true],
    [new THREE.Vector3(-0.62, 1.47, 0.0), new THREE.Vector3(-0.24, 1.38, -0.1), new THREE.Vector3(0.02, 1.34, 0.0), true],
    [new THREE.Vector3(-0.12, 1.47, 0.04), new THREE.Vector3(-0.04, 1.42, 0.06), new THREE.Vector3(0.02, 1.36, 0.0), true],
    [new THREE.Vector3(0.45, 1.51, 0.05), new THREE.Vector3(0.22, 1.42, 0.12), new THREE.Vector3(0.03, 1.35, 0.02), true],
    [new THREE.Vector3(0.95, 1.57, -0.02), new THREE.Vector3(0.42, 1.41, -0.08), new THREE.Vector3(0.04, 1.33, 0.0), true],
    [new THREE.Vector3(-1.22, 1.51, -0.08), new THREE.Vector3(-0.56, 0.85, 0.22), new THREE.Vector3(-0.46, 0.15, 0.1), false],
    [new THREE.Vector3(1.12, 1.59, -0.04), new THREE.Vector3(0.76, 0.72, 0.14), new THREE.Vector3(0.46, -0.26, 0.06), false],
    [new THREE.Vector3(0.96, 1.57, -0.02), new THREE.Vector3(0.84, 0.28, -0.08), new THREE.Vector3(0.68, -1.45, -0.04), false],
    [new THREE.Vector3(-0.42, 1.47, 0.02), new THREE.Vector3(-0.58, 0.56, -0.16), new THREE.Vector3(-0.48, -0.35, 0.05), false],
    [new THREE.Vector3(0.36, 1.5, 0.05), new THREE.Vector3(0.52, 0.5, 0.14), new THREE.Vector3(0.42, -0.58, 0.06), false],
    [new THREE.Vector3(-0.18, 1.05, 0.12), new THREE.Vector3(-0.18, 0.08, 0.34), new THREE.Vector3(-0.48, -1.55, 0.18), false],
    [new THREE.Vector3(0.32, 0.55, 0.2), new THREE.Vector3(0.52, -0.4, 0.14), new THREE.Vector3(0.82, -1.58, 0.05), false],
    [new THREE.Vector3(-0.85, 1.48, -0.04), new THREE.Vector3(-0.36, 1.15, 0.28), new THREE.Vector3(0.22, 0.76, 0.18), false],
    [new THREE.Vector3(0.78, 1.55, 0.0), new THREE.Vector3(0.38, 1.12, 0.26), new THREE.Vector3(-0.16, 0.68, 0.2), false],
    [new THREE.Vector3(-0.56, 1.47, 0.0), new THREE.Vector3(-0.18, 1.38, -0.16), new THREE.Vector3(0.28, 1.28, -0.06), true],
  ];

  threadDefs.forEach(([a, mid, b, primary]) => {
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts = curve.getPoints(16);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    geometries.push(lineGeo);
    const line = new THREE.Line(lineGeo, primary ? silkMat : fineSilkMat);
    line.renderOrder = 4;
    silkGroup.add(line);
  });

  group.add(twigGroup, silkGroup, shellPivot);

  shellPivot.position.set(0, -0.1, 0);

  const updateSplit = (
    splitAmount: number,
    fadeAmount: number,
    dropAmount: number,
    formAmount = 1,
    silkAmount = formAmount,
  ) => {
    const clampedFade = THREE.MathUtils.clamp(fadeAmount, 0, 1);
    const clampedForm = THREE.MathUtils.clamp(formAmount, 0, 1);
    const clampedSilk = THREE.MathUtils.clamp(silkAmount, 0, 1);
    const vis = (1 - clampedFade) * clampedForm;
    const silkVis = (1 - clampedFade) * clampedSilk;

    shellPivot.visible = vis > 0.01;
    silkGroup.visible = silkVis > 0.01;

    silkMat.opacity = 0.9 * silkVis;
    fineSilkMat.opacity = 0.58 * silkVis;

    // Gentle scale-in growth as caterpillar transforms into pearlescent chrysalis
    const formScale = THREE.MathUtils.lerp(0.68, 1.0, clampedForm);
    shellPivot.scale.set(formScale, THREE.MathUtils.lerp(0.56, 1.0, clampedForm), formScale);

    leftHalf.position.set(-splitAmount * 0.68, -splitAmount * 0.08, splitAmount * 0.16);
    leftHalf.rotation.set(splitAmount * 0.12, -splitAmount * 0.44, splitAmount * 0.36);

    rightHalf.position.set(splitAmount * 0.68, -splitAmount * 0.08, splitAmount * 0.16);
    rightHalf.rotation.set(splitAmount * 0.12, splitAmount * 0.44, -splitAmount * 0.36);

    shellPivot.position.y = -0.14 - dropAmount;
    shellPivot.rotation.x = splitAmount * 0.14;

    // Twig stays anchored cleanly across caterpillar & chrysalis, then gently lifts clear as adult emerges
    twigGroup.position.y = splitAmount * 0.48 + THREE.MathUtils.smoothstep(clampedFade, 0.0, 1.0) * 1.4;
    twigMat.opacity = Math.max(0, 0.96 * (1 - THREE.MathUtils.smoothstep(clampedFade, 0.15, 0.9)));

    for (let i = 0; i < materialsToFade.length; i++) {
      materialsToFade[i].opacity = baseOpacities[i] * vis;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.dispose();
    twigTex.dispose();
  };

  return {
    group,
    shellPivot,
    leftHalf,
    rightHalf,
    silkGroup,
    twigGroup,
    materialsToFade,
    baseOpacities,
    updateSplit,
    dispose,
  };
}
