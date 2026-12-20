import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface CourtyardBackdropProps {
  isDark: boolean;
}

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunIntensity;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
    col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float halo = pow(sunDot, 10.0) * 0.35 + pow(sunDot, 96.0) * 0.65;
    col += uSunColor * halo * uSunIntensity;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createMountainRidgeGeometry(
  width: number,
  baseHeight: number,
  seed: number,
  peakScale: number,
): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  const half = width / 2;
  const steps = 48;

  shape.moveTo(-half, -4);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = -half + t * width;
    const edgeFade = Math.sin(t * Math.PI);
    const ridge =
      Math.sin(t * 7.2 + seed) * 0.55 +
      Math.sin(t * 14.5 + seed * 1.9) * 0.28 +
      Math.cos(t * 23.0 + seed * 0.7) * 0.14;
    const y = baseHeight + (ridge * 0.5 + 0.5) * peakScale * edgeFade;
    shape.lineTo(x, y);
  }
  shape.lineTo(half, -4);
  shape.closePath();

  return new THREE.ShapeGeometry(shape);
}

export function CourtyardBackdrop({ isDark }: CourtyardBackdropProps) {
  const mistGroupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.InstancedMesh>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#9ec4ba') },
        uMidColor: { value: new THREE.Color('#d7e8e0') },
        uHorizonColor: { value: new THREE.Color('#f7efe0') },
        uSunDir: { value: new THREE.Vector3(0.45, 0.36, -0.82).normalize() },
        uSunColor: { value: new THREE.Color('#ffe5b4') },
        uSunIntensity: { value: 0.9 },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
    });
  }, []);

  useEffect(() => {
    if (isDark) {
      skyMaterial.uniforms.uTopColor.value.set('#07101c');
      skyMaterial.uniforms.uMidColor.value.set('#102238');
      skyMaterial.uniforms.uHorizonColor.value.set('#1c384f');
      skyMaterial.uniforms.uSunColor.value.set('#b8d4f4');
      skyMaterial.uniforms.uSunIntensity.value = 0.55;
    } else {
      skyMaterial.uniforms.uTopColor.value.set('#8db9b5');
      skyMaterial.uniforms.uMidColor.value.set('#d5e8df');
      skyMaterial.uniforms.uHorizonColor.value.set('#f7efe0');
      skyMaterial.uniforms.uSunColor.value.set('#ffdf9e');
      skyMaterial.uniforms.uSunIntensity.value = 0.95;
    }
  }, [isDark, skyMaterial]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  const ridges = useMemo(
    () => [
      {
        geo: createMountainRidgeGeometry(34, 0.2, 1.2, 4.4),
        z: -14.5,
        dayColor: '#b7cec4',
        nightColor: '#102033',
      },
      {
        geo: createMountainRidgeGeometry(29, -0.1, 3.7, 3.4),
        z: -11.4,
        dayColor: '#9ebcb0',
        nightColor: '#152a40',
      },
      {
        geo: createMountainRidgeGeometry(24, -0.35, 6.1, 2.3),
        z: -8.6,
        dayColor: '#84a89a',
        nightColor: '#1b344a',
      },
    ],
    [],
  );

  useEffect(() => {
    return () => {
      ridges.forEach((r) => r.geo.dispose());
    };
  }, [ridges]);

  const starSeeds = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => ({
        x: Math.sin(i * 4.13) * 16.5,
        y: 3.4 + (i % 9) * 1.15,
        z: -11 - (i % 5) * 1.9,
        phase: i * 0.85,
      })),
    [],
  );

  const mistBands = useMemo(
    () => [
      { x: -5.5, y: 1.9, z: -9.8, sx: 4.8, sy: 0.55, speed: 0.16, phase: 0 },
      { x: 4.2, y: 2.5, z: -12.2, sx: 5.8, sy: 0.65, speed: 0.12, phase: 2.1 },
      { x: -1.4, y: 3.1, z: -13.6, sx: 6.4, sy: 0.72, speed: 0.1, phase: 4.2 },
      { x: 6.5, y: 1.5, z: -8.9, sx: 3.9, sy: 0.48, speed: 0.19, phase: 1.3 },
    ],
    [],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (mistGroupRef.current) {
      mistGroupRef.current.children.forEach((child, i) => {
        const band = mistBands[i];
        if (!band) return;
        child.position.x = band.x + Math.sin(t * band.speed + band.phase) * 1.4;
      });
    }

    if (starRef.current && isDark) {
      starSeeds.forEach((s, i) => {
        dummy.position.set(s.x, s.y, s.z);
        const twinkle = 0.4 + (Math.sin(t * 1.9 + s.phase) * 0.5 + 0.5) * 0.85;
        dummy.scale.setScalar(twinkle);
        dummy.updateMatrix();
        starRef.current!.setMatrixAt(i, dummy.matrix);
      });
      starRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Gradient Atmospheric Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[34, 32, 24]} />
      </mesh>

      {/* Sun or Crescent-Tinted Moon */}
      <mesh position={[7.2, 5.8, -13.5]}>
        <sphereGeometry args={[isDark ? 0.76 : 0.95, 24, 24]} />
        <meshBasicMaterial color={isDark ? '#f4ead0' : '#fff0c4'} />
      </mesh>

      {/* Layered Sculpted Kyoto Mountain Silhouettes */}
      {ridges.map((ridge, idx) => (
        <mesh key={idx} geometry={ridge.geo} position={[0, -0.5, ridge.z]}>
          <meshStandardMaterial
            color={isDark ? ridge.nightColor : ridge.dayColor}
            roughness={1}
            metalness={0}
          />
        </mesh>
      ))}

      {/* Soft Drifting Mist & Cloud Ribbons */}
      <group ref={mistGroupRef}>
        {mistBands.map((band, idx) => (
          <mesh
            key={idx}
            position={[band.x, band.y, band.z]}
            scale={[band.sx, band.sy, 0.35]}
          >
            <sphereGeometry args={[1, 16, 10]} />
            <meshBasicMaterial
              color={isDark ? '#4a7094' : '#ffffff'}
              transparent
              opacity={isDark ? 0.12 : 0.32}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Instanced Night Twinkling Stars */}
      {isDark && (
        <instancedMesh ref={starRef} args={[undefined, undefined, starSeeds.length]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshBasicMaterial color="#eef6f2" />
        </instancedMesh>
      )}
    </group>
  );
}
