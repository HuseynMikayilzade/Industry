import { RoundedBox } from '@react-three/drei';
import { MAT } from './materials';

const PLATFORM_W = 11.2;
const PLATFORM_D = 3.6;
const PLATFORM_H = 0.3;
const PLATFORM_CX = 0.1;

/** Skid platform carrying all equipment. Top surface is y = 0. */
export function Platform() {
  return (
    <group>
      <RoundedBox
        args={[PLATFORM_W, PLATFORM_H, PLATFORM_D]}
        radius={0.12}
        smoothness={4}
        position={[PLATFORM_CX, -PLATFORM_H / 2, 0]}
        material={MAT.platform}
        receiveShadow
      />
      {/* Safety trim stripes along the front and back edges, flush on the top face */}
      <mesh position={[PLATFORM_CX, 0.002, PLATFORM_D / 2 - 0.16]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.platformTrim}>
        <planeGeometry args={[PLATFORM_W - 0.5, 0.06]} />
      </mesh>
      <mesh position={[PLATFORM_CX, 0.002, -PLATFORM_D / 2 + 0.16]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.platformTrim}>
        <planeGeometry args={[PLATFORM_W - 0.5, 0.06]} />
      </mesh>
    </group>
  );
}
