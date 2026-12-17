import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface PointerState {
  x: number;
  y: number;
}

interface PovCameraProps {
  alcohol: number;
  pointerRef: MutableRefObject<PointerState>;
}

export function PovCamera({ alcohol, pointerRef }: PovCameraProps) {
  const { camera } = useThree();

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const clampedDelta = Math.min(delta, 0.1);
    const lerpFactor = 1 - Math.exp(-5.5 * clampedDelta);

    // Normalized drunk factor starting above 30%
    const drunk = Math.max(0, (alcohol - 30) / 70);

    // Subtle breathing + alcohol sway
    const swayX = Math.sin(t * (1.2 + drunk * 1.1)) * (0.04 + drunk * 0.22);
    const swayY = Math.sin(t * (2.0 + drunk * 0.9)) * (0.025 + drunk * 0.08);
    const targetPosX = pointerRef.current.x * 0.18 + swayX;
    const targetPosY = 1.62 + swayY;
    const targetPosZ = 3.15;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetPosX, lerpFactor);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetPosY, lerpFactor);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetPosZ, lerpFactor);

    // Smooth POV look-around driven by pointer + wobble
    const targetYaw = -pointerRef.current.x * 0.34 + Math.sin(t * 0.9) * drunk * 0.06;
    const targetPitch = pointerRef.current.y * 0.16 + Math.cos(t * 1.1) * drunk * 0.04;
    const targetRoll = Math.sin(t * (1.4 + drunk)) * drunk * 0.095;

    camera.rotation.order = 'YXZ';
    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, targetYaw, lerpFactor);
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, targetPitch, lerpFactor);
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, targetRoll, lerpFactor);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 58 + drunk * 6 + Math.sin(t * 2.3) * drunk * 2.2;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, lerpFactor);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
