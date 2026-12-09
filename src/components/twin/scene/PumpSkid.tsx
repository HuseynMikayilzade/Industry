import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../../store/useStore';
import { MAT } from './materials';
import { PUMP_X, PUMP_Y } from './layout';

const MAX_OMEGA = 28; // rad/s at 100 %
const MOTOR_X0 = 3.95;
const MOTOR_X1 = 4.8;
const MOTOR_R = 0.31;
const MOTOR_CX = (MOTOR_X0 + MOTOR_X1) / 2;
const MOTOR_LEN = MOTOR_X1 - MOTOR_X0;
const FAN_X = 4.93;
const COUPLING_X = 3.76;
const FINS = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
const BLADES = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);
const ALONG_X: [number, number, number] = [0, 0, Math.PI / 2];

/** Rotating shaft parts (coupling + cooling fan). Speed ∝ actual inlet pump %. */
function Rotor() {
  const pct = useStore(s => s.inletPct);
  const couplingRef = useRef<THREE.Group>(null);
  const fanRef = useRef<THREE.Group>(null);
  const omegaRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const target = (Math.min(Math.max(pct, 0), 100) / 100) * MAX_OMEGA;
    omegaRef.current += (target - omegaRef.current) * (1 - Math.exp(-dt * 2.5)); // spin-up / coast-down
    if (omegaRef.current < 0.01) return;
    const step = omegaRef.current * dt;
    const coupling = couplingRef.current;
    const fan = fanRef.current;
    if (coupling) coupling.rotation.x = (coupling.rotation.x + step) % (Math.PI * 2);
    if (fan) fan.rotation.x = (fan.rotation.x + step) % (Math.PI * 2);
  });

  return (
    <group>
      {/* Shaft + coupling hubs (stripe makes rotation readable through the guard) */}
      <group ref={couplingRef} position={[COUPLING_X, PUMP_Y, 0]}>
        <mesh rotation={ALONG_X} material={MAT.pipe}>
          <cylinderGeometry args={[0.035, 0.035, 0.5, 12]} />
        </mesh>
        {[-0.05, 0.05].map(dx => (
          <mesh key={dx} position={[dx, 0, 0]} rotation={ALONG_X} material={MAT.steelDark}>
            <cylinderGeometry args={[0.1, 0.1, 0.07, 20]} />
          </mesh>
        ))}
        <mesh position={[0, 0.1, 0]} material={MAT.clamp}>
          <boxGeometry args={[0.18, 0.025, 0.05]} />
        </mesh>
      </group>

      {/* Cooling fan behind the open cowl */}
      <group ref={fanRef} position={[FAN_X, PUMP_Y, 0]}>
        <mesh rotation={ALONG_X} material={MAT.steelDark}>
          <cylinderGeometry args={[0.06, 0.06, 0.06, 14]} />
        </mesh>
        {BLADES.map(a => (
          <group key={a} rotation={[a, 0, 0]}>
            <mesh position={[0, 0.15, 0]} rotation={[0, 0.5, 0]} material={MAT.clamp}>
              <boxGeometry args={[0.02, 0.2, 0.08]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Status beacon: green running, amber blocked (PUMP_ENABLE=0), red VALVE_FAULT, dim when idle. */
function StatusBeacon() {
  const pct = useStore(s => s.inletPct);
  const enabled = useStore(s => s.tags.PUMP_ENABLE);
  const fault = useStore(s => s.tags.VALVE_FAULT);
  const color = fault ? '#ef4444' : !enabled ? '#f59e0b' : pct > 0.5 ? '#22c55e' : '#64748b';
  const glow = fault || !enabled || pct > 0.5 ? 1.6 : 0.2;
  return (
    <group position={[4.3, PUMP_Y + MOTOR_R + 0.14, 0]}>
      <mesh position={[0, 0.02, 0]} material={MAT.steelDark}>
        <cylinderGeometry args={[0.06, 0.07, 0.04, 16]} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.12, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={MAT.steelDark}>
        <sphereGeometry args={[0.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

/** Pump + motor skid on the right side of the platform. */
export function PumpSkid() {
  return (
    <group>
      {/* Base plate */}
      <mesh position={[4.1, 0.06, 0]} material={MAT.steelDark}>
        <boxGeometry args={[2.1, 0.12, 1.0]} />
      </mesh>

      {/* Pump: pedestal, volute casing, discharge neck, bearing housing */}
      <mesh position={[PUMP_X, 0.185, 0]} material={MAT.steelDark}>
        <boxGeometry args={[0.32, 0.13, 0.42]} />
      </mesh>
      <mesh position={[PUMP_X, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.volute}>
        <cylinderGeometry args={[0.32, 0.32, 0.26, 32]} />
      </mesh>
      <mesh position={[PUMP_X + 0.02, PUMP_Y + 0.05, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.volute}>
        <torusGeometry args={[0.24, 0.1, 12, 32]} />
      </mesh>
      <mesh position={[PUMP_X, PUMP_Y + 0.33, 0]} material={MAT.volute}>
        <cylinderGeometry args={[0.11, 0.14, 0.16, 20]} />
      </mesh>
      <mesh position={[PUMP_X + 0.23, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.volute}>
        <cylinderGeometry args={[0.11, 0.13, 0.2, 20]} />
      </mesh>
      <mesh position={[PUMP_X + 0.25, 0.27, 0]} material={MAT.steelDark}>
        <boxGeometry args={[0.16, 0.3, 0.3]} />
      </mesh>

      {/* Coupling guard (translucent so the rotating coupling stays visible) */}
      <mesh position={[COUPLING_X, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.guard} renderOrder={2}>
        <cylinderGeometry args={[0.17, 0.17, 0.42, 24, 1, true]} />
      </mesh>
      <mesh position={[COUPLING_X, 0.26, 0]} material={MAT.steelDark}>
        <boxGeometry args={[0.08, 0.28, 0.2]} />
      </mesh>

      {/* Motor: body, end shields, feet, terminal box, cooling fins */}
      <mesh position={[MOTOR_CX, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.motor}>
        <cylinderGeometry args={[MOTOR_R, MOTOR_R, MOTOR_LEN, 32]} />
      </mesh>
      {FINS.map(a => (
        <group key={a} position={[MOTOR_CX, PUMP_Y, 0]} rotation={[a, 0, 0]}>
          <mesh position={[0, MOTOR_R + 0.03, 0]} material={MAT.motor}>
            <boxGeometry args={[MOTOR_LEN - 0.1, 0.06, 0.022]} />
          </mesh>
        </group>
      ))}
      <mesh position={[MOTOR_X0 - 0.02, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.motor}>
        <cylinderGeometry args={[0.2, MOTOR_R + 0.02, 0.08, 32]} />
      </mesh>
      <mesh position={[4.375, 0.19, 0]} material={MAT.steelDark}>
        <boxGeometry args={[0.7, 0.14, 0.56]} />
      </mesh>
      <mesh position={[4.3, PUMP_Y + MOTOR_R + 0.06, 0]} material={MAT.motor}>
        <boxGeometry args={[0.26, 0.16, 0.24]} />
      </mesh>
      {/* Fan cowl (open end, grille ring) */}
      <mesh position={[(MOTOR_X1 + 5.0) / 2, PUMP_Y, 0]} rotation={ALONG_X} material={MAT.steelDark}>
        <cylinderGeometry args={[MOTOR_R + 0.02, MOTOR_R + 0.02, 5.0 - MOTOR_X1, 32, 1, true]} />
      </mesh>
      <mesh position={[5.0, PUMP_Y, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.steelDark}>
        <torusGeometry args={[MOTOR_R + 0.02, 0.02, 8, 40]} />
      </mesh>
      <mesh position={[5.0, PUMP_Y, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.steelDark}>
        <torusGeometry args={[0.16, 0.012, 6, 32]} />
      </mesh>

      <Rotor />
      <StatusBeacon />
    </group>
  );
}
