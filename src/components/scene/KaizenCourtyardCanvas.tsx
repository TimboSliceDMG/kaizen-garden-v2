import { ContactShadows, Environment, Html, Lightformer } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '../../data/constants';
import type { CameraPresetId, RelicId } from '../../types/kaizen';
import { BonsaiTree3D } from './BonsaiTree3D';
import { CameraRig } from './CameraRig';
import { CourtyardBackdrop } from './CourtyardBackdrop';
import { CourtyardEnvironment } from './CourtyardEnvironment';
import { CourtyardRelics3D } from './CourtyardRelics3D';
import { createCourtyardTextures } from './courtyardTextures';

interface KaizenCourtyardCanvasProps {
  stageLevel: number;
  sandPattern: number;
  isDark: boolean;
  unlockedRelics: Partial<Record<RelicId, boolean>>;
  waterBurstTick: number;
  activePreset: CameraPresetId;
  transitionTick: number;
  onSelectPreset: (preset: CameraPresetId) => void;
  onWaterBonsai: () => void;
  onRakeSand: () => void;
  onFocusRelic: (preset: CameraPresetId, label: string) => void;
}

function SceneLoader() {
  return (
    <Html center>
      <div
        className="rounded-full px-4 py-2 text-xs font-semibold shadow-lg"
        style={{
          background: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
        }}
      >
        Cultivating Kyoto Courtyard...
      </div>
    </Html>
  );
}

export function KaizenCourtyardCanvas({
  stageLevel,
  sandPattern,
  isDark,
  unlockedRelics,
  waterBurstTick,
  activePreset,
  transitionTick,
  onSelectPreset,
  onWaterBonsai,
  onRakeSand,
  onFocusRelic,
}: KaizenCourtyardCanvasProps) {
  const fogColor = isDark ? '#14263b' : '#e2eee7';

  const textures = useMemo(() => createCourtyardTextures(isDark), [isDark]);

  useEffect(() => {
    return () => {
      textures.stoneMap.dispose();
      textures.woodMap.dispose();
      textures.bambooMap.dispose();
      textures.ceramicMap.dispose();
    };
  }, [textures]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border"
      style={{
        height: 'clamp(280px, 44vw, 420px)',
        borderColor: 'var(--border)',
        background: fogColor,
      }}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: [0.4, 3.8, 7.6], fov: 40, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDark ? 1.05 : 1.02,
        }}
      >
        <fog attach="fog" args={[fogColor, 13, 30]} />

        <ambientLight intensity={isDark ? 0.34 : 0.62} color={isDark ? '#8ab4e0' : '#f4faf6'} />
        <hemisphereLight
          intensity={isDark ? 0.48 : 0.72}
          color={isDark ? '#7ea8e8' : '#eaf5ef'}
          groundColor={isDark ? '#152433' : '#8da394'}
        />
        <directionalLight
          castShadow
          position={isDark ? [-4.5, 6.5, 4.5] : [6.0, 8.5, 5.2]}
          intensity={isDark ? 1.0 : 1.85}
          color={isDark ? '#c5daf8' : '#fff3db'}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-bias={-0.0004}
        />
        {/* Subtle Rim Fill Light */}
        <directionalLight
          position={[-5.5, 3.2, -5.5]}
          intensity={isDark ? 0.45 : 0.35}
          color={isDark ? '#4ad295' : '#d5eadf'}
        />

        <Suspense fallback={<SceneLoader />}>
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={isDark ? 0.9 : 1.8}
              color={isDark ? '#8ab4e0' : '#fff7e6'}
              position={[0, 6, 3]}
              rotation={[Math.PI / 2.6, 0, 0]}
              scale={[10, 4, 1]}
            />
            <Lightformer
              form="ring"
              intensity={isDark ? 0.7 : 1.1}
              color={isDark ? '#4ad295' : '#d5eadf'}
              position={[-6, 3, -4]}
              rotation={[0, Math.PI / 3, 0]}
              scale={4}
            />
          </Environment>
          <ContactShadows
            position={[0, 0.008, 0]}
            opacity={isDark ? 0.45 : 0.3}
            scale={10.5}
            blur={2.2}
            far={4}
            resolution={512}
            frames={1}
            color={isDark ? '#07111c' : '#24382c'}
          />
          <CourtyardBackdrop isDark={isDark} />
          <CourtyardEnvironment
            sandPattern={sandPattern}
            isDark={isDark}
            waterBurstTick={waterBurstTick}
            textures={textures}
            onRakeSand={onRakeSand}
          />
          <BonsaiTree3D
            stageLevel={stageLevel}
            isDark={isDark}
            waterBurstTick={waterBurstTick}
            textures={textures}
            onWater={onWaterBonsai}
          />
          <CourtyardRelics3D
            unlockedRelics={unlockedRelics}
            stageLevel={stageLevel}
            isDark={isDark}
            onFocusRelic={onFocusRelic}
          />
          <CameraRig presetId={activePreset} transitionTick={transitionTick} />
        </Suspense>
      </Canvas>

      {/* Camera Preset Pills Overlay */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap gap-1.5">
          {CAMERA_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition"
                style={{
                  background: active ? 'var(--primary)' : 'var(--header-bg)',
                  color: active ? (isDark ? '#0d1520' : '#ffffff') : 'var(--text)',
                  border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <span
          className="hidden rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md sm:inline-block"
          style={{
            background: 'var(--header-bg)',
            color: 'var(--text-muted)',
            border: '1px solid var(--border)',
          }}
        >
          Drag to orbit · Scroll to zoom · Click Bonsai / Sand
        </span>
      </div>
    </div>
  );
}
