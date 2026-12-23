import { useGSAP } from '@gsap/react';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useRef } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_PRESETS } from '../../data/constants';
import type { CameraPresetId } from '../../types/kaizen';

interface CameraRigProps {
  presetId: CameraPresetId;
  transitionTick: number;
}

export function CameraRig({ presetId, transitionTick }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  useGSAP(
    () => {
      const preset = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
      const [px, py, pz] = preset.position;
      const [tx, ty, tz] = preset.target;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration = reducedMotion ? 0 : 1.05;

      gsap.killTweensOf(camera.position);
      if (duration === 0) {
        camera.position.set(px, py, pz);
      } else {
        gsap.to(camera.position, {
          x: px,
          y: py,
          z: pz,
          duration,
          ease: 'power3.inOut',
        });
      }

      if (controlsRef.current) {
        gsap.killTweensOf(controlsRef.current.target);
        if (duration === 0) {
          controlsRef.current.target.set(tx, ty, tz);
          controlsRef.current.update();
        } else {
          gsap.to(controlsRef.current.target, {
            x: tx,
            y: ty,
            z: tz,
            duration,
            ease: 'power3.inOut',
            onUpdate: () => {
              controlsRef.current?.update();
            },
          });
        }
      }
    },
    { dependencies: [camera, presetId, transitionTick] },
  );

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={2.8}
      maxDistance={12.5}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.08}
      target={[0, 0.9, 0]}
    />
  );
}
