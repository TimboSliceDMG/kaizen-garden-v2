import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useEffect, useRef } from 'react';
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

  useEffect(() => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
    const [px, py, pz] = preset.position;
    const [tx, ty, tz] = preset.target;

    gsap.killTweensOf(camera.position);
    gsap.to(camera.position, {
      x: px,
      y: py,
      z: pz,
      duration: 1.05,
      ease: 'power3.inOut',
    });

    if (controlsRef.current) {
      gsap.killTweensOf(controlsRef.current.target);
      gsap.to(controlsRef.current.target, {
        x: tx,
        y: ty,
        z: tz,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          controlsRef.current?.update();
        },
      });
    }
  }, [camera, presetId, transitionTick]);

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
