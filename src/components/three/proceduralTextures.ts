import * as THREE from 'three';
import { TextureStudioTheme } from '../../types';

export interface Theme3DPalette {
  id: TextureStudioTheme;
  label: string;
  subtitle: string;
  bgHex: number;
  fogHex: number;
  terrainHex: number;
  terrainEmissiveHex: number;
  accentHex: number;
  secondaryHex: number;
  metalHex: number;
  metalStreakHex: number;
  crystalHex: number;
  keyLightHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  swatchGradient: string;
}

export const TEXTURE_THEME_CONFIGS: Record<TextureStudioTheme, Theme3DPalette> = {
  velvet_gold: {
    id: 'velvet_gold',
    label: 'Azul Ciano & Amarelo',
    subtitle: 'Azul profundo, ciano luminoso e detalhes amarelos',
    bgHex: 0x080d16,
    fogHex: 0x080d16,
    terrainHex: 0x101a2a,
    terrainEmissiveHex: 0x07518d,
    accentHex: 0x20dfff,
    secondaryHex: 0xffd928,
    metalHex: 0x087dce,
    metalStreakHex: 0xffffff,
    crystalHex: 0x20dfff,
    keyLightHex: 0xeafaff,
    hemiSkyHex: 0x75edff,
    hemiGroundHex: 0x080d16,
    swatchGradient: 'linear-gradient(135deg, #080d16 0%, #087dce 55%, #20dfff 82%, #ffd928 100%)',
  },
  mineral_copper: {
    id: 'mineral_copper',
    label: 'Pedra & Cobre',
    subtitle: 'Travertino mineral e cobre polido',
    bgHex: 0x160f0d,
    fogHex: 0x160f0d,
    terrainHex: 0x281c17,
    terrainEmissiveHex: 0x311912,
    accentHex: 0xea580c,
    secondaryHex: 0xf59e0b,
    metalHex: 0xc86d44,
    metalStreakHex: 0xf4b692,
    crystalHex: 0xf97316,
    keyLightHex: 0xffd7ba,
    hemiSkyHex: 0xfed7aa,
    hemiGroundHex: 0x221510,
    swatchGradient: 'linear-gradient(135deg, #431407 0%, #c2410c 50%, #fbbf24 100%)',
  },
  cyber_carbon: {
    id: 'cyber_carbon',
    label: 'Carbono & Aurora',
    subtitle: 'Fibra trançada e prisma violeta',
    bgHex: 0x070b14,
    fogHex: 0x070b14,
    terrainHex: 0x0f172a,
    terrainEmissiveHex: 0x13203d,
    accentHex: 0x38bdf8,
    secondaryHex: 0xc084fc,
    metalHex: 0x94a3b8,
    metalStreakHex: 0xe2e8f0,
    crystalHex: 0x0ea5e9,
    keyLightHex: 0xe0f2fe,
    hemiSkyHex: 0x7dd3fc,
    hemiGroundHex: 0x090f1d,
    swatchGradient: 'linear-gradient(135deg, #0f172a 0%, #0284c7 50%, #a855f7 100%)',
  },
  crystal_porcelain: {
    id: 'crystal_porcelain',
    label: 'Cristal & Jade',
    subtitle: 'Porcelana esmaltada e jade mineral',
    bgHex: 0x0a1718,
    fogHex: 0x0a1718,
    terrainHex: 0x122628,
    terrainEmissiveHex: 0x102e2d,
    accentHex: 0x10b981,
    secondaryHex: 0xf472b6,
    metalHex: 0xe2e8f0,
    metalStreakHex: 0xffffff,
    crystalHex: 0x2dd4bf,
    keyLightHex: 0xecfdf5,
    hemiSkyHex: 0x99f6e4,
    hemiGroundHex: 0x0c1f1e,
    swatchGradient: 'linear-gradient(135deg, #064e3b 0%, #14b8a6 50%, #f472b6 100%)',
  },
};

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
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

export function createWovenFabricTextures(
  baseHex: number,
  accentHex: number,
  maxAnisotropy: number,
  repeat = 10
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const baseColor = new THREE.Color(baseHex);
  const accentColor = new THREE.Color(accentHex);

  cCtx.fillStyle = `#${baseColor.getHexString()}`;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Tactile diagonal twill weave + organic fiber grain
  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const parity = ((x / step) + (y / step)) % 2 === 0;
      const shade = parity ? 0.14 : -0.06;
      const c = baseColor.clone().lerp(accentColor, parity ? 0.12 : 0.03);
      c.offsetHSL(0, 0, shade * 0.25);

      cCtx.fillStyle = `#${c.getHexString()}`;
      cCtx.fillRect(x, y, step - 1, step - 1);

      // Thread highlight in bump map
      const grad = bCtx.createLinearGradient(x, y, x + step, y + step);
      if (parity) {
        grad.addColorStop(0, '#c8c8c8');
        grad.addColorStop(0.5, '#f0f0f0');
        grad.addColorStop(1, '#585858');
      } else {
        grad.addColorStop(0, '#626262');
        grad.addColorStop(0.5, '#a8a8a8');
        grad.addColorStop(1, '#444444');
      }
      bCtx.fillStyle = grad;
      bCtx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  // Subtle fine mineral speckles for organic depth
  for (let i = 0; i < 900; i++) {
    const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = Math.abs(rx) * size;
    const py = Math.abs(ry) * size;
    cCtx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    cCtx.fillRect(px, py, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)';
    bCtx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createBrushedMetalTextures(
  baseHex: number,
  streakHex: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const streak = new THREE.Color(streakHex);

  cCtx.fillStyle = `#${base.getHexString()}`;
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const n = Math.abs(Math.sin(y * 19.31) * 43758.5453) % 1;
    const mixed = base.clone().lerp(streak, n * 0.45);
    cCtx.fillStyle = `#${mixed.getHexString()}`;
    cCtx.fillRect(0, y, size, 1);

    const rv = Math.floor(42 + n * 75);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

export function createMineralStoneTextures(
  baseHex: number,
  veinHex: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const vein = new THREE.Color(veinHex);

  cCtx.fillStyle = `#${base.getHexString()}`;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Flowing mineral veins
  for (let v = 0; v < 14; v++) {
    cCtx.beginPath();
    bCtx.beginPath();
    let y = (v / 14) * size;
    cCtx.moveTo(0, y);
    bCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin(x * 0.04 + v * 1.7) * 14 + Math.cos(x * 0.09 - v) * 6;
      cCtx.lineTo(x, y + wave);
      bCtx.lineTo(x, y + wave);
    }
    cCtx.strokeStyle = `rgba(${Math.round(vein.r * 255)}, ${Math.round(vein.g * 255)}, ${Math.round(vein.b * 255)}, 0.24)`;
    cCtx.lineWidth = 1.5 + (v % 3);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(230,230,230,0.22)';
    bCtx.lineWidth = 2;
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createMedallionFaceTexture(
  label: string,
  imageUrl: string | undefined,
  accentHex: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const accent = new THREE.Color(accentHex);

  const drawFallbackBadge = () => {
    const grad = ctx.createRadialGradient(size * 0.35, size * 0.3, 18, size * 0.5, size * 0.5, size * 0.55);
    grad.addColorStop(0, `#${accent.clone().offsetHSL(0, 0, 0.16).getHexString()}`);
    grad.addColorStop(0.65, `#${accent.getHexString()}`);
    grad.addColorStop(1, '#181028');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric engraved rings
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    const initial = (label || 'V').trim().charAt(0).toUpperCase();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 104px Outfit, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initial, size / 2, size / 2 + 4);
  };

  drawFallbackBadge();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  if (imageUrl && !imageUrl.startsWith('blob:')) {
    const img = new Image();
    if (!imageUrl.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      try {
        ctx.clearRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
        ctx.clip();

        // Cover-fit image inside circle
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);

        // Specular bevel highlight on glass face
        const sheen = ctx.createLinearGradient(0, 0, size, size);
        sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
        sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, size, size);
        ctx.restore();

        // Engraved rim ring
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
        ctx.stroke();

        texture.needsUpdate = true;
      } catch {
        // Keep clean monogram fallback if tainted canvas occurs
      }
    };
    img.onerror = () => {
      // Keep clean monogram fallback
    };
    img.src = imageUrl;
  }

  return texture;
}
