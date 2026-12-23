import { useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CourtyardMaterialTextures } from './courtyardTextures';
import { createSandTextures } from './sandTextures';

interface CourtyardEnvironmentProps {
  sandPattern: number;
  isDark: boolean;
  waterBurstTick: number;
  textures: CourtyardMaterialTextures;
  onRakeSand: () => void;
}

const PEBBLE_POSITIONS: [number, number, number, number][] = [
  [-3.8, 0.06, -1.6, 0.22],
  [-3.4, 0.05, 1.85, 0.16],
  [-2.6, 0.05, -2.0, 0.18],
  [3.6, 0.06, 1.75, 0.24],
  [3.9, 0.05, -1.9, 0.18],
  [1.8, 0.05, -2.1, 0.14],
  [-0.5, 0.04, -2.2, 0.15],
  [0.8, 0.04, 2.3, 0.13],
  [-1.2, 0.04, 2.4, 0.14],
  [2.9, 0.04, 2.15, 0.16],
  [-3.95, 0.05, 0.35, 0.15],
  [4.05, 0.05, -0.35, 0.17],
];

const MOSS_POSITIONS: [number, number, number, number][] = [
  [-3.7, 0.04, -2.1, 0.48],
  [-2.9, 0.04, -2.35, 0.42],
  [3.4, 0.04, -2.2, 0.52],
  [3.95, 0.04, -1.25, 0.38],
  [-3.9, 0.04, 1.35, 0.44],
  [3.65, 0.04, 2.15, 0.4],
  [0.1, 0.03, -2.4, 0.5],
  [-1.9, 0.03, -2.35, 0.46],
];

const BAMBOO_STALKS: [number, number, number, number, number][] = [
  [-4.45, 0, -2.55, 0.08, 4.9],
  [-4.05, 0, -2.75, -0.05, 4.4],
  [-3.65, 0, -2.85, 0.04, 3.9],
  [4.35, 0, -2.5, -0.07, 4.8],
  [3.95, 0, -2.75, 0.05, 4.3],
  [3.55, 0, -2.85, -0.04, 3.8],
];

export function CourtyardEnvironment({
  sandPattern,
  isDark,
  waterBurstTick,
  textures,
  onRakeSand,
}: CourtyardEnvironmentProps) {
  const [sandHovered, setSandHovered] = useState(false);
  const pebblesRef = useRef<THREE.InstancedMesh>(null);
  const mossRef = useRef<THREE.InstancedMesh>(null);
  const fireflyRef = useRef<THREE.InstancedMesh>(null);
  const waterDropsRef = useRef<THREE.InstancedMesh>(null);
  const bambooGroupRef = useRef<THREE.Group>(null);
  const burstTimeRef = useRef<number>(-99);
  const elapsedRef = useRef<number>(0);

  useCursor(sandHovered);

  const sandTextures = useMemo(
    () => createSandTextures(sandPattern, isDark),
    [sandPattern, isDark],
  );

  useEffect(() => {
    return () => {
      sandTextures.map.dispose();
      sandTextures.bumpMap.dispose();
      sandTextures.roughnessMap.dispose();
    };
  }, [sandTextures]);

  useEffect(() => {
    if (waterBurstTick > 0) {
      burstTimeRef.current = 0;
    }
  }, [waterBurstTick]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (pebblesRef.current) {
      PEBBLE_POSITIONS.forEach(([x, y, z, s], i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.set(s * 1.4, s * 0.55, s * 1.05);
        dummy.updateMatrix();
        pebblesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      pebblesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (mossRef.current) {
      MOSS_POSITIONS.forEach(([x, y, z, s], i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, i * 1.3, 0);
        dummy.scale.set(s * 1.3, s * 0.25, s);
        dummy.updateMatrix();
        mossRef.current!.setMatrixAt(i, dummy.matrix);
      });
      mossRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy]);

  const fireflySeeds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: Math.sin(i * 2.1) * 3.8,
        y: 0.7 + (i % 5) * 0.38,
        z: Math.cos(i * 1.7) * 2.3,
        phase: i * 0.9,
      })),
    [],
  );

  const dropSeeds = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        angle: (i / 16) * Math.PI * 2,
        radius: 0.18 + (i % 3) * 0.28,
        speed: 1.8 + (i % 4) * 0.35,
        offset: (i % 5) * 0.08,
      })),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (bambooGroupRef.current) {
      bambooGroupRef.current.children.forEach((stalk, i) => {
        const baseTilt = BAMBOO_STALKS[i]?.[3] ?? 0;
        stalk.rotation.z = baseTilt + Math.sin(t * 0.85 + i * 1.1) * 0.016;
      });
    }

    if (fireflyRef.current && isDark) {
      fireflySeeds.forEach((f, i) => {
        dummy.position.set(
          f.x + Math.sin(t * 0.7 + f.phase) * 0.35,
          f.y + Math.cos(t * 0.9 + f.phase) * 0.22,
          f.z + Math.sin(t * 0.55 + f.phase) * 0.28,
        );
        const pulse = 0.65 + Math.sin(t * 2.2 + f.phase) * 0.4;
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        fireflyRef.current!.setMatrixAt(i, dummy.matrix);
      });
      fireflyRef.current.instanceMatrix.needsUpdate = true;
    }

    if (waterDropsRef.current) {
      if (burstTimeRef.current >= 0 && burstTimeRef.current < 1.35) {
        burstTimeRef.current += dt;
        const bt = burstTimeRef.current;
        dropSeeds.forEach((d, i) => {
          const localT = Math.max(0, bt - d.offset);
          const y = 3.1 - localT * d.speed - localT * localT * 1.8;
          if (localT <= 0 || y < 0.25) {
            dummy.scale.setScalar(0);
          } else {
            dummy.position.set(
              Math.cos(d.angle) * d.radius,
              y,
              Math.sin(d.angle) * d.radius,
            );
            dummy.scale.set(0.75, 1.35, 0.75);
          }
          dummy.updateMatrix();
          waterDropsRef.current!.setMatrixAt(i, dummy.matrix);
        });
      } else {
        burstTimeRef.current = -99;
        dropSeeds.forEach((_, i) => {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          waterDropsRef.current!.setMatrixAt(i, dummy.matrix);
        });
      }
      waterDropsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const leafColor = isDark ? '#277057' : '#4a8560';

  return (
    <group>
      {/* High-Res Raked Shirakawa Zen Gravel (clickable to cycle rake pattern) */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onRakeSand();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setSandHovered(true);
        }}
        onPointerOut={() => setSandHovered(false)}
      >
        <planeGeometry args={[9.2, 6.2]} />
        <meshStandardMaterial
          map={sandTextures.map}
          bumpMap={sandTextures.bumpMap}
          bumpScale={0.055}
          roughnessMap={sandTextures.roughnessMap}
          roughness={0.95}
          metalness={0.02}
        />
      </mesh>

      {/* Weathered Kyoto Granite Courtyard Frame (lowered below y=0 to prevent Z-fighting) */}
      <mesh position={[0, -0.26, 0]} receiveShadow>
        <boxGeometry args={[9.7, 0.44, 6.7]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.04, -3.22]} castShadow receiveShadow>
        <boxGeometry args={[9.68, 0.14, 0.28]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.04, 3.22]} castShadow receiveShadow>
        <boxGeometry args={[9.68, 0.14, 0.28]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.88} />
      </mesh>
      <mesh position={[-4.7, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.14, 6.16]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.88} />
      </mesh>
      <mesh position={[4.7, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.14, 6.16]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.88} />
      </mesh>

      {/* Instanced Weathered River Pebbles */}
      <instancedMesh
        ref={pebblesRef}
        args={[undefined, undefined, PEBBLE_POSITIONS.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial map={textures.stoneMap} roughness={0.85} />
      </instancedMesh>

      {/* Instanced Moss Tufts */}
      <instancedMesh
        ref={mossRef}
        args={[undefined, undefined, MOSS_POSITIONS.length]}
        receiveShadow
      >
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={isDark ? '#1f5441' : '#4a8060'} roughness={0.96} />
      </instancedMesh>

      {/* Swaying Textured Bamboo Grove with Leaf Sprigs */}
      <group ref={bambooGroupRef}>
        {BAMBOO_STALKS.map(([x, y, z, tilt, height], i) => (
          <group key={i} position={[x, y, z]} rotation={[0, 0, tilt]}>
            <mesh position={[0, height / 2, 0]} castShadow>
              <cylinderGeometry args={[0.072, 0.095, height, 12]} />
              <meshStandardMaterial map={textures.bambooMap} roughness={0.58} />
            </mesh>
            {/* Bamboo Leaf Sprigs */}
            {[height * 0.62, height * 0.8].map((ly, j) => {
              const dir = i < 3 ? 1 : -1;
              return (
                <group
                  key={j}
                  position={[dir * 0.12, ly, 0.06]}
                  rotation={[0.15, dir * 0.4, dir * -0.5]}
                >
                  <mesh position={[dir * 0.22, 0.04, 0]} scale={[0.38, 0.05, 0.1]}>
                    <sphereGeometry args={[1, 8, 6]} />
                    <meshStandardMaterial color={leafColor} roughness={0.78} />
                  </mesh>
                  <mesh
                    position={[dir * 0.18, -0.04, 0.1]}
                    rotation={[0.2, 0.4, 0.15]}
                    scale={[0.32, 0.045, 0.09]}
                  >
                    <sphereGeometry args={[1, 8, 6]} />
                    <meshStandardMaterial color={leafColor} roughness={0.78} />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Instanced Night Bioluminescent Fireflies */}
      {isDark && (
        <instancedMesh ref={fireflyRef} args={[undefined, undefined, fireflySeeds.length]}>
          <sphereGeometry args={[0.048, 8, 8]} />
          <meshBasicMaterial color="#4ad295" />
        </instancedMesh>
      )}

      {/* Watering Droplet Burst */}
      <instancedMesh ref={waterDropsRef} args={[undefined, undefined, dropSeeds.length]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#67b7e6" transparent opacity={0.92} />
      </instancedMesh>
    </group>
  );
}
