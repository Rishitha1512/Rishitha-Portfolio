import * as THREE from 'three';

export interface CaterpillarRig {
  group: THREE.Group;
  segments: THREE.Group[];
  materialsToFade: THREE.Material[];
  baseOpacities: number[];
  updatePose: (
    reveal: number,
    crawlProgress: number,
    elapsed: number,
    curlAmount: number,
  ) => void;
  dispose: () => void;
}

/**
 * Generates a soft pearlescent blue-ivory-periwinkle striped caterpillar skin texture
 * so the larva fits the airy, ethereal blue palette seamlessly.
 */
function createCaterpillarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0.0, '#6a9bd6'); // soft cerulean dorsal back
  bg.addColorStop(0.32, '#9ec5f0'); // luminous sky blue
  bg.addColorStop(0.58, '#e8f1fb'); // pearl cream-white lateral flank
  bg.addColorStop(0.78, '#b5b8eb'); // whisper periwinkle-lavender band
  bg.addColorStop(1.0, '#78a5d8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);

  // Delicate vertical translucent bands reminiscent of monarch/morpho instars in soft blue
  for (let i = 0; i < 6; i++) {
    const x = i * 44;
    ctx.fillStyle = 'rgba(42, 74, 128, 0.28)';
    ctx.fillRect(x, 0, 12, 128);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(x + 12, 0, 6, 128);
    ctx.fillStyle = 'rgba(218, 198, 152, 0.42)';
    ctx.fillRect(x + 26, 22, 5, 84);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Builds a composite, sculpted 3D caterpillar (10 undulating body segments, head
 * capsule with glossy dark ocelli, twin curved sensory filaments/antennae, subtle
 * dorsal tufts, and pairs of soft gripping prolegs) crawling delicately along the twig.
 */
export function buildCaterpillarRig(isSoftwareGl: boolean): CaterpillarRig {
  const group = new THREE.Group();
  const segments: THREE.Group[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const materialsToFade: THREE.Material[] = [];
  const baseOpacities: number[] = [];

  const trackFade = (mat: THREE.Material, baseOpacity: number) => {
    materialsToFade.push(mat);
    baseOpacities.push(baseOpacity);
  };

  const skinTex = createCaterpillarTexture();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: skinTex,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45,
    iridescence: 0.42,
    iridescenceIOR: 1.35,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 400,
    transparent: true,
    opacity: 0.97,
  });

  const headMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b679e,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.42,
    clearcoatRoughness: 0.32,
    transparent: true,
    opacity: 0.98,
  });

  const prolegMat = new THREE.MeshStandardMaterial({
    color: 0x8fb4e0,
    roughness: 0.62,
    metalness: 0.02,
    transparent: true,
    opacity: 0.94,
  });

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x26446e,
    roughness: 0.45,
    metalness: 0.12,
    transparent: true,
    opacity: 0.94,
  });

  const accentDotMat = new THREE.MeshStandardMaterial({
    color: 0xe0c894,
    roughness: 0.3,
    metalness: 0.48,
    transparent: true,
    opacity: 0.92,
  });

  materials.push(bodyMat, headMat, prolegMat, filamentMat, accentDotMat);
  trackFade(bodyMat, 0.96);
  trackFade(headMat, 0.98);
  trackFade(prolegMat, 0.94);
  trackFade(filamentMat, 0.94);
  trackFade(accentDotMat, 0.92);

  // Shared geometries for sleek segments, prolegs, and champagne spiracle dots
  const segGeo = new THREE.SphereGeometry(0.18, 18, 14);
  segGeo.scale(1.06, 0.94, 0.92);
  const legGeo = new THREE.CapsuleGeometry(0.032, 0.075, 4, 8);
  const dotGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const headGeo = new THREE.SphereGeometry(0.165, 18, 14);
  const eyeGeo = new THREE.SphereGeometry(0.028, 10, 10);
  geometries.push(segGeo, legGeo, dotGeo, headGeo, eyeGeo);

  const segmentCount = 10;
  for (let i = 0; i < segmentCount; i++) {
    const segGroup = new THREE.Group();
    // Smooth organic taper: plump mid-body, slightly smaller tail and neck
    const t = i / (segmentCount - 1);
    const radiusScale = 0.68 + Math.sin(t * Math.PI * 0.94 + 0.16) * 0.44;

    if (i === 0) {
      // Sculpted rounded head capsule facing forward (+X)
      const head = new THREE.Mesh(headGeo, headMat);
      head.castShadow = !isSoftwareGl;
      segGroup.add(head);

      // Glossy dark ocelli (tiny eye clusters) on both sides
      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(eyeGeo, filamentMat);
        eye.position.set(0.115, 0.02, side * 0.105);
        segGroup.add(eye);

        // Soft curved anterior sensory filaments (characteristic of Monarch/Morpho larva)
        const antCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.06, 0.12, side * 0.08),
          new THREE.Vector3(0.19, 0.28, side * 0.17),
          new THREE.Vector3(0.32, 0.36, side * 0.22),
        ]);
        const antGeo = new THREE.TubeGeometry(antCurve, 12, 0.015, 6, false);
        geometries.push(antGeo);
        segGroup.add(new THREE.Mesh(antGeo, filamentMat));
      }
    } else {
      const bodySeg = new THREE.Mesh(segGeo, bodyMat);
      bodySeg.scale.setScalar(radiusScale);
      bodySeg.castShadow = !isSoftwareGl;
      segGroup.add(bodySeg);

      // Subtle champagne-pearl lateral spiracle dots
      for (const side of [-1, 1]) {
        const dot = new THREE.Mesh(dotGeo, accentDotMat);
        dot.position.set(0, 0.02 * radiusScale, side * 0.155 * radiusScale);
        dot.scale.setScalar(radiusScale * 0.85);
        segGroup.add(dot);
      }

      // Gripping prolegs on body segments
      if (i >= 1 && i <= 8) {
        for (const side of [-1, 1]) {
          const leg = new THREE.Mesh(legGeo, prolegMat);
          leg.position.set(0, -0.155 * radiusScale, side * 0.075 * radiusScale);
          leg.rotation.x = side * 0.28;
          leg.scale.setScalar(Math.max(0.7, radiusScale * 0.85));
          segGroup.add(leg);
        }
      }

      // Delicate paired posterior filaments near tail
      if (i === segmentCount - 2) {
        for (const side of [-1, 1]) {
          const tailCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.04, 0.1 * radiusScale, side * 0.07),
            new THREE.Vector3(-0.18, 0.22, side * 0.13),
            new THREE.Vector3(-0.28, 0.27, side * 0.16),
          ]);
          const tailGeo = new THREE.TubeGeometry(tailCurve, 10, 0.012, 6, false);
          geometries.push(tailGeo);
          segGroup.add(new THREE.Mesh(tailGeo, filamentMat));
        }
      }
    }

    segments.push(segGroup);
    group.add(segGroup);
  }

  // Matches the twig curve built inside buildChrysalis.ts so feet sit flush on the branch
  const sampleTwigY = (x: number) => {
    const t = THREE.MathUtils.clamp((x + 1.65) / 3.15, 0, 1);
    return 1.54 - Math.sin(t * Math.PI) * 0.1 + t * 0.1;
  };
  const sampleTwigZ = (x: number) => {
    const t = THREE.MathUtils.clamp((x + 1.65) / 3.15, 0, 1);
    return -0.12 + Math.sin(t * Math.PI) * 0.18 + t * 0.04;
  };

  const updatePose = (
    reveal: number,
    crawlProgress: number,
    elapsed: number,
    curlAmount: number,
  ) => {
    const r = THREE.MathUtils.clamp(reveal, 0, 1);
    group.visible = r > 0.01;
    if (!group.visible) return;

    // Gentle forward inching centered along the twig toward the chrysalis silk pad (x ~ 0.02)
    const headX = THREE.MathUtils.lerp(0.28, 0.72, crawlProgress);
    const spacing = 0.172;

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const wave = Math.sin(elapsed * 2.5 - i * 0.62);
      const lift = Math.max(0, wave) * 0.042 * (1 - curlAmount * 0.72);

      // As curlAmount approaches 1, caterpillar gracefully tucks beneath the branch in a J-shape
      const baseX = headX - i * spacing * (1 - curlAmount * 0.26);
      const twigY = sampleTwigY(baseX);
      const twigZ = sampleTwigZ(baseX);

      const archY = Math.sin((i / (segments.length - 1)) * Math.PI) * 0.068 * (1 + Math.sin(elapsed * 1.4) * 0.16);
      const jCurlY = -curlAmount * (0.28 + Math.sin((i / segments.length) * Math.PI) * 0.36);
      const jCurlX = curlAmount * (i > 4 ? (i - 4) * 0.055 : -i * 0.015);

      seg.position.set(
        baseX + jCurlX,
        twigY + 0.18 + archY + lift + jCurlY,
        twigZ + Math.sin(elapsed * 0.9 - i * 0.35) * 0.016,
      );

      seg.rotation.z = Math.cos(elapsed * 2.5 - i * 0.62) * 0.08 + curlAmount * (0.42 - i * 0.14);
      seg.rotation.y = Math.sin(elapsed * 0.9 - i * 0.2) * 0.05;
    }

    for (let i = 0; i < materialsToFade.length; i++) {
      materialsToFade[i].opacity = baseOpacities[i] * r;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    skinTex.dispose();
  };

  return {
    group,
    segments,
    materialsToFade,
    baseOpacities,
    updatePose,
    dispose,
  };
}
