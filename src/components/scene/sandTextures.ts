import * as THREE from 'three';

export interface SandTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createSandTextures(patternIndex: number, isDark: boolean): SandTextureSet {
  const size = 1024;
  const rand = makeSeededRand(patternIndex * 1009 + (isDark ? 77 : 13));

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && bCtx && rCtx) {
    // Base Shirakawa granite gravel tone with subtle radial warmth/depth
    const baseGrad = cCtx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.72,
    );
    if (isDark) {
      baseGrad.addColorStop(0, '#22364c');
      baseGrad.addColorStop(0.65, '#192a3b');
      baseGrad.addColorStop(1, '#12202e');
    } else {
      baseGrad.addColorStop(0, '#e6eee9');
      baseGrad.addColorStop(0.65, '#d8e3dc');
      baseGrad.addColorStop(1, '#c6d4cc');
    }
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    rCtx.fillStyle = '#e0e0e0';
    rCtx.fillRect(0, 0, size, size);

    // Rich multi-tone Kyoto Shirakawa gravel flecks (quartz, mica, slate)
    for (let i = 0; i < 24000; i++) {
      const gx = rand() * size;
      const gy = rand() * size;
      const gSize = 1 + rand() * 2.2;
      const pick = rand();

      if (pick > 0.62) {
        cCtx.fillStyle = isDark
          ? 'rgba(180, 215, 235, 0.07)'
          : 'rgba(255, 255, 252, 0.34)';
        rCtx.fillStyle = '#b4b4b4';
      } else if (pick > 0.25) {
        cCtx.fillStyle = isDark
          ? 'rgba(9, 15, 24, 0.24)'
          : 'rgba(55, 72, 65, 0.13)';
        rCtx.fillStyle = '#f2f2f2';
      } else {
        // Warm mineral / moss-slate grain
        cCtx.fillStyle = isDark
          ? 'rgba(74, 145, 130, 0.06)'
          : 'rgba(148, 140, 124, 0.14)';
        rCtx.fillStyle = '#d4d4d4';
      }
      cCtx.fillRect(gx, gy, gSize, gSize);
      if (i % 3 === 0) {
        rCtx.fillRect(gx, gy, gSize, gSize);
        bCtx.fillStyle = pick > 0.5 ? '#969696' : '#6c6c6c';
        bCtx.fillRect(gx, gy, gSize, gSize);
      }
    }

    const ridgeLight = isDark ? 'rgba(84, 128, 166, 0.42)' : 'rgba(252, 255, 253, 0.72)';
    const ridgeDark = isDark ? 'rgba(8, 14, 22, 0.65)' : 'rgba(122, 142, 133, 0.58)';
    const pat = ((patternIndex % 3) + 3) % 3;

    const strokeBoth = (
      drawPath: (ctx: CanvasRenderingContext2D) => void,
      width: number,
    ) => {
      // Deep trough shadow
      cCtx.save();
      cCtx.beginPath();
      drawPath(cCtx);
      cCtx.strokeStyle = ridgeDark;
      cCtx.lineWidth = width;
      cCtx.stroke();
      cCtx.restore();

      // Sunlit crest highlight
      cCtx.save();
      cCtx.translate(0, -width * 0.48);
      cCtx.beginPath();
      drawPath(cCtx);
      cCtx.strokeStyle = ridgeLight;
      cCtx.lineWidth = width * 0.68;
      cCtx.stroke();
      cCtx.restore();

      // Matching bump trough & ridge
      bCtx.save();
      bCtx.beginPath();
      drawPath(bCtx);
      bCtx.strokeStyle = '#282828';
      bCtx.lineWidth = width;
      bCtx.stroke();
      bCtx.restore();

      bCtx.save();
      bCtx.translate(0, -width * 0.48);
      bCtx.beginPath();
      drawPath(bCtx);
      bCtx.strokeStyle = '#eaeaea';
      bCtx.lineWidth = width * 0.74;
      bCtx.stroke();
      bCtx.restore();
    };

    if (pat === 0) {
      // Concentric Zen ripples around the Bonsai
      for (let r = 98; r < size * 0.68; r += 38) {
        strokeBoth((ctx) => {
          ctx.ellipse(size / 2, size / 2, r, r * 0.84, 0, 0, Math.PI * 2);
        }, 10);
      }
    } else if (pat === 1) {
      // Flowing horizontal water-wave rake
      for (let y = 28; y < size; y += 38) {
        strokeBoth((ctx) => {
          ctx.moveTo(0, y);
          for (let x = 0; x <= size; x += 24) {
            ctx.lineTo(x, y + Math.sin((x / size) * Math.PI * 4) * 18);
          }
        }, 10);
      }
    } else {
      // Kyoto interlocking spiral & wave garden
      for (let y = 32; y < size; y += 44) {
        strokeBoth((ctx) => {
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(size * 0.28, y - 36, size * 0.36, y + 40, size * 0.5, y);
          ctx.bezierCurveTo(size * 0.64, y - 40, size * 0.72, y + 36, size, y);
        }, 10);
      }
      strokeBoth((ctx) => {
        ctx.arc(size / 2, size / 2, 138, 0, Math.PI * 2);
      }, 9);
      strokeBoth((ctx) => {
        ctx.arc(size / 2, size / 2, 176, 0, Math.PI * 2);
      }, 9);
    }

    // Soft ambient occlusion vignette around courtyard stone curb edges
    const edge = cCtx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.34,
      size / 2,
      size / 2,
      size * 0.74,
    );
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, isDark ? 'rgba(4,10,18,0.45)' : 'rgba(26,44,36,0.18)');
    cCtx.fillStyle = edge;
    cCtx.fillRect(0, 0, size, size);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.needsUpdate = true;

  return { map, bumpMap, roughnessMap };
}
