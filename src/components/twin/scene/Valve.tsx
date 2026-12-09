import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../../store/useStore';
import { MAT } from './materials';
import { FLANGE_R, FLANGE_T, INLET_VALVE_Y, OUTLET_VALVE_X, OUTLET_Y, PIPE_R, PUMP_X, VALVE_HALF } from './layout';

const HANDWHEEL_TURNS = 2; // full stroke = 2 turns
const SPOKES = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];

type ValveProps = {
  /** Actual opening 0–100 %. */
  pct: number;
  fault?: boolean;
  position: [number, number, number];
  /** Rotation of the assembly; local Y = pipe axis, local +Z = stem/handwheel. */
  rotation?: [number, number, number];
};

/** Globe valve with flanges, bonnet and handwheel. Handwheel angle follows the actual opening. */
export function Valve({ pct, fault = false, position, rotation = [0, 0, 0] }: ValveProps) {
  const wheelRef = useRef<THREE.Group>(null);
  const stemRef = useRef<THREE.Mesh>(null);
  const open = Math.min(Math.max(pct, 0), 100) / 100;
  const bodyColor = fault ? '#dc2626' : open > 0.01 ? '#16a34a' : '#6b7280';
  const capColor = fault ? '#f87171' : open > 0.01 ? '#4ade80' : '#9ca3af';

  useFrame((_, delta) => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 6);
    const target = -open * HANDWHEEL_TURNS * Math.PI * 2;
    wheel.rotation.z += (target - wheel.rotation.z) * k;
    const stem = stemRef.current;
    if (stem) stem.position.z = 0.5 + 0.06 * (wheel.rotation.z / (-HANDWHEEL_TURNS * Math.PI * 2));
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Body + end flanges (pipe axis = local Y) */}
      <mesh>
        <sphereGeometry args={[0.15, 24, 16]} />
        <meshStandardMaterial color={bodyColor} metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[PIPE_R + 0.02, PIPE_R + 0.02, VALVE_HALF * 2 - FLANGE_T, 16]} />
        <meshStandardMaterial color={bodyColor} metalness={0.35} roughness={0.45} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[0, s * (VALVE_HALF - FLANGE_T / 2), 0]} material={MAT.flange}>
          <cylinderGeometry args={[FLANGE_R, FLANGE_R, FLANGE_T, 24]} />
        </mesh>
      ))}

      {/* Bonnet + yoke towards +Z */}
      <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.085, 0.2, 16]} />
        <meshStandardMaterial color={bodyColor} metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.33]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
      </mesh>
      {/* Rising stem (position indicator) */}
      <mesh ref={stemRef} position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]} material={MAT.pipe}>
        <cylinderGeometry args={[0.018, 0.018, 0.26, 10]} />
      </mesh>

      {/* Handwheel */}
      <group ref={wheelRef} position={[0, 0, 0.47]}>
        <mesh material={MAT.steelDark}>
          <torusGeometry args={[0.15, 0.018, 10, 40]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 12]} />
        </mesh>
        {SPOKES.map(a => (
          <mesh key={a} rotation={[0, 0, a]} position={[0.075 * Math.cos(a), 0.075 * Math.sin(a), 0]} material={MAT.steelDark}>
            <boxGeometry args={[0.15, 0.018, 0.018]} />
          </mesh>
        ))}
        {/* Grip knob marks rotation clearly */}
        <mesh position={[0.15, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.06, 10]} />
          <meshStandardMaterial color={capColor} emissive={capColor} emissiveIntensity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

/** Inlet (discharge) valve on the pump riser. */
export function InletValve() {
  const pct = useStore(s => s.inletPct);
  const fault = useStore(s => s.tags.VALVE_FAULT);
  return <Valve pct={pct} fault={fault} position={[PUMP_X, INLET_VALVE_Y, 0]} />;
}

/** Outlet valve on the horizontal tank outlet line (pipe along X). */
export function OutletValve() {
  const pct = useStore(s => s.outletPct);
  return <Valve pct={pct} position={[OUTLET_VALVE_X, OUTLET_Y, 0]} rotation={[0, 0, Math.PI / 2]} />;
}
