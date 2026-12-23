import { useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CameraPresetId, RelicId } from '../../types/kaizen';

interface CourtyardRelics3DProps {
  unlockedRelics: Partial<Record<RelicId, boolean>>;
  stageLevel: number;
  isDark: boolean;
  onFocusRelic: (preset: CameraPresetId, label: string) => void;
}

export function CourtyardRelics3D({
  unlockedRelics,
  stageLevel,
  isDark,
  onFocusRelic,
}: CourtyardRelics3DProps) {
  const [hovered, setHovered] = useState(false);
  const rippleRef = useRef<THREE.Mesh>(null);
  const koiARef = useRef<THREE.Group>(null);
  const koiBRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Group>(null);
  const petalInstRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef<number>(0);

  useCursor(hovered);

  const showBlossoms = Boolean(unlockedRelics.blossoms || stageLevel >= 7);

  const petalSeeds = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => {
      const h1 = Math.sin(i * 12.9898) * 43758.5453;
      const h2 = Math.sin(i * 78.233) * 43758.5453;
      const h3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      return {
        x: (r1 - 0.5) * 8.5,
        y: 0.6 + r2 * 3.8,
        z: (r3 - 0.5) * 5.6,
        speed: 0.35 + ((i * 17) % 10) * 0.04,
        phase: (i * 0.73) % (Math.PI * 2),
      };
    });
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (rippleRef.current) {
      const s = 0.65 + ((t * 0.55) % 1) * 1.1;
      rippleRef.current.scale.set(s, s, 1);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.72 * (1 - ((t * 0.55) % 1)));
    }

    if (koiARef.current) {
      koiARef.current.position.x = -2.0 + Math.cos(t * 0.75) * 0.58;
      koiARef.current.position.z = 0.8 + Math.sin(t * 0.75) * 0.32;
      koiARef.current.rotation.y = -t * 0.75 + Math.PI / 2;
    }

    if (koiBRef.current) {
      koiBRef.current.position.x = -2.0 + Math.cos(-t * 0.62 + 2.4) * 0.42;
      koiBRef.current.position.z = 0.8 + Math.sin(-t * 0.62 + 2.4) * 0.24;
      koiBRef.current.rotation.y = t * 0.62 - Math.PI / 2 + 2.4;
    }

    if (steamRef.current) {
      steamRef.current.children.forEach((child, i) => {
        const cy = (t * 0.45 + i * 0.35) % 1;
        child.position.y = 0.42 + cy * 0.65;
        child.position.x = Math.sin(t * 1.8 + i * 2) * 0.06;
        const scale = 0.7 + cy * 0.8;
        child.scale.setScalar(scale);
        const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (1 - cy) * 0.48;
      });
    }

    if (petalInstRef.current && showBlossoms) {
      petalSeeds.forEach((p, i) => {
        const fallY = ((p.y - t * p.speed * 0.65) % 4.0 + 4.0) % 4.0 + 0.15;
        const driftX = p.x + Math.sin(t * 0.6 + p.phase) * 0.55;
        const driftZ = p.z + Math.cos(t * 0.5 + p.phase) * 0.45;
        dummy.position.set(driftX, fallY, driftZ);
        dummy.rotation.set(t * 1.1 + p.phase, t * 0.8, p.phase);
        dummy.scale.set(1, 0.3, 0.75);
        dummy.updateMatrix();
        petalInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      petalInstRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const bindHover = {
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(true);
    },
    onPointerOut: () => setHovered(false),
  };

  return (
    <group>
      {/* 1. Tsukubai Stone Water Basin */}
      {unlockedRelics.basin && (
        <group
          position={[-3.35, 0, -0.35]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('pond', 'Tsukubai Water Basin');
          }}
        >
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.48, 0.44, 16]} />
            <meshStandardMaterial color="#6e7c75" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.445, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.32, 16]} />
            <meshStandardMaterial color="#4a8bb2" roughness={0.14} metalness={0.2} />
          </mesh>
          <mesh ref={rippleRef} position={[0, 0.455, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.17, 20]} />
            <meshBasicMaterial color="#e6f2fa" transparent opacity={0.6} />
          </mesh>
          {/* Bamboo spout */}
          <mesh position={[-0.36, 0.66, 0]} rotation={[0, 0, -1.25]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.62, 10]} />
            <meshStandardMaterial color="#648350" roughness={0.62} />
          </mesh>
        </group>
      )}

      {/* 2. Yukimi Snow-Viewing Stone Lantern */}
      {unlockedRelics.lantern && (
        <group
          position={[2.75, 0, -0.75]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('lantern', 'Yukimi Stone Lantern');
          }}
        >
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.24, 0.56, 8]} />
            <meshStandardMaterial color="#7b8781" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.28, 0.12, 8]} />
            <meshStandardMaterial color="#6f7c76" roughness={0.88} />
          </mesh>
          {/* Glowing paper fire box */}
          <mesh position={[0, 0.84, 0]}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshStandardMaterial
              color={isDark ? '#f8d27a' : '#edd59c'}
              emissive="#f2b84b"
              emissiveIntensity={isDark ? 1.8 : 0.25}
              toneMapped={!isDark}
            />
          </mesh>
          <mesh position={[0, 1.12, 0]} castShadow>
            <coneGeometry args={[0.58, 0.28, 6]} />
            <meshStandardMaterial color="#63706a" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.3, 0]} castShadow>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#63706a" roughness={0.85} />
          </mesh>
          {isDark && (
            <pointLight position={[0, 0.84, 0]} color="#f2b84b" intensity={4.5} distance={6.5} />
          )}
        </group>
      )}

      {/* 3. Mini Koi Pond */}
      {unlockedRelics.koiPond && (
        <group
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('pond', 'Mini Koi Pond');
          }}
        >
          <mesh position={[-2.0, 0.03, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[1.05, 28]} />
            <meshStandardMaterial
              color={isDark ? '#1e4260' : '#3c779c'}
              roughness={0.12}
              metalness={0.28}
            />
          </mesh>
          {/* Stone rim */}
          <mesh position={[-2.0, 0.05, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <ringGeometry args={[0.98, 1.18, 24]} />
            <meshStandardMaterial color="#6d7b74" roughness={0.9} />
          </mesh>
          {/* Lily pads */}
          <mesh position={[-2.58, 0.055, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.18, 14]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.7} />
          </mesh>
          <mesh position={[-1.42, 0.055, 1.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.14, 14]} />
            <meshStandardMaterial color="#3b8361" roughness={0.7} />
          </mesh>
          {/* Animated koi A */}
          <group ref={koiARef} position={[-2.0, 0.06, 0.8]}>
            <mesh scale={[0.7, 0.45, 1.6]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshStandardMaterial color="#e86a3e" roughness={0.35} />
            </mesh>
          </group>
          {/* Animated koi B */}
          <group ref={koiBRef} position={[-2.0, 0.06, 0.8]}>
            <mesh scale={[0.65, 0.4, 1.45]}>
              <sphereGeometry args={[0.085, 10, 8]} />
              <meshStandardMaterial color="#f5f8f6" roughness={0.35} />
            </mesh>
          </group>
        </group>
      )}

      {/* 4. Watercolor & Brush Stone */}
      {unlockedRelics.palette && (
        <group
          position={[-0.95, 0, 1.85]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('pond', 'Watercolor Stone');
          }}
        >
          <mesh position={[0, 0.06, 0]} scale={[1.35, 0.4, 0.9]} castShadow receiveShadow>
            <sphereGeometry args={[0.32, 16, 12]} />
            <meshStandardMaterial color="#7d8782" roughness={0.86} />
          </mesh>
          <mesh position={[-0.16, 0.14, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 12]} />
            <meshStandardMaterial color="#2b4c7e" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.14, 0.05]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 12]} />
            <meshStandardMaterial color="#d96b43" roughness={0.35} />
          </mesh>
          <mesh position={[0.16, 0.14, -0.02]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 12]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.35} />
          </mesh>
          {/* Resting brush */}
          <mesh position={[0.05, 0.12, 0.28]} rotation={[0, 0.25, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.022, 0.015, 0.65, 8]} />
            <meshStandardMaterial color="#5c4030" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* 5. Mini Notebook Shrine (Torii) */}
      {unlockedRelics.shrine && (
        <group
          position={[2.45, 0, 0.55]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('lantern', 'Pocket Notebook Shrine');
          }}
        >
          <mesh position={[-0.32, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.055, 0.9, 10]} />
            <meshStandardMaterial color="#d96b43" roughness={0.55} />
          </mesh>
          <mesh position={[0.32, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.055, 0.9, 10]} />
            <meshStandardMaterial color="#d96b43" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.98, 0.09, 0.12]} />
            <meshStandardMaterial color="#c95630" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.76, 0.06, 0.08]} />
            <meshStandardMaterial color="#d96b43" roughness={0.55} />
          </mesh>
          {/* Pocket indigo notebook */}
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.2, 0.36]} />
            <meshStandardMaterial color="#2b4c7e" roughness={0.48} />
          </mesh>
        </group>
      )}

      {/* 6. Cast-Iron Hearth Kettle */}
      {unlockedRelics.kettle && (
        <group
          position={[1.75, 0, -0.25]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('hearth', 'Cast-Iron Hearth Kettle');
          }}
        >
          <mesh position={[0, 0.18, 0]} scale={[1.15, 0.85, 1.15]} castShadow>
            <sphereGeometry args={[0.22, 18, 14]} />
            <meshStandardMaterial color="#273038" roughness={0.48} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.17, 0.025, 8, 20, Math.PI]} />
            <meshStandardMaterial color="#1d242a" roughness={0.45} metalness={0.6} />
          </mesh>
          <mesh position={[0.24, 0.22, 0]} rotation={[0, 0, -0.8]}>
            <cylinderGeometry args={[0.025, 0.045, 0.22, 8]} />
            <meshStandardMaterial color="#273038" roughness={0.5} metalness={0.55} />
          </mesh>
          <group ref={steamRef}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, 0.45 + i * 0.2, 0]}>
                <sphereGeometry args={[0.065, 8, 8]} />
                <meshBasicMaterial color="#eef6f2" transparent opacity={0.38} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* 7. Matcha Tea Tray */}
      {unlockedRelics.teaTray && (
        <group
          position={[1.15, 0, 1.45]}
          {...bindHover}
          onClick={(e) => {
            e.stopPropagation();
            onFocusRelic('hearth', 'Matcha Tea Tray');
          }}
        >
          <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.09, 0.56]} />
            <meshStandardMaterial color="#7d5a46" roughness={0.74} />
          </mesh>
          {/* Matcha bowl */}
          <mesh position={[-0.2, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.11, 0.16, 16]} />
            <meshStandardMaterial color="#d8e3dc" roughness={0.38} />
          </mesh>
          <mesh position={[-0.2, 0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.13, 14]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.42} />
          </mesh>
          {/* Warm biscuit */}
          <mesh position={[0.2, 0.115, 0.04]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.045, 14]} />
            <meshStandardMaterial color="#c98a4b" roughness={0.82} />
          </mesh>
        </group>
      )}

      {/* 8. Floating Instanced Cherry Blossom Petals */}
      {showBlossoms && (
        <instancedMesh ref={petalInstRef} args={[undefined, undefined, petalSeeds.length]}>
          <dodecahedronGeometry args={[0.065, 0]} />
          <meshBasicMaterial color="#f5b3c4" transparent opacity={0.88} />
        </instancedMesh>
      )}
    </group>
  );
}
