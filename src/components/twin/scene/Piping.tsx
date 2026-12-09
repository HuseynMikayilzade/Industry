import { MAT } from './materials';
import {
  DRAIN_X,
  ELBOW_R,
  FLANGE_R,
  FLANGE_T,
  INLET_NOZZLE_X,
  INLET_VALVE_Y,
  OUTLET_ELBOW_X,
  OUTLET_VALVE_X,
  OUTLET_Y,
  PIPE_R,
  PUMP_X,
  PUMP_Y,
  RISER_TOP,
  RUN_Y,
  SUCTION_X,
  TANK_R,
  TANK_TOP,
  VALVE_HALF,
} from './layout';

type Axis = 'x' | 'y';
type V3 = [number, number, number];

const AXIS_ROT: Record<Axis, V3> = { x: [0, 0, Math.PI / 2], y: [0, 0, 0] };

/** Straight pipe between two points that differ along one axis only. */
function Pipe({ from, to }: { from: V3; to: V3 }) {
  const axis: Axis = from[0] !== to[0] ? 'x' : 'y';
  const i = axis === 'x' ? 0 : 1;
  const len = Math.abs(to[i] - from[i]);
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return (
    <mesh position={mid} rotation={AXIS_ROT[axis]} material={MAT.pipe}>
      <cylinderGeometry args={[PIPE_R, PIPE_R, len, 20]} />
    </mesh>
  );
}

function Flange({ at, axis }: { at: V3; axis: Axis }) {
  return (
    <mesh position={at} rotation={AXIS_ROT[axis]} material={MAT.flange}>
      <cylinderGeometry args={[FLANGE_R, FLANGE_R, FLANGE_T, 24]} />
    </mesh>
  );
}

/** 90° long-radius elbow in the XY plane; covers angles [phi, phi + π/2] around (cx, cy). */
function Elbow({ cx, cy, phi }: { cx: number; cy: number; phi: number }) {
  return (
    <mesh position={[cx, cy, 0]} rotation={[0, 0, phi]} material={MAT.pipe}>
      <torusGeometry args={[ELBOW_R, PIPE_R, 14, 20, Math.PI / 2]} />
    </mesh>
  );
}

/** Pipe support standing on the platform with a saddle + U-clamp around a pipe running along X. */
function Support({ x, pipeY }: { x: number; pipeY: number }) {
  const postTop = pipeY - PIPE_R - 0.04;
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.015, 0]} material={MAT.support}>
        <boxGeometry args={[0.32, 0.03, 0.32]} />
      </mesh>
      <mesh position={[0, postTop / 2, 0]} material={MAT.support}>
        <boxGeometry args={[0.1, postTop, 0.1]} />
      </mesh>
      {/* Gussets at the foot */}
      <mesh position={[0, 0.09, 0]} material={MAT.support}>
        <boxGeometry args={[0.26, 0.12, 0.03]} />
      </mesh>
      <mesh position={[0, 0.09, 0]} material={MAT.support}>
        <boxGeometry args={[0.03, 0.12, 0.26]} />
      </mesh>
      {/* Saddle under the pipe */}
      <mesh position={[0, postTop + 0.02, 0]} material={MAT.support}>
        <boxGeometry args={[0.14, 0.04, 0.3]} />
      </mesh>
      {/* U-clamp over the pipe (ring in the YZ plane, upper half) */}
      <mesh position={[0, pipeY, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.clamp}>
        <torusGeometry args={[PIPE_R + 0.012, 0.012, 6, 16, Math.PI]} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[0, (pipeY + postTop + 0.04) / 2, s * (PIPE_R + 0.012)]} material={MAT.clamp}>
          <cylinderGeometry args={[0.012, 0.012, pipeY - postTop - 0.04, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/** Reinforcement pad where a nozzle passes through the tank wall/roof. */
function NozzlePad({ at, axis }: { at: V3; axis: Axis }) {
  return (
    <mesh position={at} rotation={AXIS_ROT[axis]} material={MAT.steelDark}>
      <cylinderGeometry args={[PIPE_R + 0.07, PIPE_R + 0.07, 0.03, 20]} />
    </mesh>
  );
}

function InletLine() {
  const sx = SUCTION_X;
  const ex = SUCTION_X + ELBOW_R; // suction elbow horizontal end
  const valveLo = INLET_VALVE_Y - VALVE_HALF;
  const valveHi = INLET_VALVE_Y + VALVE_HALF;
  const runStart = PUMP_X - ELBOW_R;
  const runEnd = INLET_NOZZLE_X + ELBOW_R;
  return (
    <group>
      {/* Supply: floor flange → vertical stub → elbow → pump suction */}
      <mesh position={[sx, 0.025, 0]} material={MAT.flange}>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 24]} />
      </mesh>
      <Pipe from={[sx, 0.05, 0]} to={[sx, PUMP_Y - ELBOW_R, 0]} />
      <Flange at={[sx, PUMP_Y - ELBOW_R, 0]} axis="y" />
      <Elbow cx={ex} cy={PUMP_Y - ELBOW_R} phi={Math.PI / 2} />
      <Flange at={[ex, PUMP_Y, 0]} axis="x" />
      <Pipe from={[ex, PUMP_Y, 0]} to={[PUMP_X - 0.13, PUMP_Y, 0]} />
      <Flange at={[PUMP_X - 0.16, PUMP_Y, 0]} axis="x" />

      {/* Discharge riser with inlet valve */}
      <Pipe from={[PUMP_X, 0.8, 0]} to={[PUMP_X, valveLo, 0]} />
      <Flange at={[PUMP_X, 0.95, 0]} axis="y" />
      <Flange at={[PUMP_X, valveLo - FLANGE_T / 2, 0]} axis="y" />
      <Flange at={[PUMP_X, valveHi + FLANGE_T / 2, 0]} axis="y" />
      <Pipe from={[PUMP_X, valveHi, 0]} to={[PUMP_X, RISER_TOP, 0]} />
      <Flange at={[PUMP_X, RISER_TOP, 0]} axis="y" />

      {/* Top run → elbow → tank top nozzle */}
      <Elbow cx={runStart} cy={RISER_TOP} phi={0} />
      <Flange at={[runStart, RUN_Y, 0]} axis="x" />
      <Pipe from={[runStart, RUN_Y, 0]} to={[runEnd, RUN_Y, 0]} />
      <Flange at={[runEnd, RUN_Y, 0]} axis="x" />
      <Elbow cx={runEnd} cy={RISER_TOP} phi={Math.PI / 2} />
      <Flange at={[INLET_NOZZLE_X, RISER_TOP, 0]} axis="y" />
      <Pipe from={[INLET_NOZZLE_X, RISER_TOP, 0]} to={[INLET_NOZZLE_X, TANK_TOP - 0.15, 0]} />
      <Flange at={[INLET_NOZZLE_X, TANK_TOP + 0.1, 0]} axis="y" />
      <NozzlePad at={[INLET_NOZZLE_X, TANK_TOP + 0.015, 0]} axis="y" />

      <Support x={(runStart + runEnd) / 2} pipeY={RUN_Y} />
    </group>
  );
}

function OutletLine() {
  const nozzleEnd = -TANK_R - 0.25;
  const valveHi = OUTLET_VALVE_X + VALVE_HALF;
  const valveLo = OUTLET_VALVE_X - VALVE_HALF;
  return (
    <group>
      {/* Tank bottom side nozzle */}
      <Pipe from={[-TANK_R + 0.12, OUTLET_Y, 0]} to={[valveHi, OUTLET_Y, 0]} />
      <NozzlePad at={[-TANK_R - 0.015, OUTLET_Y, 0]} axis="x" />
      <Flange at={[nozzleEnd, OUTLET_Y, 0]} axis="x" />
      <Flange at={[valveHi + FLANGE_T / 2, OUTLET_Y, 0]} axis="x" />
      <Flange at={[valveLo - FLANGE_T / 2, OUTLET_Y, 0]} axis="x" />
      <Pipe from={[valveLo, OUTLET_Y, 0]} to={[OUTLET_ELBOW_X, OUTLET_Y, 0]} />
      <Flange at={[OUTLET_ELBOW_X, OUTLET_Y, 0]} axis="x" />
      <Elbow cx={OUTLET_ELBOW_X} cy={OUTLET_Y - ELBOW_R} phi={Math.PI / 2} />
      <Flange at={[DRAIN_X, OUTLET_Y - ELBOW_R, 0]} axis="y" />
      <Pipe from={[DRAIN_X, OUTLET_Y - ELBOW_R, 0]} to={[DRAIN_X, 0.2, 0]} />

      {/* Drain hub / funnel on the platform */}
      <mesh position={[DRAIN_X, 0.02, 0]} material={MAT.flange}>
        <cylinderGeometry args={[0.24, 0.26, 0.04, 28]} />
      </mesh>
      <mesh position={[DRAIN_X, 0.19, 0]} material={MAT.steel}>
        <cylinderGeometry args={[0.27, 0.15, 0.3, 28, 1, true]} />
      </mesh>
      <mesh position={[DRAIN_X, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <torusGeometry args={[0.27, 0.02, 8, 32]} />
      </mesh>

      <Support x={(valveLo + OUTLET_ELBOW_X) / 2} pipeY={OUTLET_Y} />
    </group>
  );
}

/** All static piping: supply/discharge line on the right, outlet/drain line on the left. */
export function Piping() {
  return (
    <group>
      <InletLine />
      <OutletLine />
    </group>
  );
}
