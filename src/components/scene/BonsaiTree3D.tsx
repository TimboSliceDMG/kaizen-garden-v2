import { useGSAP } from '@gsap/react';
import { useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CourtyardMaterialTextures } from './courtyardTextures';

interface BonsaiTree3DProps {
  stageLevel: number;
  isDark: boolean;
  waterBurstTick: number;
  textures: CourtyardMaterialTextures;
  onWater: () => void;
}

interface CanopyPad {
  pos: [number, number, number];
  scale: [number, number, number];
  shade: 'dark' | 'mid' | 'hi';
}

function makeBranchGeometry(points: [number, number, number][], radius: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 20, radius, 10, false);
}

export function BonsaiTree3D({
  stageLevel,
  isDark,
  waterBurstTick,
  textures,
  onWater,
}: BonsaiTree3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const canopyRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);

  useCursor(hovered);

  const barkMain = isDark ? '#5a3f31' : '#654635';
  const leafColors = useMemo(
    () => ({
      dark: isDark ? '#1e6b52' : '#21513c',
      mid: isDark ? '#2ea178' : '#2d6a4f',
      hi: isDark ? '#4ad295' : '#52b788',
    }),
    [isDark],
  );

  // Subtle GSAP bounce when watered or evolving
  useGSAP(
    () => {
      if (!rootRef.current || waterBurstTick === 0) return;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;
      gsap.fromTo(
        rootRef.current.scale,
        { x: 1, y: 1, z: 1 },
        {
          x: 1.045,
          y: 1.07,
          z: 1.045,
          duration: 0.22,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        },
      );
    },
    { dependencies: [waterBurstTick, stageLevel] },
  );

  // Smooth hover scale transition
  useGSAP(
    () => {
      if (!rootRef.current) return;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = hovered ? 1.04 : 1;
      if (reducedMotion) {
        rootRef.current.scale.set(target, target, target);
        return;
      }
      gsap.to(rootRef.current.scale, {
        x: target,
        y: target,
        z: target,
        duration: 0.25,
        ease: 'power2.out',
      });
    },
    { dependencies: [hovered] },
  );

  const branchGeometries = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    if (stageLevel === 2) {
      geos.push(
        makeBranchGeometry(
          [
            [0, 0.48, 0],
            [-0.03, 0.72, 0.02],
            [0.02, 0.92, -0.01],
          ],
          0.04,
        ),
      );
    } else if (stageLevel === 3) {
      geos.push(
        makeBranchGeometry(
          [
            [0, 0.48, 0],
            [-0.1, 0.85, 0.05],
            [0.06, 1.25, -0.02],
          ],
          0.065,
        ),
      );
    } else if (stageLevel >= 4) {
      const trunkRadius = stageLevel >= 6 ? 0.12 : stageLevel === 5 ? 0.1 : 0.085;
      geos.push(
        makeBranchGeometry(
          [
            [0, 0.46, 0],
            [-0.24, 0.86, 0.08],
            [0.16, 1.28, -0.08],
            [-0.08, 1.66, 0.04],
            [0.06, stageLevel >= 5 ? 1.98 : 1.82, -0.02],
          ],
          trunkRadius,
        ),
      );
      // Left sweeping branch
      geos.push(
        makeBranchGeometry(
          [
            [-0.12, 1.02, 0.04],
            [-0.52, 1.15, 0.12],
            [-0.86, 1.26, 0.08],
          ],
          trunkRadius * 0.56,
        ),
      );
      // Right sweeping branch
      geos.push(
        makeBranchGeometry(
          [
            [0.08, 1.28, -0.04],
            [0.48, 1.4, -0.1],
            [0.82, 1.54, -0.04],
          ],
          trunkRadius * 0.52,
        ),
      );
      if (stageLevel >= 5) {
        geos.push(
          makeBranchGeometry(
            [
              [-0.04, 1.45, 0.04],
              [-0.18, 1.6, -0.34],
              [-0.28, 1.68, -0.56],
            ],
            trunkRadius * 0.4,
          ),
        );
      }
    }
    return geos;
  }, [stageLevel]);

  useEffect(() => {
    return () => {
      branchGeometries.forEach((g) => g.dispose());
    };
  }, [branchGeometries]);

  const canopyPads = useMemo<CanopyPad[]>(() => {
    if (stageLevel === 2) {
      return [
        { pos: [-0.12, 0.94, 0], scale: [0.16, 0.07, 0.1], shade: 'hi' },
        { pos: [0.12, 0.92, 0], scale: [0.16, 0.07, 0.1], shade: 'mid' },
      ];
    }
    if (stageLevel === 3) {
      return [
        { pos: [-0.16, 1.22, 0.05], scale: [0.3, 0.2, 0.26], shade: 'dark' },
        { pos: [0.18, 1.28, -0.04], scale: [0.32, 0.22, 0.28], shade: 'mid' },
        { pos: [0.02, 1.42, 0.02], scale: [0.22, 0.16, 0.2], shade: 'hi' },
      ];
    }
    if (stageLevel === 4) {
      return [
        { pos: [-0.84, 1.32, 0.08], scale: [0.42, 0.2, 0.34], shade: 'dark' },
        { pos: [-0.78, 1.42, 0.08], scale: [0.28, 0.14, 0.24], shade: 'hi' },
        { pos: [0.8, 1.58, -0.04], scale: [0.4, 0.2, 0.34], shade: 'dark' },
        { pos: [0.76, 1.66, -0.04], scale: [0.26, 0.13, 0.22], shade: 'mid' },
        { pos: [0.02, 1.9, 0], scale: [0.52, 0.24, 0.42], shade: 'dark' },
        { pos: [0.06, 2.02, 0.04], scale: [0.36, 0.18, 0.3], shade: 'hi' },
      ];
    }
    if (stageLevel >= 5) {
      const s = stageLevel >= 6 ? 1.15 : 1.05;
      return [
        { pos: [-0.88, 1.32, 0.1], scale: [0.48 * s, 0.22, 0.4 * s], shade: 'dark' },
        { pos: [-0.82, 1.44, 0.12], scale: [0.34 * s, 0.15, 0.28 * s], shade: 'hi' },
        { pos: [0.86, 1.6, -0.04], scale: [0.48 * s, 0.22, 0.4 * s], shade: 'dark' },
        { pos: [0.8, 1.72, -0.02], scale: [0.34 * s, 0.15, 0.28 * s], shade: 'mid' },
        { pos: [-0.3, 1.76, -0.58], scale: [0.38 * s, 0.18, 0.34 * s], shade: 'mid' },
        { pos: [0.04, 2.04, 0.02], scale: [0.62 * s, 0.26, 0.52 * s], shade: 'dark' },
        { pos: [0.08, 2.16, 0.04], scale: [0.48 * s, 0.2, 0.4 * s], shade: 'mid' },
        { pos: [-0.02, 2.26, 0.04], scale: [0.3 * s, 0.14, 0.26 * s], shade: 'hi' },
      ];
    }
    return [];
  }, [stageLevel]);

  const blossoms = useMemo<[number, number, number][]>(
    () => [
      [-0.95, 1.48, 0.2],
      [-0.68, 1.5, 0.18],
      [0.72, 1.8, 0.12],
      [0.98, 1.72, -0.1],
      [-0.22, 2.24, 0.22],
      [0.24, 2.22, 0.18],
      [0.02, 2.34, -0.1],
      [-0.36, 1.88, -0.52],
    ],
    [],
  );

  const celestialOrbs = useMemo<[number, number, number][]>(
    () => [
      [0.04, 2.48, 0.04],
      [-0.62, 1.62, 0.28],
      [0.64, 1.94, 0.2],
    ],
    [],
  );

  useFrame((_, delta) => {
    if (!canopyRef.current) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    canopyRef.current.rotation.z = Math.sin(t * 0.9) * 0.018;
    canopyRef.current.rotation.x = Math.cos(t * 0.7) * 0.012;
  });

  return (
    <group
      ref={rootRef}
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onWater();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Carved Cedar Display Stand */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.09, 1.25]} />
        <meshStandardMaterial map={textures.woodMap} roughness={0.72} />
      </mesh>
      <mesh position={[-0.72, 0.06, 0.42]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.18]} />
        <meshStandardMaterial map={textures.woodMap} color="#d6c5b8" roughness={0.78} />
      </mesh>
      <mesh position={[0.72, 0.06, 0.42]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.18]} />
        <meshStandardMaterial map={textures.woodMap} color="#d6c5b8" roughness={0.78} />
      </mesh>
      <mesh position={[-0.72, 0.06, -0.42]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.18]} />
        <meshStandardMaterial map={textures.woodMap} color="#d6c5b8" roughness={0.78} />
      </mesh>
      <mesh position={[0.72, 0.06, -0.42]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.18]} />
        <meshStandardMaterial map={textures.woodMap} color="#d6c5b8" roughness={0.78} />
      </mesh>

      {/* Glazed Kyoto Indigo Ceramic Pot */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.76, 0.58, 0.32, 24]} />
        <meshStandardMaterial
          map={textures.ceramicMap}
          roughness={0.24}
          metalness={0.14}
          emissive={hovered ? '#1f4a82' : '#000000'}
          emissiveIntensity={hovered ? 0.35 : 0}
        />
      </mesh>
      {/* Pot Rim */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.82, 0.8, 0.07, 24]} />
        <meshStandardMaterial map={textures.ceramicMap} roughness={0.22} metalness={0.16} />
      </mesh>
      {/* Moss Soil Mound */}
      <mesh position={[0, 0.51, 0]} receiveShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.06, 20]} />
        <meshStandardMaterial color={isDark ? '#1e4a3a' : '#4a7a56'} roughness={0.95} />
      </mesh>

      {/* Stage 1: Seed */}
      {stageLevel === 1 && (
        <mesh position={[0, 0.58, 0]} castShadow>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color={barkMain} roughness={0.85} />
        </mesh>
      )}

      {/* Branches */}
      {branchGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial color={barkMain} roughness={0.88} />
        </mesh>
      ))}

      {/* Foliage Canopy */}
      <group ref={canopyRef}>
        {canopyPads.map((pad, idx) => (
          <mesh
            key={idx}
            position={pad.pos}
            scale={pad.scale}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial
              color={leafColors[pad.shade]}
              roughness={0.82}
              emissive={hovered ? leafColors.hi : isDark && pad.shade === 'hi' ? '#1c6e4c' : '#000000'}
              emissiveIntensity={hovered ? 0.28 : isDark ? 0.25 : 0}
            />
          </mesh>
        ))}

        {/* Stage 6+: Cherry Blossoms */}
        {stageLevel >= 6 &&
          blossoms.map((pos, idx) => (
            <mesh key={`b-${idx}`} position={pos} castShadow>
              <dodecahedronGeometry args={[0.095, 0]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#f4a8b8' : '#fbd1dc'}
                roughness={0.65}
                emissive={isDark ? '#9e4760' : '#000000'}
                emissiveIntensity={isDark ? 0.35 : 0}
              />
            </mesh>
          ))}

        {/* Stage 7: Celestial Golden Orbs */}
        {stageLevel >= 7 &&
          celestialOrbs.map((pos, idx) => (
            <mesh key={`c-${idx}`} position={pos}>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial
                color="#f8d27a"
                emissive="#f2b84b"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
      </group>
    </group>
  );
}
