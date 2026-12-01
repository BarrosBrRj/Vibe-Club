import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Compass,
  Users,
  Sparkles,
  Camera,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TextureStudioTheme } from '../../types';
import {
  TEXTURE_THEME_CONFIGS,
  detectSoftwareWebGL,
  createWovenFabricTextures,
  createBrushedMetalTextures,
  createMineralStoneTextures,
  createMedallionFaceTexture,
} from './proceduralTextures';

interface Vibe3DSocialStageProps {
  mode?: 'embedded' | 'fullscreen';
  onToggleFullscreen?: () => void;
}

type NodeFilter = 'all' | 'friends' | 'communities';
type CameraPreset = 'orbit' | 'emblem' | 'aerial';

interface HoveredNodeInfo {
  kind: 'friend' | 'community';
  id: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  orbit: { pos: [0, 4.6, 11.4], target: [0, 1.4, 0] },
  emblem: { pos: [3.2, 2.5, 5.4], target: [0, 1.85, 0] },
  aerial: { pos: [0, 11.2, 5.2], target: [0, 0.8, 0] },
};

// Scratch math objects outside render loop
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _targetColorA = new THREE.Color();
const _targetColorB = new THREE.Color();
const _targetColorC = new THREE.Color();
const _targetColorD = new THREE.Color();

export const Vibe3DSocialStage: React.FC<Vibe3DSocialStageProps> = ({
  mode = 'embedded',
  onToggleFullscreen,
}) => {
  const {
    allUsers,
    communities,
    currentUser,
    textureTheme,
    setTextureTheme,
    setViewingUserId,
    setViewingCommunityId,
    setActiveTab,
  } = useApp();

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [nodeFilter, setNodeFilter] = useState<NodeFilter>('all');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('orbit');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [hoveredNode, setHoveredNode] = useState<HoveredNodeInfo | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const filterRef = useRef<NodeFilter>(nodeFilter);
  const themeRef = useRef<TextureStudioTheme>(textureTheme);
  const presetTriggerRef = useRef<{ preset: CameraPreset; active: boolean }>({
    preset: 'orbit',
    active: false,
  });

  // Callback refs so React updates never tear down the WebGL context
  const onSelectFriendRef = useRef((userId: string) => {
    setViewingUserId(userId);
    setActiveTab('profile');
  });
  const onSelectCommunityRef = useRef((commId: string) => {
    setViewingCommunityId(commId);
    setActiveTab('communities');
  });

  useEffect(() => {
    onSelectFriendRef.current = (userId: string) => {
      setViewingUserId(userId);
      setActiveTab('profile');
    };
    onSelectCommunityRef.current = (commId: string) => {
      setViewingCommunityId(commId);
      setActiveTab('communities');
    };
  }, [setViewingUserId, setViewingCommunityId, setActiveTab]);

  useEffect(() => {
    filterRef.current = nodeFilter;
  }, [nodeFilter]);

  useEffect(() => {
    themeRef.current = textureTheme;
  }, [textureTheme]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    presetTriggerRef.current = { preset, active: true };
  };

  // Snapshot initial friends & communities for the 3D scene
  const friendsSnapshot = allUsers
    .filter((u) => u.id !== currentUser?.id)
    .slice(0, 8);
  const communitiesSnapshot = communities.slice(0, 6);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    const palette = TEXTURE_THEME_CONFIGS[themeRef.current];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bgHex);
    scene.fog = new THREE.FogExp2(palette.fogHex, 0.036);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.orbit.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.orbit.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 19;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.18;
    controls.autoRotate = false;

    controls.addEventListener('start', () => {
      presetTriggerRef.current.active = false;
    });

    // Studio Reflection Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(
      palette.hemiSkyHex,
      palette.hemiGroundHex,
      0.85
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(palette.keyLightHex, 2.3);
    keyLight.position.set(7, 12, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 32;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(palette.secondaryHex, 16, 30, 1.5);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(palette.accentHex, 14, 30, 1.5);
    accentLight.position.set(6, 4, 5);
    scene.add(accentLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Procedural Textures
    const wovenTex = createWovenFabricTextures(
      palette.terrainHex,
      palette.accentHex,
      maxAnisotropy,
      8
    );
    const metalTex = createBrushedMetalTextures(
      palette.metalHex,
      palette.metalStreakHex,
      maxAnisotropy
    );
    const stoneTex = createMineralStoneTextures(
      palette.terrainHex,
      palette.metalStreakHex,
      maxAnisotropy
    );

    // 1. Textured Circular Stage Floor + Concentric Inlaid Track Rings
    const floorGroup = new THREE.Group();
    const floorGeo = new THREE.CylinderGeometry(16, 17, 0.4, 64);
    const floorMat = new THREE.MeshPhysicalMaterial({
      color: palette.terrainHex,
      map: wovenTex.map,
      bumpMap: wovenTex.bumpMap,
      bumpScale: 0.12,
      roughness: 0.62,
      metalness: 0.18,
      sheen: 0.5,
      sheenColor: new THREE.Color(palette.secondaryHex),
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.22;
    floorMesh.receiveShadow = !isSoftwareGl;
    floorGroup.add(floorMesh);

    const metalMat = new THREE.MeshPhysicalMaterial({
      color: palette.metalHex,
      map: metalTex.map,
      roughnessMap: metalTex.roughnessMap,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.85,
      clearcoat: 0.5,
    });

    const stoneMat = new THREE.MeshStandardMaterial({
      color: palette.terrainHex,
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.09,
      roughness: 0.72,
      metalness: 0.12,
    });

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: palette.crystalHex,
      emissive: palette.crystalHex,
      emissiveIntensity: 0.25,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      transparent: true,
      opacity: isSoftwareGl ? 0.72 : 0.9,
    });

    // Inlaid orbital brass rings on stage floor (offset >= 0.02 on Y to prevent Z-fighting)
    const innerTrackGeo = new THREE.TorusGeometry(3.8, 0.025, 10, 96);
    innerTrackGeo.rotateX(Math.PI / 2);
    const innerTrack = new THREE.Mesh(innerTrackGeo, metalMat);
    innerTrack.position.y = 0.02;
    floorGroup.add(innerTrack);

    const outerTrackGeo = new THREE.TorusGeometry(5.6, 0.028, 10, 112);
    outerTrackGeo.rotateX(Math.PI / 2);
    const outerTrack = new THREE.Mesh(outerTrackGeo, metalMat);
    outerTrack.position.y = 0.02;
    floorGroup.add(outerTrack);

    scene.add(floorGroup);

    // 2. Contact Shadow Grounding Plane under Hero Emblem
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const rad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 64);
    rad.addColorStop(0, 'rgba(0,0,0,0.68)');
    rad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = rad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);

    const contactShadowGeo = new THREE.PlaneGeometry(4.6, 4.6);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.position.y = 0.015;
    scene.add(contactShadow);

    // 3. Central Composite 7-Part 3D Vibe Clube Sculpture (bottom-center at y = 0)
    const heroGroup = new THREE.Group();

    // Part 1: Fluted Lathe Pedestal
    const plinthPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.45, 0),
      new THREE.Vector2(1.38, 0.18),
      new THREE.Vector2(1.05, 0.35),
      new THREE.Vector2(0.82, 0.65),
      new THREE.Vector2(1.02, 0.85),
      new THREE.Vector2(0, 0.85),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPts, 36);
    const plinthMesh = new THREE.Mesh(plinthGeo, stoneMat);
    plinthMesh.castShadow = !isSoftwareGl;
    plinthMesh.receiveShadow = !isSoftwareGl;
    heroGroup.add(plinthMesh);

    // Part 2: Brushed Metal Collar
    const collarGeo = new THREE.TorusGeometry(1.04, 0.08, 16, 48);
    collarGeo.rotateX(Math.PI / 2);
    const collarMesh = new THREE.Mesh(collarGeo, metalMat);
    collarMesh.position.y = 0.86;
    collarMesh.castShadow = !isSoftwareGl;
    heroGroup.add(collarMesh);

    // Part 3: Extruded Beveled "V" Vibe Clube Monogram
    const vShape = new THREE.Shape();
    vShape.moveTo(-0.78, 0.72);
    vShape.lineTo(-0.42, 0.72);
    vShape.lineTo(0.0, -0.22);
    vShape.lineTo(0.42, 0.72);
    vShape.lineTo(0.78, 0.72);
    vShape.lineTo(0.14, -0.72);
    vShape.lineTo(-0.14, -0.72);
    vShape.closePath();

    const vGeo = new THREE.ExtrudeGeometry(vShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    vGeo.center();

    const vEmblemMat = new THREE.MeshPhysicalMaterial({
      color: palette.accentHex,
      emissive: palette.secondaryHex,
      emissiveIntensity: 0.2,
      roughness: 0.16,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.85,
    });
    const vEmblemMesh = new THREE.Mesh(vGeo, vEmblemMat);
    vEmblemMesh.position.y = 2.1;
    vEmblemMesh.castShadow = !isSoftwareGl;
    vEmblemMesh.name = 'vEmblem';
    heroGroup.add(vEmblemMesh);

    // Part 4: Faceted Crystal Core hovering inside the V
    const coreGeo = new THREE.OctahedronGeometry(0.32, 0);
    const coreMesh = new THREE.Mesh(coreGeo, crystalMat);
    coreMesh.position.y = 2.95;
    coreMesh.name = 'crystalCrown';
    heroGroup.add(coreMesh);

    // Parts 5-7: Three Inclined Gyroscope Orbital Rings
    const gyroA = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.045, 14, 72), metalMat);
    gyroA.position.y = 2.15;
    gyroA.rotation.set(0.55, 0.25, 0);
    heroGroup.add(gyroA);

    const gyroB = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.035, 14, 72), metalMat);
    gyroB.position.y = 2.15;
    gyroB.rotation.set(-0.52, -0.4, 0.45);
    heroGroup.add(gyroB);

    const gyroC = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.025, 12, 72), crystalMat);
    gyroC.position.y = 2.15;
    gyroC.rotation.set(1.1, 0.1, -0.3);
    heroGroup.add(gyroC);

    scene.add(heroGroup);

    // 4. Orbiting Interactive 3D Friend & Community Medallions
    interface OrbitNode {
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      kind: 'friend' | 'community';
      id: string;
      title: string;
      subtitle: string;
      radius: number;
      baseAngle: number;
      speed: number;
      baseY: number;
      bobPhase: number;
      scaleCurrent: number;
    }

    const orbitNodes: OrbitNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const disposableTextures: THREE.Texture[] = [];

    const createMedallionNode = (
      kind: 'friend' | 'community',
      id: string,
      title: string,
      subtitle: string,
      imageUrl: string | undefined,
      radius: number,
      baseAngle: number,
      speed: number,
      baseY: number,
      idx: number
    ) => {
      const nodeGroup = new THREE.Group();

      // Part 1: Beveled Metallic Coin Chassis
      const bodyGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.12, 32);
      bodyGeo.rotateX(Math.PI / 2);
      const bodyMesh = new THREE.Mesh(bodyGeo, metalMat);
      bodyMesh.castShadow = !isSoftwareGl;
      nodeGroup.add(bodyMesh);

      // Part 2: Raised Rim Torus
      const rimGeo = new THREE.TorusGeometry(0.52, 0.05, 14, 36);
      const rimColor = kind === 'friend' ? palette.accentHex : palette.secondaryHex;
      const rimMat = new THREE.MeshPhysicalMaterial({
        color: rimColor,
        emissive: rimColor,
        emissiveIntensity: 0.25,
        metalness: 0.85,
        roughness: 0.22,
        clearcoat: 0.7,
      });
      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      nodeGroup.add(rimMesh);

      // Part 3: Portrait / Logo Face (Front & Back)
      const faceTex = createMedallionFaceTexture(title, imageUrl, rimColor, maxAnisotropy);
      disposableTextures.push(faceTex);

      const faceGeo = new THREE.CircleGeometry(0.47, 32);
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.28,
        metalness: 0.1,
      });
      const frontFace = new THREE.Mesh(faceGeo, faceMat);
      frontFace.position.z = 0.066;
      nodeGroup.add(frontFace);

      const backFace = new THREE.Mesh(faceGeo, faceMat);
      backFace.rotation.y = Math.PI;
      backFace.position.z = -0.066;
      nodeGroup.add(backFace);

      // Part 4: Outer Halo Ring
      const haloGeo = new THREE.TorusGeometry(0.66, 0.018, 10, 40);
      const haloMesh = new THREE.Mesh(haloGeo, crystalMat);
      nodeGroup.add(haloMesh);

      // Invisible Proxy Sphere for High-Performance Raycasting (Layer 1)
      const hitGeo = new THREE.SphereGeometry(0.74, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.layers.set(1);
      hitMesh.userData = { nodeIndex: orbitNodes.length };
      nodeGroup.add(hitMesh);

      scene.add(nodeGroup);
      hitMeshes.push(hitMesh);

      orbitNodes.push({
        group: nodeGroup,
        hitMesh,
        kind,
        id,
        title,
        subtitle,
        radius,
        baseAngle,
        speed,
        baseY,
        bobPhase: idx * 0.9,
        scaleCurrent: 1,
      });
    };

    friendsSnapshot.forEach((friend, i) => {
      const angle = (i / Math.max(friendsSnapshot.length, 1)) * Math.PI * 2;
      createMedallionNode(
        'friend',
        friend.id,
        friend.name,
        `${friend.city} • ${friend.vibeOfTheDay?.label || 'Online'}`,
        friend.avatar,
        3.8,
        angle,
        0.22,
        1.75 + (i % 2) * 0.55,
        i
      );
    });

    communitiesSnapshot.forEach((comm, i) => {
      const angle = (i / Math.max(communitiesSnapshot.length, 1)) * Math.PI * 2 + 0.4;
      createMedallionNode(
        'community',
        comm.id,
        comm.name,
        `${comm.membersCount.toLocaleString('pt-BR')} membros • ${comm.category}`,
        comm.logo,
        5.6,
        angle,
        -0.15,
        2.35 + (i % 2) * 0.65,
        i + 10
      );
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster setup on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let hoveredIndex = -1;
    let lastRaycastAt = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    };

    const performRaycast = () => {
      raycaster.setFromCamera(pointer, camera);
      const visibleHits = hitMeshes.filter((m) => m.parent?.visible);
      const intersects = raycaster.intersectObjects(visibleHits, false);
      if (intersects.length > 0) {
        const idx = intersects[0].object.userData.nodeIndex as number;
        return idx;
      }
      return -1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastAt < 45) return;
      lastRaycastAt = now;

      updatePointer(e.clientX, e.clientY);
      const idx = performRaycast();
      hoveredIndex = idx;

      if (idx >= 0 && orbitNodes[idx]) {
        const node = orbitNodes[idx];
        const rect = canvas.getBoundingClientRect();
        canvas.style.cursor = 'pointer';
        setHoveredNode({
          kind: node.kind,
          id: node.id,
          title: node.title,
          subtitle: node.subtitle,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        canvas.style.cursor = 'grab';
        setHoveredNode(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // Was a drag/orbit, not a click

      updatePointer(e.clientX, e.clientY);
      const idx = performRaycast();
      if (idx >= 0 && orbitNodes[idx]) {
        const node = orbitNodes[idx];
        if (node.kind === 'friend') {
          onSelectFriendRef.current(node.id);
        } else {
          onSelectCommunityRef.current(node.id);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredIndex = -1;
      setHoveredNode(null);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp container dimensions
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 240);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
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

    function tick() {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Theme Color Transitions
      const p = TEXTURE_THEME_CONFIGS[themeRef.current];
      const lerpAlpha = 1 - Math.exp(-4.0 * dt);

      _targetColorA.setHex(p.bgHex);
      _targetColorB.setHex(p.terrainHex);
      _targetColorC.setHex(p.accentHex);
      _targetColorD.setHex(p.metalHex);

      (scene.background as THREE.Color).lerp(_targetColorA, lerpAlpha);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetColorA, lerpAlpha);
      }
      floorMat.color.lerp(_targetColorB, lerpAlpha);
      stoneMat.color.lerp(_targetColorB, lerpAlpha);
      metalMat.color.lerp(_targetColorD, lerpAlpha);
      vEmblemMat.color.lerp(_targetColorC, lerpAlpha);
      _targetColorC.setHex(p.secondaryHex);
      vEmblemMat.emissive.lerp(_targetColorC, lerpAlpha);
      _targetColorC.setHex(p.crystalHex);
      crystalMat.color.lerp(_targetColorC, lerpAlpha);
      crystalMat.emissive.lerp(_targetColorC, lerpAlpha);

      // Smooth Damped Camera Preset Transition
      if (presetTriggerRef.current.active) {
        const goal = CAMERA_PRESETS[presetTriggerRef.current.preset];
        _camGoal.set(...goal.pos);
        _targetGoal.set(...goal.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, dt);
        if (camera.position.distanceTo(_camGoal) < 0.04) {
          presetTriggerRef.current.active = false;
        }
      }

      controls.update();

      // Animate Hero Emblem
      vEmblemMesh.rotation.y = Math.sin(elapsed * 0.55) * 0.35 + elapsed * 0.25;
      coreMesh.rotation.y -= dt * 1.1;
      coreMesh.position.y = 2.95 + Math.sin(elapsed * 2.0) * 0.08;
      gyroA.rotation.x += dt * 0.4;
      gyroA.rotation.y += dt * 0.25;
      gyroB.rotation.z -= dt * 0.35;
      gyroC.rotation.y -= dt * 0.45;

      // Animate Orbiting Friend & Community Medallions
      const activeFilter = filterRef.current;
      for (let i = 0; i < orbitNodes.length; i++) {
        const node = orbitNodes[i];
        const isVisible =
          activeFilter === 'all' ||
          (activeFilter === 'friends' && node.kind === 'friend') ||
          (activeFilter === 'communities' && node.kind === 'community');

        node.group.visible = isVisible;
        if (!isVisible) continue;

        const angle = node.baseAngle + elapsed * node.speed;
        node.group.position.x = Math.cos(angle) * node.radius;
        node.group.position.z = Math.sin(angle) * node.radius;
        node.group.position.y = node.baseY + Math.sin(elapsed * 1.5 + node.bobPhase) * 0.16;

        // Smoothly face camera
        node.group.lookAt(camera.position.x, node.group.position.y, camera.position.z);

        const targetScale = hoveredIndex === i ? 1.24 : 1.0;
        node.scaleCurrent = THREE.MathUtils.damp(node.scaleCurrent, targetScale, 8.5, dt);
        node.group.scale.setScalar(node.scaleCurrent);
      }

      renderer.render(scene, camera);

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
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();

      wovenTex.map.dispose();
      wovenTex.bumpMap.dispose();
      metalTex.map.dispose();
      metalTex.roughnessMap.dispose();
      stoneTex.map.dispose();
      stoneTex.bumpMap.dispose();
      shadowTex.dispose();
      disposableTextures.forEach((t) => t.dispose());
      envRT.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const currentPalette = TEXTURE_THEME_CONFIGS[textureTheme];

  return (
    <div
      className={`relative w-full overflow-hidden border border-amber-400/25 shadow-2xl ${
        mode === 'fullscreen'
          ? 'h-[calc(100vh-110px)] min-h-[520px] rounded-3xl'
          : 'h-[340px] sm:h-[390px] rounded-3xl'
      }`}
      style={{ backgroundColor: `#${currentPalette.bgHex.toString(16).padStart(6, '0')}` }}
    >
      {/* Isolated WebGL Mount Container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-purple-950 via-slate-900 to-amber-950">
          <Sparkles className="w-10 h-10 text-amber-400 mb-3" />
          <h3 className="text-lg font-extrabold">Palco 3D Vibe Clube</h3>
          <p className="text-sm text-slate-300 max-w-md mt-1">
            Ative a aceleração de hardware no navegador para explorar o universo 3D interativo.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Title Badge (Static, No Pulsating Dots, No Backdrop Filter) */}
      <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none flex items-center gap-2.5 bg-[#120d1f]/90 border border-amber-300/25 rounded-2xl px-3.5 py-2 shadow-lg">
        <div
          className="w-3 h-3 rounded-sm shrink-0 border border-white/30"
          style={{ background: currentPalette.swatchGradient }}
        />
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-black text-white tracking-tight whitespace-nowrap">
            Galáxia Social 3D
          </div>
          <div className="text-[11px] text-amber-200/85 font-medium whitespace-nowrap">
            {currentPalette.label} · Arraste e clique nos medalhões
          </div>
        </div>
      </div>

      {/* Top-Right Fullscreen / Expand Toggle */}
      {onToggleFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="absolute top-3.5 right-3.5 z-10 px-3 py-2 bg-[#120d1f]/90 hover:bg-[#1e1633] text-amber-100 border border-amber-300/30 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          title={mode === 'fullscreen' ? 'Voltar ao Feed' : 'Expandir Mundo 3D'}
        >
          {mode === 'fullscreen' ? (
            <>
              <Minimize2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Voltar ao Feed</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Tela Cheia 3D</span>
            </>
          )}
        </button>
      )}

      {/* Raycast Hover Floating Tooltip */}
      {hoveredNode && (
        <div
          className="absolute z-20 pointer-events-none bg-[#120d1f]/95 border border-amber-300/40 rounded-xl px-3 py-2 shadow-xl max-w-[220px]"
          style={{
            left: `${Math.min(Math.max(hoveredNode.x + 14, 12), 480)}px`,
            top: `${Math.max(hoveredNode.y - 54, 56)}px`,
          }}
        >
          <div className="text-[10px] font-bold text-amber-300 uppercase tracking-wide">
            {hoveredNode.kind === 'friend' ? 'Amigo no Clube' : 'Comunidade 3D'}
          </div>
          <div className="text-xs font-black text-white truncate">{hoveredNode.title}</div>
          <div className="text-[11px] text-slate-300 truncate">{hoveredNode.subtitle}</div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero Side Clutter, Zero Backdrop Filter) */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-10 transition-transform duration-300 ease-out w-[94%] max-w-[760px] ${
          controlsCollapsed ? 'bottom-0 translate-y-[calc(100%-34px)]' : 'bottom-3 translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setControlsCollapsed((v) => !v)}
            className="px-3.5 py-1 bg-[#161026]/95 hover:bg-[#22193a] text-amber-100 border border-b-0 border-amber-300/30 rounded-t-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-md whitespace-nowrap"
          >
            {controlsCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-amber-300" />
                <span>Mostrar Controles 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
                <span>Ocultar Controles</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-[#120d1f]/95 border border-amber-300/25 rounded-2xl px-3 py-2.5 shadow-2xl flex flex-wrap items-center justify-between gap-2.5 text-xs">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setNodeFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors whitespace-nowrap ${
                nodeFilter === 'all'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setNodeFilter('friends')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors flex items-center gap-1 whitespace-nowrap ${
                nodeFilter === 'friends'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-3 h-3" />
              <span>Amigos</span>
            </button>
            <button
              type="button"
              onClick={() => setNodeFilter('communities')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer transition-colors flex items-center gap-1 whitespace-nowrap ${
                nodeFilter === 'communities'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>Clubes</span>
            </button>
          </div>

          {/* Camera Presets */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            <Camera className="w-3.5 h-3.5 text-amber-300 ml-1 mr-0.5 shrink-0" />
            {(['orbit', 'emblem', 'aerial'] as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-2 py-1 rounded-lg font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  cameraPreset === preset
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {preset === 'orbit' ? 'Órbita' : preset === 'emblem' ? 'Emblema' : 'Aérea'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSelectPreset('orbit')}
              className="p-1 text-slate-300 hover:text-amber-300 cursor-pointer"
              title="Resetar câmera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3D Material & Tactile Texture Swatches */}
          <div className="flex items-center gap-1.5">
            {(Object.keys(TEXTURE_THEME_CONFIGS) as TextureStudioTheme[]).map((key) => {
              const cfg = TEXTURE_THEME_CONFIGS[key];
              const isSelected = textureTheme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTextureTheme(key)}
                  title={`${cfg.label} — ${cfg.subtitle}`}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform border-2 ${
                    isSelected
                      ? 'border-amber-300 scale-110 shadow-md'
                      : 'border-white/30 hover:scale-105'
                  }`}
                  style={{ background: cfg.swatchGradient }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
