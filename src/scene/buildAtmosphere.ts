import * as THREE from 'three';

export interface AtmosphereRig {
  group: THREE.Group;
  update: (
    elapsed: number,
    dt: number,
    pointerX: number,
    pointerY: number,
    intensity: number,
    flightProgress: number,
  ) => void;
  dispose: () => void;
}

/**
 * Creates a calm, understated morning-mist atmosphere: barely perceptible diffused
 * sky drifts and a small dusting of delicate, muted motes so full visual focus
 * stays squarely on the metamorphosis specimen.
 */
export function buildAtmosphereRig(): AtmosphereRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Ultra-subtle diffused overcast mist veils (NO harsh additive beams or glare)
  const shaftsGroup = new THREE.Group();
  const shaftMatList: THREE.ShaderMaterial[] = [];

  const shaftConfigs = [
    { x: 0.4, y: 1.4, z: -3.2, w: 5.5, h: 12.0, rotZ: -0.34, opacity: 0.06, phase: 0.2 },
    { x: 2.6, y: 1.2, z: -2.6, w: 4.8, h: 11.5, rotZ: -0.38, opacity: 0.05, phase: 2.1 },
  ];

  const shaftGeo = new THREE.PlaneGeometry(1, 1);
  geometries.push(shaftGeo);

  shaftConfigs.forEach((cfg) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: cfg.phase },
        uOpacity: { value: cfg.opacity },
        uColorTop: { value: new THREE.Color('#eef3f8') },
        uColorBottom: { value: new THREE.Color('#cddfeb') },
        uPointerOffset: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uPhase;
        uniform float uOpacity;
        uniform vec3 uColorTop;
        uniform vec3 uColorBottom;
        uniform float uPointerOffset;

        void main() {
          float horiz = sin(vUv.x * 3.14159265);
          float softEdge = pow(max(0.0, horiz), 3.0);
          float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
          float drift = 0.9 + 0.1 * sin(uTime * 0.32 + uPhase + uPointerOffset * 0.8);
          vec3 col = mix(uColorBottom, uColorTop, smoothstep(0.15, 0.95, vUv.y));
          gl_FragColor = vec4(col, softEdge * vert * drift * uOpacity);
        }
      `,
    });

    const mesh = new THREE.Mesh(shaftGeo, mat);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    mesh.scale.set(cfg.w, cfg.h, 1);
    mesh.rotation.z = cfg.rotZ;
    mesh.renderOrder = -2;
    mesh.userData = { baseX: cfg.x, baseRotZ: cfg.rotZ, baseOpacity: cfg.opacity };

    shaftMatList.push(mat);
    materials.push(mat);
    shaftsGroup.add(mesh);
  });

  // Gentle diffused backlight behind the metamorphosis specimen for quiet depth separation
  const haloGeo = new THREE.PlaneGeometry(9.5, 9.5);
  const haloMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uInner: { value: new THREE.Color('#ebf2f8') },
      uMid: { value: new THREE.Color('#d2e2f0') },
      uOpacity: { value: 0.2 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uInner;
      uniform vec3 uMid;
      uniform float uOpacity;
      void main() {
        float d = distance(vUv, vec2(0.5)) * 2.0;
        float falloff = pow(max(0.0, 1.0 - d), 2.4);
        vec3 col = mix(uMid, uInner, smoothstep(0.6, 0.0, d));
        gl_FragColor = vec4(col, falloff * uOpacity);
      }
    `,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(1.5, 0.1, -3.4);
  haloMesh.renderOrder = -3;
  geometries.push(haloGeo);
  materials.push(haloMat);

  group.add(haloMesh, shaftsGroup);

  // 2. Sparse, whisper-soft atmospheric dust motes (36 delicate muted specks)
  const pollenCount = 36;
  const positions = new Float32Array(pollenCount * 3);
  const basePos = new Float32Array(pollenCount * 3);
  const velocities = new Float32Array(pollenCount * 3);
  const sizes = new Float32Array(pollenCount);
  const phases = new Float32Array(pollenCount);
  const colorMix = new Float32Array(pollenCount);

  for (let i = 0; i < pollenCount; i++) {
    // Cluster softly around the right-side metamorphosis space rather than peppering the text
    const x = Math.random() * 7.2 - 1.2;
    const y = (Math.random() - 0.5) * 6.0;
    const z = (Math.random() - 0.5) * 4.5 - 0.2;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    basePos[i * 3] = x;
    basePos[i * 3 + 1] = y;
    basePos[i * 3 + 2] = z;

    sizes[i] = 3.8 + Math.random() * 4.4;
    phases[i] = Math.random() * Math.PI * 2;
    colorMix[i] = Math.random();
  }

  const pollenGeo = new THREE.BufferGeometry();
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pollenGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  pollenGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  pollenGeo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));

  const pollenMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uOpacity: { value: 0.28 },
      uSlateBlue: { value: new THREE.Color('#8ba8c8') },
      uMistBlue: { value: new THREE.Color('#b6cce2') },
      uSoftPearl: { value: new THREE.Color('#e6eef6') },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute float aColorMix;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vPhase;
      varying float vColorMix;

      void main() {
        vPhase = aPhase;
        vColorMix = aColorMix;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float drift = 0.88 + 0.12 * sin(uTime * 1.1 + aPhase * 2.4);
        gl_PointSize = aSize * drift * uPixelRatio * (5.2 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uSlateBlue;
      uniform vec3 uMistBlue;
      uniform vec3 uSoftPearl;
      varying float vPhase;
      varying float vColorMix;

      void main() {
        float d = distance(gl_PointCoord, vec2(0.5)) * 2.0;
        if (d > 1.0) discard;

        float softDisc = pow(max(0.0, 1.0 - d), 2.1);
        vec3 col = mix(uSlateBlue, uMistBlue, smoothstep(0.0, 0.7, vColorMix));
        col = mix(col, uSoftPearl, smoothstep(0.65, 1.0, vColorMix) * 0.45);

        float twinkle = 0.72 + 0.28 * sin(uTime * 0.9 + vPhase * 3.0);
        gl_FragColor = vec4(col, softDisc * twinkle * uOpacity);
      }
    `,
  });

  const pollenPoints = new THREE.Points(pollenGeo, pollenMat);
  pollenPoints.renderOrder = -1;
  pollenPoints.frustumCulled = false;

  geometries.push(pollenGeo);
  materials.push(pollenMat);
  group.add(pollenPoints);

  const update = (
    elapsed: number,
    dt: number,
    pointerX: number,
    pointerY: number,
    intensity: number,
    flightProgress: number,
  ) => {
    const safeDt = Math.min(0.06, Math.max(0.001, dt));

    shaftsGroup.children.forEach((child, idx) => {
      const mesh = child as THREE.Mesh;
      const mat = shaftMatList[idx];
      const baseX = mesh.userData.baseX as number;
      const baseRotZ = mesh.userData.baseRotZ as number;
      const baseOp = mesh.userData.baseOpacity as number;

      mesh.position.x = baseX + pointerX * 0.22 + Math.sin(elapsed * 0.2 + idx) * 0.1;
      mesh.rotation.z = baseRotZ + pointerX * 0.03;
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uPointerOffset.value = pointerX;
      mat.uniforms.uOpacity.value = baseOp * (0.85 + 0.2 * intensity);
    });

    haloMesh.position.x = 1.5 + pointerX * 0.35;
    haloMesh.position.y = 0.1 - pointerY * 0.25;
    haloMat.uniforms.uOpacity.value = 0.16 + intensity * 0.08;

    const mouseWorldX = pointerX * 3.2;
    const mouseWorldY = -pointerY * 2.1 + 0.15;
    const posAttr = pollenGeo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < pollenCount; i++) {
      const i3 = i * 3;
      const ph = phases[i];

      const targetX = basePos[i3] + Math.sin(elapsed * 0.28 + ph) * 0.32;
      const targetY =
        basePos[i3 + 1] + Math.cos(elapsed * 0.24 + ph * 1.1) * 0.36 + flightProgress * 0.25;
      const targetZ = basePos[i3 + 2] + Math.sin(elapsed * 0.2 + ph * 0.7) * 0.18;

      let px = positions[i3];
      let py = positions[i3 + 1];
      let pz = positions[i3 + 2];

      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      vx += (targetX - px) * 1.1 * safeDt;
      vy += (targetY - py) * 1.1 * safeDt;
      vz += (targetZ - pz) * 0.9 * safeDt;

      const dx = px - mouseWorldX;
      const dy = py - mouseWorldY;
      const distSq = dx * dx + dy * dy + 0.4;
      if (distSq < 4.5) {
        const force = (1.0 - distSq / 4.5) * 1.4 * safeDt;
        vx += (-dy * 0.5 + dx * 0.35) * force;
        vy += (dx * 0.5 + dy * 0.35) * force;
      }

      const drag = Math.exp(-3.0 * safeDt);
      vx *= drag;
      vy *= drag;
      vz *= drag;

      px += vx * safeDt;
      py += vy * safeDt;
      pz += vz * safeDt;

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;
      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;
    }

    posAttr.needsUpdate = true;
    pollenMat.uniforms.uTime.value = elapsed;
    pollenMat.uniforms.uOpacity.value = 0.24 + intensity * 0.1;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { group, update, dispose };
}
