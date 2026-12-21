import * as THREE from 'three';
import { createWingTextureSet } from './textures';

export interface ButterflyRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftForewingPivot: THREE.Group;
  rightForewingPivot: THREE.Group;
  leftHindwingPivot: THREE.Group;
  rightHindwingPivot: THREE.Group;
  materialsToFade: THREE.Material[];
  baseOpacities: number[];
  updatePose: (
    reveal: number,
    wingUnfold: number,
    wingScale: number,
    beatPhase: number,
    beatAmplitude: number,
  ) => void;
  dispose: () => void;
}

/**
 * Generates an anatomically curved butterfly wing BufferGeometry with proper normalized UVs
 * radiating from the thorax hinge at x = 0, plus subtle aerodynamic camber.
 */
function buildWingGeometry(isForewing: boolean): THREE.BufferGeometry {
  const shape = new THREE.Shape();

  if (isForewing) {
    // Graceful broad Morpho forewing silhouette pivoted at (0, 0)
    shape.moveTo(0, 0.04);
    shape.bezierCurveTo(0.45, 0.56, 1.38, 1.12, 2.18, 0.98);
    shape.bezierCurveTo(2.42, 0.92, 2.38, 0.62, 2.26, 0.42);
    // Scalloped outer margin
    shape.bezierCurveTo(2.14, 0.24, 2.08, 0.05, 1.98, -0.14);
    shape.bezierCurveTo(1.86, -0.34, 1.72, -0.5, 1.46, -0.58);
    shape.bezierCurveTo(1.02, -0.7, 0.44, -0.56, 0.02, -0.12);
    shape.closePath();
  } else {
    // Rounded scalloped hindwing silhouette pivoted at (0, 0)
    shape.moveTo(0, -0.04);
    shape.bezierCurveTo(0.46, -0.02, 1.24, -0.08, 1.62, -0.36);
    shape.bezierCurveTo(1.76, -0.56, 1.68, -0.82, 1.5, -1.04);
    shape.bezierCurveTo(1.34, -1.24, 1.16, -1.38, 0.94, -1.48);
    shape.bezierCurveTo(0.68, -1.62, 0.42, -1.52, 0.22, -1.24);
    shape.bezierCurveTo(0.06, -0.92, -0.02, -0.45, 0, -0.04);
    shape.closePath();
  }

  const geo = new THREE.ShapeGeometry(shape, 24);

  // Rotate flat onto XZ plane so +X is wing span right, +Z is forward/rear
  geo.rotateX(-Math.PI / 2);

  // Compute clean UVs mapped across bounding box + delicate natural camber curvature
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const sizeX = Math.max(0.001, bb.max.x - bb.min.x);
  const sizeZ = Math.max(0.001, bb.max.z - bb.min.z);

  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const u = (x - bb.min.x) / sizeX;
    const v = 1 - (z - bb.min.z) / sizeZ;
    uvAttr.setXY(i, u, v);

    // Subtle organic aerodynamic arch rising slightly across mid-wing then relaxing at tip
    const arch = Math.sin(u * Math.PI) * 0.085;
    const ripple = Math.sin(v * Math.PI * 3.0) * 0.016 * u;
    posAttr.setY(i, arch + ripple);
  }
  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  geo.computeVertexNormals();

  return geo;
}

/**
 * Builds the composite blue iridescent Morpho butterfly rig with thorax, segmented
 * abdomen, head, glossy compound eyes, curled proboscis, clubbed antennae, and 4
 * articulated wings pivoted at the thorax shoulders.
 */
export function buildButterflyRig(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ButterflyRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();

  const foreTex = createWingTextureSet(true, maxAnisotropy);
  const hindTex = createWingTextureSet(false, maxAnisotropy);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const materialsToFade: THREE.Material[] = [];
  const baseOpacities: number[] = [];

  const trackFade = (mat: THREE.Material, baseOpacity: number) => {
    materialsToFade.push(mat);
    baseOpacities.push(baseOpacity);
  };

  // Velvety dark sapphire-slate thorax & abdomen (contrasts beautifully with luminous wings)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x24344d,
    roughness: 0.78,
    metalness: 0.12,
    transparent: true,
    opacity: 0.98,
  });
  materials.push(bodyMat);
  trackFade(bodyMat, 0.98);

  const abdomenMat = new THREE.MeshStandardMaterial({
    color: 0x2f4362,
    roughness: 0.68,
    metalness: 0.14,
    transparent: true,
    opacity: 0.98,
  });
  materials.push(abdomenMat);
  trackFade(abdomenMat, 0.98);

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x101c30,
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 1,
  });
  materials.push(eyeMat);
  trackFade(eyeMat, 1);

  // Iridescent Morpho wing physical materials (shimmering cobalt -> azure -> periwinkle)
  const forewingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: foreTex.colorMap,
    bumpMap: foreTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.38,
    metalness: 0.24,
    iridescence: 0.95,
    iridescenceIOR: 1.45,
    iridescenceThicknessMinimum: 220,
    iridescenceThicknessMaximum: 520,
    clearcoat: 0.38,
    clearcoatRoughness: 0.3,
    emissive: 0x113670,
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 0.98,
    side: THREE.DoubleSide,
  });
  materials.push(forewingMat);
  trackFade(forewingMat, 0.98);

  const hindwingMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: hindTex.colorMap,
    bumpMap: hindTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.4,
    metalness: 0.22,
    iridescence: 0.95,
    iridescenceIOR: 1.42,
    iridescenceThicknessMinimum: 200,
    iridescenceThicknessMaximum: 500,
    clearcoat: 0.35,
    clearcoatRoughness: 0.32,
    emissive: 0x123874,
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 0.97,
    side: THREE.DoubleSide,
  });
  materials.push(hindwingMat);
  trackFade(hindwingMat, 0.97);

  // Thorax (sculpted LatheGeometry oriented along Z axis)
  const thoraxProfile = [
    new THREE.Vector2(0.01, -0.32),
    new THREE.Vector2(0.095, -0.22),
    new THREE.Vector2(0.132, 0.0),
    new THREE.Vector2(0.115, 0.22),
    new THREE.Vector2(0.072, 0.32),
    new THREE.Vector2(0.01, 0.34),
  ];
  const thoraxGeo = new THREE.LatheGeometry(thoraxProfile, 16);
  thoraxGeo.rotateX(Math.PI / 2);
  geometries.push(thoraxGeo);
  const thoraxMesh = new THREE.Mesh(thoraxGeo, bodyMat);
  thoraxMesh.castShadow = !isSoftwareGl;
  bodyGroup.add(thoraxMesh);

  // Segmented slender abdomen curving gently aft (+Z)
  const abdProfile = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.048, -0.78),
    new THREE.Vector2(0.076, -0.58),
    new THREE.Vector2(0.088, -0.34),
    new THREE.Vector2(0.082, -0.14),
    new THREE.Vector2(0.068, 0.02),
    new THREE.Vector2(0.01, 0.06),
  ];
  const abdGeo = new THREE.LatheGeometry(abdProfile, 14);
  abdGeo.rotateX(-Math.PI / 2);
  geometries.push(abdGeo);
  const abdomenMesh = new THREE.Mesh(abdGeo, abdomenMat);
  abdomenMesh.position.set(0, -0.02, 0.26);
  abdomenMesh.rotation.x = 0.06;
  abdomenMesh.castShadow = !isSoftwareGl;
  bodyGroup.add(abdomenMesh);

  // Head + twin glossy compound eyes
  const headGeo = new THREE.SphereGeometry(0.088, 16, 14);
  const eyeGeo = new THREE.SphereGeometry(0.046, 12, 12);
  geometries.push(headGeo, eyeGeo);
  const headMesh = new THREE.Mesh(headGeo, bodyMat);
  headMesh.position.set(0, 0.03, -0.38);
  bodyGroup.add(headMesh);

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.068, 0.04, -0.41);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.068, 0.04, -0.41);
  bodyGroup.add(leftEye, rightEye);

  // Delicate curled proboscis
  const probCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, -0.46),
    new THREE.Vector3(0, -0.09, -0.56),
    new THREE.Vector3(0, -0.16, -0.51),
    new THREE.Vector3(0, -0.12, -0.46),
  ]);
  const probGeo = new THREE.TubeGeometry(probCurve, 12, 0.01, 6, false);
  geometries.push(probGeo);
  bodyGroup.add(new THREE.Mesh(probGeo, bodyMat));

  // Graceful sweeping antennae with clubbed tips
  const tipGeo = new THREE.SphereGeometry(0.022, 10, 10);
  tipGeo.scale(0.85, 0.85, 1.85);
  geometries.push(tipGeo);

  for (const side of [-1, 1]) {
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, 0.08, -0.43),
      new THREE.Vector3(side * 0.22, 0.28, -0.78),
      new THREE.Vector3(side * 0.42, 0.34, -1.16),
      new THREE.Vector3(side * 0.48, 0.29, -1.28),
    ]);
    const antGeo = new THREE.TubeGeometry(antCurve, 16, 0.011, 6, false);
    geometries.push(antGeo);
    bodyGroup.add(new THREE.Mesh(antGeo, bodyMat));

    const club = new THREE.Mesh(tipGeo, eyeMat);
    club.position.set(side * 0.49, 0.285, -1.3);
    club.rotation.y = side * -0.35;
    bodyGroup.add(club);
  }

  // Wing geometries (shared across left/right via mirrored scale)
  const foreGeo = buildWingGeometry(true);
  const hindGeo = buildWingGeometry(false);
  geometries.push(foreGeo, hindGeo);

  const rightForewingPivot = new THREE.Group();
  const leftForewingPivot = new THREE.Group();
  const rightHindwingPivot = new THREE.Group();
  const leftHindwingPivot = new THREE.Group();

  const rfMesh = new THREE.Mesh(foreGeo, forewingMat);
  rfMesh.castShadow = !isSoftwareGl;
  rfMesh.renderOrder = 2;
  rightForewingPivot.add(rfMesh);

  const lfMesh = new THREE.Mesh(foreGeo, forewingMat);
  lfMesh.scale.x = -1;
  lfMesh.castShadow = !isSoftwareGl;
  lfMesh.renderOrder = 2;
  leftForewingPivot.add(lfMesh);

  const rhMesh = new THREE.Mesh(hindGeo, hindwingMat);
  rhMesh.castShadow = !isSoftwareGl;
  rhMesh.renderOrder = 1;
  rightHindwingPivot.add(rhMesh);

  const lhMesh = new THREE.Mesh(hindGeo, hindwingMat);
  lhMesh.scale.x = -1;
  lhMesh.castShadow = !isSoftwareGl;
  lhMesh.renderOrder = 1;
  leftHindwingPivot.add(lhMesh);

  // Position shoulder hinges along the thorax
  rightForewingPivot.position.set(0.09, 0.08, -0.14);
  leftForewingPivot.position.set(-0.09, 0.08, -0.14);

  rightHindwingPivot.position.set(0.08, 0.04, 0.06);
  leftHindwingPivot.position.set(-0.08, 0.04, 0.06);

  group.add(
    bodyGroup,
    rightForewingPivot,
    leftForewingPivot,
    rightHindwingPivot,
    leftHindwingPivot,
  );

  const updatePose = (
    reveal: number,
    wingUnfold: number,
    wingScale: number,
    beatPhase: number,
    beatAmplitude: number,
  ) => {
    const r = THREE.MathUtils.clamp(reveal, 0, 1);
    group.visible = r > 0.01;

    // Folded upright angle (approx +82 deg) smoothly relaxing into full majestic spread
    const baseFoldAngle = THREE.MathUtils.lerp(1.42, 0.14, wingUnfold);
    const foreBeat = Math.sin(beatPhase) * beatAmplitude;
    const hindBeat = Math.sin(beatPhase - 0.36) * (beatAmplitude * 0.88);

    const foreAngle = THREE.MathUtils.clamp(baseFoldAngle + foreBeat, -0.62, 1.48);
    const hindAngle = THREE.MathUtils.clamp(baseFoldAngle * 0.94 + hindBeat, -0.58, 1.45);

    rightForewingPivot.rotation.z = foreAngle;
    leftForewingPivot.rotation.z = -foreAngle;

    rightHindwingPivot.rotation.z = hindAngle;
    leftHindwingPivot.rotation.z = -hindAngle;

    // Wing sweep expands gracefully as damp wings pump & dry
    const foreSweep = THREE.MathUtils.lerp(0.28, -0.06, wingUnfold);
    rightForewingPivot.rotation.y = foreSweep;
    leftForewingPivot.rotation.y = -foreSweep;

    const hindSweep = THREE.MathUtils.lerp(-0.18, 0.04, wingUnfold);
    rightHindwingPivot.rotation.y = hindSweep;
    leftHindwingPivot.rotation.y = -hindSweep;

    // Grow wings from compact damp pupal stubs into full sweeping spans
    rightForewingPivot.scale.setScalar(wingScale);
    leftForewingPivot.scale.setScalar(wingScale);
    rightHindwingPivot.scale.setScalar(wingScale);
    leftHindwingPivot.scale.setScalar(wingScale);

    // Subtle iridescence tint boost during open flight
    for (let i = 0; i < materialsToFade.length; i++) {
      materialsToFade[i].opacity = baseOpacities[i] * r;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    foreTex.dispose();
    hindTex.dispose();
  };

  return {
    group,
    bodyGroup,
    leftForewingPivot,
    rightForewingPivot,
    leftHindwingPivot,
    rightHindwingPivot,
    materialsToFade,
    baseOpacities,
    updatePose,
    dispose,
  };
}
