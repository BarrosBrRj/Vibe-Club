import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TextureStudioTheme } from '../../types';
import {
  TEXTURE_THEME_CONFIGS,
  detectSoftwareWebGL,
  createWovenFabricTextures,
  createBrushedMetalTextures,
} from './proceduralTextures';

interface Vibe3DBackdropProps {
  theme: TextureStudioTheme;
}

// Pre-allocated scratch math objects (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetBg = new THREE.Color();
const _targetTerrain = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetMetal = new THREE.Color();
const _targetCrystal = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetKey = new THREE.Color();

export const Vibe3DBackdrop: React.FC<Vibe3DBackdropProps> = ({ theme }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<TextureStudioTheme>(theme);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const initialPalette = TEXTURE_THEME_CONFIGS[themeRef.current];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPalette.bgHex);
    scene.fog = new THREE.FogExp2(initialPalette.fogHex, 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 4.2, 16.5);
    camera.lookAt(0, 0.4, 0);

    // Mandatory Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(
      initialPalette.hemiSkyHex,
      initialPalette.hemiGroundHex,
      0.95
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialPalette.keyLightHex, 2.2);
    keyLight.position.set(9, 14, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initialPalette.secondaryHex, 18, 45, 1.5);
    rimLight.position.set(-11, 6, -4);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(initialPalette.accentHex, 16, 45, 1.5);
    accentLight.position.set(11, 5, -2);
    scene.add(accentLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural Tactile Textures
    const wovenTex = createWovenFabricTextures(
      initialPalette.terrainHex,
      initialPalette.accentHex,
      maxAnisotropy,
      14
    );
    const metalTex = createBrushedMetalTextures(
      initialPalette.metalHex,
      initialPalette.metalStreakHex,
      maxAnisotropy
    );

    // 1. Sculpted Textured Undulating Terrain Fabric
    const terrainUniforms = {
      uTime: { value: 0 },
    };
    const terrainGeo = new THREE.PlaneGeometry(58, 38, 64, 44);
    terrainGeo.rotateX(-Math.PI / 2.25);

    const terrainMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.terrainHex,
      emissive: initialPalette.terrainEmissiveHex,
      emissiveIntensity: 0.45,
      map: wovenTex.map,
      bumpMap: wovenTex.bumpMap,
      bumpScale: 0.14,
      roughness: 0.52,
      metalness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.3,
      sheen: 0.7,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(initialPalette.secondaryHex),
    });

    terrainMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = terrainUniforms.uTime;
      shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float waveA = sin(transformed.x * 0.22 + uTime * 0.45) * 0.75;
        float waveB = cos(transformed.y * 0.28 - uTime * 0.35) * 0.55;
        float ridge = sin((transformed.x + transformed.y) * 0.16 + uTime * 0.25) * 0.4;
        transformed.z += waveA + waveB + ridge;
        `
      );
    };

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -4.4, -7);
    scene.add(terrainMesh);

    // 2. Shared Materials for Composite 3D Vibe Totems
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.metalHex,
      map: metalTex.map,
      roughnessMap: metalTex.roughnessMap,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.8,
      clearcoat: 0.4,
    });

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: initialPalette.crystalHex,
      emissive: initialPalette.crystalHex,
      emissiveIntensity: 0.22,
      roughness: 0.1,
      metalness: 0.15,
      clearcoat: 1.0,
      iridescence: 0.9,
      iridescenceIOR: 1.35,
      transparent: true,
      opacity: isSoftwareGl ? 0.65 : 0.88,
    });

    const stoneMat = new THREE.MeshStandardMaterial({
      color: initialPalette.terrainHex,
      bumpMap: wovenTex.bumpMap,
      bumpScale: 0.08,
      roughness: 0.72,
      metalness: 0.12,
    });

    // Helper: 5-part Composite Sculptural Vibe Totem
    const buildTotem = (scale: number): THREE.Group => {
      const group = new THREE.Group();

      // Part 1: Fluted Lathe Pedestal Base
      const lathePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(1.35, 0.0),
        new THREE.Vector2(1.18, 0.35),
        new THREE.Vector2(0.85, 0.65),
        new THREE.Vector2(0.95, 0.95),
        new THREE.Vector2(0.0, 0.95),
      ];
      const baseGeo = new THREE.LatheGeometry(lathePts, 28);
      const baseMesh = new THREE.Mesh(baseGeo, stoneMat);
      group.add(baseMesh);

      // Part 2: Brushed Metal Collar
      const collarGeo = new THREE.TorusGeometry(0.98, 0.09, 16, 48);
      collarGeo.rotateX(Math.PI / 2);
      const collarMesh = new THREE.Mesh(collarGeo, metalMat);
      collarMesh.position.y = 0.96;
      group.add(collarMesh);

      // Part 3: Faceted Crystal Core
      const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
      const coreMesh = new THREE.Mesh(coreGeo, crystalMat);
      coreMesh.position.y = 2.45;
      coreMesh.name = 'totemCore';
      group.add(coreMesh);

      // Part 4: Outer Gyroscope Ring A
      const ringAGeo = new THREE.TorusGeometry(1.42, 0.065, 16, 64);
      const ringAMesh = new THREE.Mesh(ringAGeo, metalMat);
      ringAMesh.position.y = 2.45;
      ringAMesh.rotation.set(0.45, 0.2, 0);
      ringAMesh.name = 'ringA';
      group.add(ringAMesh);

      // Part 5: Inner Gimbal Ring B
      const ringBGeo = new THREE.TorusGeometry(1.18, 0.05, 14, 56);
      const ringBMesh = new THREE.Mesh(ringBGeo, metalMat);
      ringBMesh.position.y = 2.45;
      ringBMesh.rotation.set(-0.6, 0.8, 0.3);
      ringBMesh.name = 'ringB';
      group.add(ringBMesh);

      group.scale.setScalar(scale);
      return group;
    };

    const leftTotem = buildTotem(1.15);
    leftTotem.position.set(-8.6, -1.6, -3.5);
    scene.add(leftTotem);

    const rightTotem = buildTotem(1.05);
    rightTotem.position.set(8.8, -1.2, -4.2);
    scene.add(rightTotem);

    // 3. Instanced Luminous Floating Motes (130 faceted crystals)
    const moteCount = 130;
    const moteGeo = new THREE.OctahedronGeometry(0.11, 0);
    const moteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.6,
      emissive: initialPalette.accentHex,
      emissiveIntensity: 0.45,
    });
    const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const moteData: {
      baseX: number;
      baseY: number;
      baseZ: number;
      speed: number;
      phase: number;
      scale: number;
    }[] = [];

    for (let i = 0; i < moteCount; i++) {
      const bx = (Math.random() - 0.5) * 32;
      const by = (Math.random() - 0.35) * 14;
      const bz = -2 - Math.random() * 14;
      const sc = 0.55 + Math.random() * 1.15;
      moteData.push({
        baseX: bx,
        baseY: by,
        baseZ: bz,
        speed: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        scale: sc,
      });

      _dummy.position.set(bx, by, bz);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      moteInstanced.setMatrixAt(i, _dummy.matrix);

      const tint = new THREE.Color(
        i % 3 === 0
          ? initialPalette.accentHex
          : i % 3 === 1
          ? initialPalette.secondaryHex
          : initialPalette.crystalHex
      );
      moteInstanced.setColorAt(i, tint);
    }
    moteInstanced.instanceMatrix.needsUpdate = true;
    if (moteInstanced.instanceColor) moteInstanced.instanceColor.needsUpdate = true;
    moteInstanced.computeBoundingSphere();
    moteInstanced.frustumCulled = false;
    scene.add(moteInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer + Scroll Parallax State
    let pointerX = 0;
    let pointerY = 0;
    let scrollRatio = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollRatio = Math.min(window.scrollY / maxScroll, 1);
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (disposed) return;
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
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const leftCore = leftTotem.getObjectByName('totemCore');
    const leftRingA = leftTotem.getObjectByName('ringA');
    const leftRingB = leftTotem.getObjectByName('ringB');
    const rightCore = rightTotem.getObjectByName('totemCore');
    const rightRingA = rightTotem.getObjectByName('ringA');
    const rightRingB = rightTotem.getObjectByName('ringB');

    function tick() {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const motionScale = prefersReducedMotion ? 0.15 : 1;

      terrainUniforms.uTime.value = elapsed * motionScale;

      // Smoothly transition colors toward active theme palette
      const p = TEXTURE_THEME_CONFIGS[themeRef.current];
      _targetBg.setHex(p.bgHex);
      _targetTerrain.setHex(p.terrainHex);
      _targetAccent.setHex(p.accentHex);
      _targetSecondary.setHex(p.secondaryHex);
      _targetMetal.setHex(p.metalHex);
      _targetCrystal.setHex(p.crystalHex);
      _targetHemiSky.setHex(p.hemiSkyHex);
      _targetHemiGround.setHex(p.hemiGroundHex);
      _targetKey.setHex(p.keyLightHex);

      const lerpAlpha = 1 - Math.exp(-3.5 * dt);
      (scene.background as THREE.Color).lerp(_targetBg, lerpAlpha);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBg, lerpAlpha);
      }
      terrainMat.color.lerp(_targetTerrain, lerpAlpha);
      terrainMat.sheenColor?.lerp(_targetSecondary, lerpAlpha);
      metalMat.color.lerp(_targetMetal, lerpAlpha);
      crystalMat.color.lerp(_targetCrystal, lerpAlpha);
      crystalMat.emissive.lerp(_targetCrystal, lerpAlpha);
      moteMat.emissive.lerp(_targetAccent, lerpAlpha);
      hemiLight.color.lerp(_targetHemiSky, lerpAlpha);
      hemiLight.groundColor.lerp(_targetHemiGround, lerpAlpha);
      keyLight.color.lerp(_targetKey, lerpAlpha);
      rimLight.color.lerp(_targetSecondary, lerpAlpha);
      accentLight.color.lerp(_targetAccent, lerpAlpha);

      // Damped Camera Parallax
      const targetCamX = pointerX * 1.15;
      const targetCamY = 4.2 - pointerY * 0.55 - scrollRatio * 1.3;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.lookAt(0, 0.35 - scrollRatio * 0.6, 0);

      // Animate Totems
      if (leftCore && leftRingA && leftRingB) {
        leftCore.rotation.y += dt * 0.45 * motionScale;
        leftCore.position.y = 2.45 + Math.sin(elapsed * 1.1 * motionScale) * 0.14;
        leftRingA.rotation.x += dt * 0.35 * motionScale;
        leftRingA.rotation.z += dt * 0.25 * motionScale;
        leftRingB.rotation.y -= dt * 0.52 * motionScale;
      }
      if (rightCore && rightRingA && rightRingB) {
        rightCore.rotation.y -= dt * 0.42 * motionScale;
        rightCore.position.y = 2.45 + Math.cos(elapsed * 1.05 * motionScale) * 0.14;
        rightRingA.rotation.y += dt * 0.4 * motionScale;
        rightRingB.rotation.x -= dt * 0.48 * motionScale;
      }

      // Animate Instanced Motes
      for (let i = 0; i < moteCount; i++) {
        const m = moteData[i];
        const t = elapsed * m.speed * motionScale + m.phase;
        _dummy.position.set(
          m.baseX + Math.sin(t * 0.7) * 0.45,
          m.baseY + Math.cos(t) * 0.55,
          m.baseZ
        );
        _dummy.rotation.set(t * 0.6, t * 0.9, 0);
        _dummy.scale.setScalar(m.scale * (0.85 + Math.sin(t * 1.6) * 0.15));
        _dummy.updateMatrix();
        moteInstanced.setMatrixAt(i, _dummy.matrix);
      }
      moteInstanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (prefersReducedMotion) return; // Render a single calm crisp frame

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      terrainGeo.dispose();
      terrainMat.dispose();
      wovenTex.map.dispose();
      wovenTex.bumpMap.dispose();
      metalTex.map.dispose();
      metalTex.roughnessMap.dispose();
      metalMat.dispose();
      crystalMat.dispose();
      stoneMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envRT.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });

      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, #3b1c6e 0%, #140c24 55%, #090612 100%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
};
