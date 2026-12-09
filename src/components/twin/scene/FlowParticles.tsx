import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore, Q_IN_MAX, Q_OUT_MAX } from '../../../store/useStore';
import { INLET_PATH, OUTLET_PATH, PIPE_R } from './layout';

const GOLDEN = 0.6180339887;
const _obj = new THREE.Object3D();

type FlowParticlesProps = {
  /** Polyline the particles travel along (start → end). */
  path: THREE.Vector3[];
  /** Normalised flow 0…1; 0 hides the particles. */
  flow: number;
  count?: number;
  color?: string;
};

/** Instanced beads moving through a pipe; speed and visible density ∝ flow. */
export function FlowParticles({ path, flow, count = 40, color = '#38e1ff' }: FlowParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const offsetRef = useRef(0);

  // Cumulative segment lengths for arc-length lookup
  const cumulative = useMemo(() => {
    const acc = new Float32Array(path.length);
    for (let i = 1; i < path.length; i++) acc[i] = acc[i - 1] + path[i].distanceTo(path[i - 1]);
    return acc;
  }, [path]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const f = Math.min(Math.max(flow, 0), 1);
    if (f < 0.002) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const total = cumulative[cumulative.length - 1];
    const speed = 0.35 + 2.4 * f; // world units / s
    offsetRef.current = (offsetRef.current + (Math.min(delta, 0.1) * speed) / total) % 1;
    const density = 0.2 + 0.8 * f;

    for (let i = 0; i < count; i++) {
      // Low-discrepancy subset keeps the visible beads evenly spread at any density
      const visible = (i * GOLDEN) % 1 < density;
      const s = (((i / count + offsetRef.current) % 1) * total);
      let seg = 1;
      while (seg < cumulative.length - 1 && cumulative[seg] < s) seg++;
      const a = path[seg - 1];
      const b = path[seg];
      const segLen = cumulative[seg] - cumulative[seg - 1];
      const t = segLen > 0 ? (s - cumulative[seg - 1]) / segLen : 0;
      _obj.position.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
      _obj.scale.setScalar(visible ? 1 : 0);
      _obj.updateMatrix();
      mesh.setMatrixAt(i, _obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false} visible={false}>
      <sphereGeometry args={[PIPE_R * 1.18, 10, 8]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  );
}

export function InletFlow() {
  const qIn = useStore(s => s.qIn);
  return <FlowParticles path={INLET_PATH} flow={qIn / Q_IN_MAX} count={56} color="#38e1ff" />;
}

export function OutletFlow() {
  const qOut = useStore(s => s.qOut);
  return <FlowParticles path={OUTLET_PATH} flow={qOut / Q_OUT_MAX} count={30} color="#60a5fa" />;
}
