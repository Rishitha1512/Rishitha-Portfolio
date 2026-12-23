import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAtmosphereRig } from '../scene/buildAtmosphere';
import { buildButterflyRig } from '../scene/buildButterfly';
import { buildCaterpillarRig } from '../scene/buildCaterpillar';
import { buildChrysalisRig } from '../scene/buildChrysalis';
import { computeMetamorphosisState, dampScalar } from '../scene/metamorphosisMath';

interface MetamorphosisCanvasProps {
  progressRef: React.MutableRefObject<number>;
  stageLabel: string;
}

const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.06, 0.16, 0);

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function MetamorphosisCanvas({
  progressRef,
  stageLabel,
}: MetamorphosisCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextError, setContextError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xd8e5f2, 1);

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextError(true);
    };
    const onContextRestored = () => {
      setContextError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xd8e5f2);
    scene.fog = new THREE.FogExp2(0xd8e5f2, 0.028);

    // Studio reflection environment for realistic pearlescent glass & iridescent wings
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0.05, 0.22, 7.35);

    // Calm, soft overcast powder-blue sky dome (airy without harsh brightness)
    const skyGeo = new THREE.SphereGeometry(28, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#c2d6ea') },
        uMid: { value: new THREE.Color('#dae7f3') },
        uBottom: { value: new THREE.Color('#ccdeee') },
        uGlow: { value: new THREE.Color('#ebf0f6') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        uniform vec3 uGlow;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y * 0.5 + 0.5;
          vec3 col = mix(uBottom, uMid, smoothstep(0.15, 0.55, h));
          col = mix(col, uTop, smoothstep(0.55, 0.96, h));
          float sun = pow(max(dot(dir, normalize(vec3(-0.45, 0.55, -0.5))), 0.0), 4.0);
          col = mix(col, uGlow, sun * 0.18);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Soft diffused overcast daylight rig — rich sculptural depth without harsh glare
    const ambientLight = new THREE.AmbientLight(0xc9dcef, 0.26);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xe6eff7, 0x7696ba, 0.66);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6efe6, 0.92);
    keyLight.position.set(-4.5, 6.0, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      const d = 4.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8bb2dc, 0.58);
    rimLight.position.set(5.2, 3.2, -4.2);
    scene.add(rimLight);

    const opalFill = new THREE.DirectionalLight(0xb2acd4, 0.3);
    opalFill.position.set(3.2, -2.5, 3.8);
    scene.add(opalFill);

    // Whisper-soft mouse-reactive bounce light (subtle depth, no bright spotlight)
    const cursorGlow = new THREE.PointLight(0xaacdf0, 0.32, 10, 1.8);
    cursorGlow.position.set(0, 0.8, 3.2);
    scene.add(cursorGlow);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Hero composite metamorphosis rigs + interactive atmosphere
    const stageGroup = new THREE.Group();
    const chrysalis = buildChrysalisRig(isSoftwareGl, maxAnisotropy);
    const caterpillar = buildCaterpillarRig(isSoftwareGl);
    const butterfly = buildButterflyRig(isSoftwareGl, maxAnisotropy);
    const atmosphere = buildAtmosphereRig();

    // Nest caterpillar inside chrysalis group coordinate space so feet stay glued to twig!
    chrysalis.twigGroup.add(caterpillar.group);
    stageGroup.add(chrysalis.group, butterfly.group);
    scene.add(atmosphere.group, stageGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth input state
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothedProgress = progressRef.current;
    let wingBeatPhase = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const motionScale = prefersReducedMotion ? 0.15 : 1.0;
      elapsed += dt * motionScale;

      smoothedProgress = dampScalar(smoothedProgress, progressRef.current, 7.8, dt);
      smoothPointerX = dampScalar(smoothPointerX, pointerX, 4.0, dt);
      smoothPointerY = dampScalar(smoothPointerY, pointerY, 4.0, dt);

      const pose = computeMetamorphosisState(smoothedProgress);

      const isNarrow = camera.aspect < 0.85;
      const isCompact = camera.aspect < 1.3;
      stageGroup.scale.setScalar(isNarrow ? 0.48 : isCompact ? 0.58 : 0.56);
      stageGroup.position.x = isNarrow ? 0.55 : isCompact ? 0.95 : 2.0;
      const anchorX = isNarrow ? 0.0 : pose.butterflyOffset.x;
      const anchorY = isNarrow ? pose.butterflyOffset.y * 0.4 + 0.55 : pose.butterflyOffset.y;

      // Soft mouse-reactive ambient point light glides gracefully around the subject
      cursorGlow.position.set(
        anchorX + smoothPointerX * 2.8,
        anchorY + 0.8 - smoothPointerY * 1.9,
        2.9,
      );
      keyLight.position.x = -4.5 + smoothPointerX * 1.8;
      keyLight.position.y = 6.0 - smoothPointerY * 1.1;

      // Update twig + caterpillar + chrysalis assembly with subtle alive breathing pulse
      const sway = Math.sin(elapsed * 0.85) * 0.036 * (1 - pose.shellFade);
      const breathe = 1 + Math.sin(elapsed * 1.6) * 0.014 * pose.shellForm * (1 - pose.shellSplit);
      chrysalis.group.position.set(anchorX, anchorY, pose.butterflyOffset.z * 0.4);
      chrysalis.group.rotation.set(
        Math.sin(elapsed * 0.52) * 0.018,
        -0.14 + smoothPointerX * 0.16 + Math.sin(elapsed * 0.38) * 0.05,
        sway,
      );
      chrysalis.updateSplit(
        pose.shellSplit,
        pose.shellFade,
        pose.shellDrop,
        pose.shellForm,
        pose.silkForm,
      );
      chrysalis.shellPivot.scale.multiplyScalar(breathe);

      caterpillar.updatePose(
        pose.caterpillarReveal,
        pose.caterpillarCrawl,
        elapsed,
        pose.caterpillarCurl,
      );

      // Update emerging / full-grown butterfly
      wingBeatPhase += dt * pose.wingBeatSpeed * motionScale;

      const hoverLift =
        pose.flightProgress *
        (Math.sin(elapsed * 1.65) * 0.18 + Math.cos(elapsed * 0.9) * 0.07);
      const hoverDriftX = pose.flightProgress * Math.sin(elapsed * 0.85) * 0.14;
      const emergeSlideY = -pose.butterflyEmerge * 0.42 * (1 - pose.flightProgress);

      butterfly.group.position.set(
        anchorX + hoverDriftX,
        anchorY + emergeSlideY + hoverLift,
        pose.butterflyOffset.z + pose.butterflyEmerge * 0.24,
      );
      butterfly.group.rotation.set(
        pose.butterflyRotation.x +
          Math.sin(elapsed * 1.2) * 0.05 * pose.flightProgress +
          smoothPointerY * 0.08,
        pose.butterflyRotation.y + smoothPointerX * 0.22 + Math.sin(elapsed * 0.5) * 0.06,
        pose.butterflyRotation.z + Math.cos(elapsed * 1.0) * 0.04 * pose.flightProgress,
      );

      butterfly.updatePose(
        pose.butterflyReveal,
        pose.wingUnfold,
        pose.wingScale,
        wingBeatPhase,
        pose.wingBeatAmplitude,
      );

      // Interactive glowing blue pollen + volumetric light shafts
      atmosphere.update(
        elapsed,
        dt * motionScale,
        smoothPointerX,
        smoothPointerY,
        pose.shimmerIntensity,
        pose.flightProgress,
      );

      // Camera glide with gentle pointer parallax
      const camZoomAdjust = isNarrow ? 2.1 : 0;
      const targetCamX = (isNarrow ? 0 : pose.cameraPosition.x) + smoothPointerX * 0.28;
      const targetCamY = pose.cameraPosition.y - smoothPointerY * 0.18;
      const targetCamZ = pose.cameraPosition.z + camZoomAdjust;

      camera.position.x = dampScalar(camera.position.x, targetCamX, 6.4, dt);
      camera.position.y = dampScalar(camera.position.y, targetCamY, 6.4, dt);
      camera.position.z = dampScalar(camera.position.z, targetCamZ, 6.4, dt);

      _targetLook.set(
        isNarrow ? 0 : pose.cameraTarget.x,
        isNarrow ? pose.cameraTarget.y + 0.18 : pose.cameraTarget.y,
        pose.cameraTarget.z,
      );
      _currentLook.x = dampScalar(_currentLook.x, _targetLook.x, 6.4, dt);
      _currentLook.y = dampScalar(_currentLook.y, _targetLook.y, 6.4, dt);
      _currentLook.z = dampScalar(_currentLook.z, _targetLook.z, 6.4, dt);
      camera.lookAt(_currentLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      caterpillar.dispose();
      chrysalis.dispose();
      butterfly.dispose();
      atmosphere.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #dce8f4 0%, #d3e1ef 55%, #c9daeb 100%)',
      }}
      data-testid="metamorphosis-canvas"
      data-stage={stageLabel}
      aria-hidden="true"
    >
      <div ref={mountRef} className="w-full h-full" />
      {/* Seamless soft mist veil keeps boxless left-side typography effortless to read */}
      <div
        className="absolute inset-0 pointer-events-none hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(216,229,242,0.88) 0%, rgba(216,229,242,0.76) 42%, rgba(216,229,242,0.46) 64%, rgba(216,229,242,0.04) 88%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(216,229,242,0.42) 0%, rgba(216,229,242,0.72) 24%, rgba(216,229,242,0.88) 60%, rgba(216,229,242,0.96) 100%)',
        }}
      />
      {contextError && (
        <div className="absolute inset-0 flex items-center justify-end pr-12 opacity-60">
          <img
            src="/assets/aistudio/image_3940d024.png"
            alt=""
            className="h-3/4 w-auto object-contain"
          />
        </div>
      )}
    </div>
  );
}
