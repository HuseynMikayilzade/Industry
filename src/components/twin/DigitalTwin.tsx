import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CAMERA_POS } from './scene/layout';
import { Platform } from './scene/Platform';
import { Tank } from './scene/Tank';
import { Piping } from './scene/Piping';
import { PumpSkid } from './scene/PumpSkid';
import { InletValve, OutletValve } from './scene/Valve';
import { InletFlow, OutletFlow } from './scene/FlowParticles';
import { Hud } from './scene/Hud';

/** Process rig; opaque meshes cast shadows, everything receives. */
const Rig = forwardRef<THREE.Group>(function Rig(_props, outer) {
  const ref = useRef<THREE.Group>(null);
  useImperativeHandle(outer, () => ref.current as THREE.Group);

  useEffect(() => {
    ref.current?.traverse(obj => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || (obj as THREE.InstancedMesh).isInstancedMesh) return;
      const mat = mesh.material as THREE.Material;
      mesh.castShadow = !mat.transparent;
      mesh.receiveShadow = true;
    });
  }, []);

  return (
    <group ref={ref}>
      <Platform />
      <Tank />
      <Piping />
      <InletValve />
      <OutletValve />
      <PumpSkid />
      <InletFlow />
      <OutletFlow />
    </group>
  );
});

/**
 * Frames the rig using both the vertical and the horizontal field of view, so
 * the wide/flat rig fills the canvas at any aspect ratio (drei <Bounds> only
 * uses the vertical FOV and leaves a wide rig tiny in wide containers).
 */
function FitCamera({ target, margin = 1.06 }: { target: React.RefObject<THREE.Group | null>; margin?: number }) {
  const get = useThree(s => s.get);
  const hasControls = useThree(s => s.controls !== null);
  const width = useThree(s => s.size.width);
  const height = useThree(s => s.size.height);

  useEffect(() => {
    const group = target.current;
    if (!group || width === 0 || height === 0) return;
    const camera = get().camera as THREE.PerspectiveCamera;
    const controls = get().controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    const corners: THREE.Vector3[] = [];
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));

    const dir = new THREE.Vector3(...CAMERA_POS).sub(center).normalize();
    const aspect = width / height;
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const tanH = tanV * aspect;
    const probe = new THREE.PerspectiveCamera(camera.fov, aspect, 0.1, 500);
    const local = new THREE.Vector3();

    const fits = (dist: number) => {
      probe.position.copy(center).addScaledVector(dir, dist);
      probe.lookAt(center);
      probe.updateMatrixWorld();
      return corners.every(c => {
        local.copy(c).applyMatrix4(probe.matrixWorldInverse);
        const depth = -local.z;
        return depth > 0 && Math.abs(local.x) * margin <= depth * tanH && Math.abs(local.y) * margin <= depth * tanV;
      });
    };

    let lo = 1, hi = 200;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid; else lo = mid;
    }
    camera.position.copy(center).addScaledVector(dir, hi);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    if (controls) {
      controls.target.copy(center);
      controls.update();
    }
  }, [get, hasControls, target, width, height, margin]);

  return null;
}

export function DigitalTwin() {
  const rigRef = useRef<THREE.Group>(null);
  return (
    <div className="bg-slate-900/40 rounded-2xl border border-slate-700/50 relative overflow-hidden h-full flex flex-col shadow-inner">
      <Hud />
      <div className="flex-1 min-h-0">
        <Canvas shadows="percentage" dpr={[1, 2]} camera={{ position: CAMERA_POS, fov: 38, near: 0.1, far: 200 }}>
          <color attach="background" args={['#070b16']} />

          <hemisphereLight args={['#dbe7ff', '#1a2233', 0.75]} />
          <directionalLight
            position={[6, 11, 7]}
            intensity={1.35}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.03}
            shadow-radius={4}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-8}
            shadow-camera-near={1}
            shadow-camera-far={35}
          />
          <directionalLight position={[-6, 4, -5]} intensity={0.25} color="#9fb7ff" />

          <Rig ref={rigRef} />
          <FitCamera target={rigRef} />

          <ContactShadows position={[0.1, 0.004, 0]} scale={[11, 3.6]} opacity={0.4} blur={2.4} far={4.5} resolution={512} />
          <Environment preset="city" environmentIntensity={0.35} />
          <OrbitControls
            makeDefault
            enablePan={false}
            enableDamping
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2 - 0.08}
            minDistance={4}
            maxDistance={60}
          />
        </Canvas>
      </div>
    </div>
  );
}
