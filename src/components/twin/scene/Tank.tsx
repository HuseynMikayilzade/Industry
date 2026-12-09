import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore, CAPACITY_L, LIMITS, Q_IN_MAX } from '../../../store/useStore';
import { MAT } from './materials';
import {
  GAP_LENGTH,
  GAP_START,
  INLET_NOZZLE_X,
  SHELL_LENGTH,
  SHELL_START,
  TANK_BOTTOM,
  TANK_H,
  TANK_R,
  TANK_TOP,
  WATER_R,
} from './layout';

const levelToY = (pct: number) => TANK_BOTTOM + (Math.min(Math.max(pct, 0), 100) / 100) * TANK_H;

const SCALE_MARKS = [10, 20, 30, 40, 50, 60, 70, 80, 90];
const LIMIT_RINGS = [
  { pct: LIMITS.LL, mat: MAT.limitRed },
  { pct: LIMITS.L, mat: MAT.limitAmber },
  { pct: LIMITS.H, mat: MAT.limitAmber },
  { pct: LIMITS.HH, mat: MAT.limitRed },
];
const LEG_ANGLES = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
const CUT_EDGES = [GAP_START, GAP_START + GAP_LENGTH];
const STREAM_TOP = TANK_TOP - 0.15;

/**
 * Torus arc rotation so that it covers [thetaStart, thetaStart + arc] in CylinderGeometry
 * theta convention (x = sinθ, z = cosθ). A flat torus (rotated +90° about X) spans θ ∈ [π/2 - arc, π/2].
 */
const arcYaw = (thetaStart: number, arc: number) => thetaStart - Math.PI / 2 + arc;

function TankStructure() {
  return (
    <group>
      {/* Base ring on the platform + 4 legs + bottom plate */}
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <torusGeometry args={[1.0, 0.06, 12, 64]} />
      </mesh>
      {LEG_ANGLES.map(a => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh position={[0, 0.31, 1.0]} material={MAT.steelDark}>
            <boxGeometry args={[0.14, 0.62, 0.14]} />
          </mesh>
          <mesh position={[0, 0.015, 1.0]} material={MAT.support}>
            <boxGeometry args={[0.26, 0.03, 0.26]} />
          </mesh>
          {/* Gusset to the bottom plate */}
          <mesh position={[0, 0.57, 0.92]} material={MAT.steelDark}>
            <boxGeometry args={[0.04, 0.1, 0.3]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, TANK_BOTTOM - 0.04, 0]} material={MAT.steelDark}>
        <cylinderGeometry args={[TANK_R + 0.04, TANK_R + 0.04, 0.08, 64]} />
      </mesh>

      {/* 270° steel shell, open towards the camera */}
      <mesh position={[0, TANK_BOTTOM + TANK_H / 2, 0]} material={MAT.steel}>
        <cylinderGeometry args={[TANK_R, TANK_R, TANK_H, 64, 1, true, SHELL_START, SHELL_LENGTH]} />
      </mesh>
      {/* Thin glass panel over the opening */}
      <mesh position={[0, TANK_BOTTOM + TANK_H / 2, 0]} material={MAT.glass} renderOrder={2}>
        <cylinderGeometry args={[TANK_R + 0.004, TANK_R + 0.004, TANK_H, 24, 1, true, GAP_START, GAP_LENGTH]} />
      </mesh>

      {/* Roof: steel sector + glass sector (circle θ = cylinder θ − π/2 after laying flat) */}
      <mesh position={[0, TANK_TOP, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.steel}>
        <circleGeometry args={[TANK_R, 64, SHELL_START - Math.PI / 2, SHELL_LENGTH]} />
      </mesh>
      <mesh position={[0, TANK_TOP + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.glass} renderOrder={2}>
        <circleGeometry args={[TANK_R, 24, GAP_START - Math.PI / 2, GAP_LENGTH]} />
      </mesh>

      {/* Rims and cut-edge frames */}
      <mesh position={[0, TANK_TOP, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <torusGeometry args={[TANK_R, 0.035, 10, 96]} />
      </mesh>
      <mesh position={[0, TANK_BOTTOM, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <torusGeometry args={[TANK_R, 0.035, 10, 96]} />
      </mesh>
      {CUT_EDGES.map(theta => (
        <group key={theta} rotation={[0, theta, 0]}>
          <mesh position={[0, TANK_BOTTOM + TANK_H / 2, TANK_R]} material={MAT.steelDark}>
            <boxGeometry args={[0.06, TANK_H, 0.08]} />
          </mesh>
          <mesh position={[0, TANK_TOP + 0.01, TANK_R / 2]} material={MAT.steelDark}>
            <boxGeometry args={[0.05, 0.05, TANK_R]} />
          </mesh>
        </group>
      ))}

      {/* Level scale every 10% on the inner steel wall */}
      {SCALE_MARKS.map(pct => (
        <group key={pct} position={[0, levelToY(pct), 0]} rotation={[0, arcYaw(SHELL_START, SHELL_LENGTH), 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.scale}>
            <torusGeometry args={[TANK_R - 0.01, pct === 50 ? 0.009 : 0.005, 4, 72, SHELL_LENGTH]} />
          </mesh>
        </group>
      ))}

      {/* Alarm limit rings LL/L (bottom) and H/HH (top) */}
      {LIMIT_RINGS.map(({ pct, mat }) => (
        <mesh key={pct} position={[0, levelToY(pct), 0]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
          <torusGeometry args={[TANK_R - 0.014, 0.012, 6, 96]} />
        </mesh>
      ))}
    </group>
  );
}

function TankLabel() {
  const volume = useStore(s => s.volume);
  const level = useStore(s => s.level);
  return (
    <Html position={[0, TANK_TOP + 0.75, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div className="whitespace-nowrap rounded-md border border-cyan-400/40 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-100 shadow-lg backdrop-blur-sm sm:text-xs">
        {`${Math.round(volume)} / ${CAPACITY_L} L · ${level.toFixed(1)}%`}
      </div>
    </Html>
  );
}

/** Animated contents: water column, waving surface, setpoint ring, inlet stream. */
function TankContents() {
  const level = useStore(s => s.level);
  const setpoint = useStore(s => s.setpoint);
  const qIn = useStore(s => s.qIn);

  const columnRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const surfaceGeoRef = useRef<THREE.RingGeometry>(null);
  const spRef = useRef<THREE.Mesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const streamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  // Initial Y only; later setpoint changes are eased in useFrame (a changing prop would snap it)
  const [spInitialY] = useState(() => levelToY(setpoint));
  const heightRef = useRef((Math.min(Math.max(level, 0), 100) / 100) * TANK_H);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const k = 1 - Math.exp(-dt * 3);
    const targetH = (Math.min(Math.max(level, 0), 100) / 100) * TANK_H;
    heightRef.current += (targetH - heightRef.current) * k;
    const h = heightRef.current;
    const hasWater = h > 0.004;
    const surfaceY = TANK_BOTTOM + h;
    const inFrac = Math.min(Math.max(qIn / Q_IN_MAX, 0), 1);

    const column = columnRef.current;
    if (column) {
      column.scale.y = Math.max(h, 0.0001);
      column.visible = hasWater;
    }

    const surface = surfaceRef.current;
    const geo = surfaceGeoRef.current;
    if (surface && geo) {
      surface.visible = hasWater;
      surface.position.y = surfaceY;
      // Analytic wave height + normal per vertex (local XY plane, displacement along local Z)
      const t = state.clock.elapsedTime;
      const amp = 0.008 + 0.03 * inFrac;
      const pos = geo.attributes.position;
      const nor = geo.attributes.normal;
      const pa = pos.array as Float32Array;
      const na = nor.array as Float32Array;
      for (let i = 0; i < pos.count; i++) {
        const j = i * 3;
        const x = pa[j];
        const y = pa[j + 1];
        const p1 = x * 3.1 + t * 1.7;
        const p2 = y * 2.6 - t * 1.3;
        const p3 = (x + y) * 4.3 + t * 2.4;
        const s1 = Math.sin(p1);
        const c1 = Math.cos(p1);
        const s2 = Math.sin(p2);
        const c2 = Math.cos(p2);
        const s3 = Math.sin(p3);
        const c3 = Math.cos(p3);
        pa[j + 2] = amp * (s1 * c2 + 0.35 * s3);
        const dx = amp * (3.1 * c1 * c2 + 0.35 * 4.3 * c3);
        const dy = amp * (-2.6 * s1 * s2 + 0.35 * 4.3 * c3);
        const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
        na[j] = -dx * inv;
        na[j + 1] = -dy * inv;
        na[j + 2] = inv;
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
    }

    const sp = spRef.current;
    if (sp) sp.position.y += (levelToY(setpoint) - sp.position.y) * (1 - Math.exp(-dt * 6));

    const stream = streamRef.current;
    const streamMat = streamMatRef.current;
    if (stream && streamMat) {
      const len = STREAM_TOP - surfaceY;
      stream.visible = inFrac > 0.005 && len > 0.02;
      stream.scale.set(0.4 + 0.6 * inFrac, Math.max(len, 0.001), 0.4 + 0.6 * inFrac);
      stream.position.y = surfaceY + len / 2;
      streamMat.opacity = 0.25 + 0.45 * inFrac;
    }
  });

  return (
    <group>
      {/* Water column: unit-height cylinder scaled to the current level */}
      <group ref={columnRef} position={[0, TANK_BOTTOM, 0]}>
        <mesh position={[0, 0.5, 0]} material={MAT.water} renderOrder={1}>
          <cylinderGeometry args={[WATER_R, WATER_R, 1, 64, 1, true]} />
        </mesh>
      </group>
      <mesh ref={surfaceRef} rotation={[-Math.PI / 2, 0, 0]} material={MAT.waterSurface} frustumCulled={false} renderOrder={1}>
        <ringGeometry ref={surfaceGeoRef} args={[0, WATER_R, 48, 6]} />
      </mesh>

      {/* Setpoint ring */}
      <mesh ref={spRef} position={[0, spInitialY, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.setpoint}>
        <torusGeometry args={[TANK_R - 0.02, 0.018, 8, 96]} />
      </mesh>

      {/* Falling stream from the inlet nozzle to the water surface */}
      <mesh ref={streamRef} position={[INLET_NOZZLE_X, STREAM_TOP, 0]} visible={false}>
        <cylinderGeometry args={[0.045, 0.06, 1, 12, 1, true]} />
        <meshStandardMaterial
          ref={streamMatRef}
          color="#7fe3ff"
          emissive="#1a8fbf"
          emissiveIntensity={0.5}
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function Tank() {
  return (
    <group>
      <TankStructure />
      <TankContents />
      <TankLabel />
    </group>
  );
}
