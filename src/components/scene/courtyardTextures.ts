import * as THREE from 'three';

function makeSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface CourtyardMaterialTextures {
  stoneMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  bambooMap: THREE.CanvasTexture;
  ceramicMap: THREE.CanvasTexture;
}

export function createCourtyardTextures(isDark: boolean): CourtyardMaterialTextures {
  const rand = makeSeededRand(isDark ? 9103 : 4207);

  // 1. Weathered Kyoto Granite Stone
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sCtx = stoneCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = isDark ? '#2a3c4f' : '#9eb0a7';
    sCtx.fillRect(0, 0, 512, 512);

    // Mottled stone patches
    for (let i = 0; i < 160; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 14 + rand() * 44;
      const tone = rand();
      sCtx.fillStyle =
        tone > 0.65
          ? isDark
            ? 'rgba(130, 175, 195, 0.05)'
            : 'rgba(245, 250, 246, 0.09)'
          : tone > 0.25
            ? isDark
              ? 'rgba(12, 20, 30, 0.14)'
              : 'rgba(46, 66, 58, 0.08)'
            : isDark
              ? 'rgba(42, 110, 82, 0.09)'
              : 'rgba(72, 125, 92, 0.09)';
      sCtx.beginPath();
      sCtx.arc(x, y, r, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Fine granite mineral speckles
    for (let i = 0; i < 5500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const size = 1 + rand() * 2;
      sCtx.fillStyle =
        rand() > 0.5
          ? isDark
            ? 'rgba(220, 235, 245, 0.07)'
            : 'rgba(255, 255, 255, 0.16)'
          : isDark
            ? 'rgba(8, 14, 22, 0.22)'
            : 'rgba(35, 48, 42, 0.14)';
      sCtx.fillRect(x, y, size, size);
    }
  }

  // 2. Warm Carved Cedar Wood Grain
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wCtx = woodCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = isDark ? '#3d2a1f' : '#583d2c';
    wCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 6;
      wCtx.strokeStyle =
        rand() > 0.5 ? 'rgba(255, 220, 185, 0.07)' : 'rgba(22, 12, 6, 0.18)';
      wCtx.lineWidth = 1 + rand() * 2;
      wCtx.beginPath();
      wCtx.moveTo(0, y);
      wCtx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
      wCtx.stroke();
    }
  }

  // 3. Organic Bamboo Culm Striations
  const bambooCanvas = document.createElement('canvas');
  bambooCanvas.width = 256;
  bambooCanvas.height = 512;
  const bCtx = bambooCanvas.getContext('2d');
  if (bCtx) {
    const grad = bCtx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, isDark ? '#1c4a3c' : '#3d6f52');
    grad.addColorStop(0.5, isDark ? '#2a6955' : '#5e9674');
    grad.addColorStop(1, isDark ? '#1c4a3c' : '#3d6f52');
    bCtx.fillStyle = grad;
    bCtx.fillRect(0, 0, 256, 512);

    for (let x = 0; x < 256; x += 3) {
      bCtx.fillStyle =
        rand() > 0.5 ? 'rgba(255, 255, 230, 0.05)' : 'rgba(10, 30, 20, 0.12)';
      bCtx.fillRect(x, 0, 1.5, 512);
    }
    // Subtle horizontal node bands
    for (const ny of [128, 256, 384]) {
      bCtx.fillStyle = 'rgba(15, 35, 24, 0.35)';
      bCtx.fillRect(0, ny - 3, 256, 6);
      bCtx.fillStyle = 'rgba(220, 245, 215, 0.14)';
      bCtx.fillRect(0, ny + 3, 256, 3);
    }
  }

  // 4. Kyoto Indigo Kiln-Glazed Porcelain
  const ceramicCanvas = document.createElement('canvas');
  ceramicCanvas.width = 512;
  ceramicCanvas.height = 512;
  const cCtx = ceramicCanvas.getContext('2d');
  if (cCtx) {
    const grad = cCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#365e96');
    grad.addColorStop(0.5, '#274675');
    grad.addColorStop(1, '#1b3154');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);

    // Kiln glaze speckles & subtle vertical drip sheen
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      cCtx.fillStyle =
        rand() > 0.5 ? 'rgba(190, 220, 255, 0.09)' : 'rgba(10, 20, 42, 0.16)';
      cCtx.fillRect(x, y, 1.5, 1.5);
    }
    for (let i = 0; i < 36; i++) {
      const x = rand() * 512;
      const h = 40 + rand() * 140;
      cCtx.fillStyle = 'rgba(155, 198, 242, 0.07)';
      cCtx.fillRect(x, 0, 3 + rand() * 5, h);
    }
  }

  return {
    stoneMap: finalizeTexture(stoneCanvas, 2, 2),
    woodMap: finalizeTexture(woodCanvas, 1, 1),
    bambooMap: finalizeTexture(bambooCanvas, 1, 1),
    ceramicMap: finalizeTexture(ceramicCanvas, 1, 1),
  };
}
