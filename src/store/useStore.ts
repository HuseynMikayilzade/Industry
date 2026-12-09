import { create } from 'zustand';
import { PIDController } from '../lib/pid';

// ─── Process constants ──────────────────────────────────────────────────────────
export const CAPACITY_L = 1000;      // L
export const Q_IN_MAX = 25;          // L/s at inlet 100%
export const Q_OUT_MAX = 20;         // L/s at outlet 100% and level 100% (Torricelli: × sqrt(level/100))
export const LIMITS = { LL: 5, L: 15, H: 85, HH: 95 } as const; // %

/** Valve / pump actuator travel rate (%/s). */
export const VALVE_RATE = 40;
/** Hysteresis (%) for warning alarms and trip interlocks. */
const ALARM_DEADBAND = 1;
const TRIP_DEADBAND = 2;
/** Sensor fault: |PV − model| > 5 % for 3 s. Valve fault: |cmd − pos| > 10 % for 2 s. */
const SENSOR_DEV_LIMIT = 5;
const SENSOR_DEV_TIME = 3;
const VALVE_DEV_LIMIT = 10;
const VALVE_DEV_TIME = 2;
/** Fault injection: frozen sensor reads this far off; jammed valve jumps this far. */
const SENSOR_FAULT_OFFSET = 12;
const VALVE_JAM_OFFSET = 30;

const TREND_SAMPLE_S = 0.5;
const TREND_MAX = 120;

/** Tuned defaults (headless test): 20 % → SP 50 % at outlet 30 % — <1 % overshoot, within ±1 % in ~25 s. */
export const DEFAULT_PID = { kp: 6, ki: 0.2, kd: 0.5 } as const;

// ─── Types ──────────────────────────────────────────────────────────────────────
export type ProcessStatus = 'STABIL' | 'TENZIMLENIR' | 'XEBERDARLIQ' | 'QEZA';
export type ScenarioId = 'HIGH_DEMAND' | 'OVERFLOW' | 'SENSOR_FAULT' | 'VALVE_FAULT' | 'NORMAL';
export type ControlMode = 'AUTO' | 'MANUAL';
export interface TrendPoint { t: number; level: number; setpoint: number; qIn: number; qOut: number }

export interface ProcessTags {
  LOW_LIMIT: boolean;
  HIGH_LIMIT: boolean;
  ALARM_LOW: boolean;
  ALARM_HIGH: boolean;
  MAN_RUN: boolean;
  PUMP_ENABLE: boolean;
  SENSOR_FAULT: boolean;
  VALVE_FAULT: boolean;
}

export interface ProcessFaults { sensorFrozen: boolean; valveStuck: boolean }

export const STATUS_LABELS: Record<ProcessStatus, string> = {
  STABIL: 'STABİL',
  TENZIMLENIR: 'TƏNZİMLƏNİR',
  XEBERDARLIQ: 'XƏBƏRDARLIQ',
  QEZA: 'QƏZA',
};

export type AlarmTag = 'HIGH_LIMIT' | 'LOW_LIMIT' | 'SENSOR_FAULT' | 'VALVE_FAULT' | 'ALARM_HIGH' | 'ALARM_LOW';
export type AlarmKind = 'HH' | 'LL' | 'SENSOR' | 'VALVE' | 'HIGH' | 'LOW';

export interface AlarmDef {
  tag: AlarmTag;
  type: AlarmKind;
  severity: 'critical' | 'warning';
  short: string;
  message: string;
}

/** Ordered most severe first. */
export const ALARM_DEFS: readonly AlarmDef[] = [
  { tag: 'HIGH_LIMIT', type: 'HH', severity: 'critical', short: 'DAŞMA BLOKİROVKASI (HH)', message: `Daşma blokirovkası: L ≥ ${LIMITS.HH}% — nasos dayandırıldı` },
  { tag: 'LOW_LIMIT', type: 'LL', severity: 'critical', short: 'QURU İŞLƏMƏ QORUMASI (LL)', message: `Quru işləmə qoruması: L ≤ ${LIMITS.LL}% — çıxış klapanı bağlandı` },
  { tag: 'SENSOR_FAULT', type: 'SENSOR', severity: 'critical', short: 'SƏVİYYƏ SENSORU XƏTASI', message: 'Səviyyə sensoru xətası: ölçü axın balansı ilə uyğun gəlmir' },
  { tag: 'VALVE_FAULT', type: 'VALVE', severity: 'critical', short: 'GİRİŞ KLAPANI İLİŞİB', message: 'Giriş klapanı ilişib: əmr və faktiki mövqe fərqlidir' },
  { tag: 'ALARM_HIGH', type: 'HIGH', severity: 'warning', short: 'YÜKSƏK SƏVİYYƏ', message: `Yüksək səviyyə xəbərdarlığı: L ≥ ${LIMITS.H}%` },
  { tag: 'ALARM_LOW', type: 'LOW', severity: 'warning', short: 'AŞAĞI SƏVİYYƏ', message: `Aşağı səviyyə xəbərdarlığı: L ≤ ${LIMITS.L}%` },
];

export function getActiveAlarms(tags: ProcessTags): AlarmDef[] {
  return ALARM_DEFS.filter(d => tags[d.tag]);
}

export interface SimulationState {
  // Process variables
  level: number;      // physical level %
  levelPV: number;    // measured level %
  volume: number;     // L
  setpoint: number;   // %
  mode: ControlMode;

  inletCmd: number;   // %
  inletPct: number;   // actual inlet valve / pump position %
  outletCmd: number;  // %
  outletPct: number;  // actual outlet valve position %
  qIn: number;        // L/s
  qOut: number;       // L/s
  netFlow: number;    // L/s
  pidOutput: number;  // %
  /** compat: = inletPct */
  pumpPWM: number;
  /** compat: = outletCmd */
  drainRate: number;

  kp: number;
  ki: number;
  kd: number;

  isRunning: boolean;
  status: ProcessStatus;
  trend: TrendPoint[];
  faults: ProcessFaults;
  tags: ProcessTags;

  // Internal diagnostics (exposed for UI)
  simTime: number;        // s of simulated time
  trendTimer: number;
  frozenPV: number;       // value the frozen sensor reports
  stuckInletPct: number;  // position the jammed valve holds
  sensorDevTime: number;
  valveDevTime: number;

  // Actions
  setSetpoint: (sp: number) => void;
  setPID: (kp: number, ki: number, kd: number) => void;
  setInletCmd: (pct: number) => void;
  setOutletCmd: (pct: number) => void;
  setDrainRate: (pct: number) => void;
  setPumpPWM: (pct: number) => void;
  setMode: (mode: ControlMode) => void;
  toggleMode: () => void;
  toggleSimulation: () => void;
  resetSimulation: () => void;
  runScenario: (id: ScenarioId) => void;
  stepSimulation: (dt: number) => void;
}

// ─── Pure helpers ───────────────────────────────────────────────────────────────
const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

const rampTo = (current: number, target: number, maxDelta: number) => {
  const diff = target - current;
  if (Math.abs(diff) <= maxDelta) return target;
  return current + Math.sign(diff) * maxDelta;
};

const outflow = (outletPct: number, level: number) =>
  (outletPct / 100) * Q_OUT_MAX * Math.sqrt(clamp(level) / 100);

/** Latching comparison with hysteresis. */
const hiTrip = (prev: boolean, value: number, limit: number, band: number) =>
  prev ? value > limit - band : value >= limit;
const loTrip = (prev: boolean, value: number, limit: number, band: number) =>
  prev ? value < limit + band : value <= limit;

interface TagInputs {
  level: number;
  levelPV: number;
  mode: ControlMode;
  sensorFault: boolean;
  valveFault: boolean;
}

/**
 * PLC scan: HH/LL are independent discrete switches on the physical level;
 * H/L warnings come from the level transmitter (PV).
 */
export function evaluateTags(prev: ProcessTags, i: TagInputs): ProcessTags {
  const HIGH_LIMIT = hiTrip(prev.HIGH_LIMIT, i.level, LIMITS.HH, TRIP_DEADBAND);
  const LOW_LIMIT = loTrip(prev.LOW_LIMIT, i.level, LIMITS.LL, TRIP_DEADBAND);
  return {
    HIGH_LIMIT,
    LOW_LIMIT,
    ALARM_HIGH: hiTrip(prev.ALARM_HIGH, i.levelPV, LIMITS.H, ALARM_DEADBAND),
    ALARM_LOW: loTrip(prev.ALARM_LOW, i.levelPV, LIMITS.L, ALARM_DEADBAND),
    MAN_RUN: i.mode === 'MANUAL',
    PUMP_ENABLE: !HIGH_LIMIT,
    SENSOR_FAULT: i.sensorFault,
    VALVE_FAULT: i.valveFault,
  };
}

export function computeStatus(tags: ProcessTags, mode: ControlMode, setpoint: number, levelPV: number): ProcessStatus {
  if (tags.HIGH_LIMIT || tags.LOW_LIMIT || tags.SENSOR_FAULT || tags.VALVE_FAULT) return 'QEZA';
  if (tags.ALARM_LOW || tags.ALARM_HIGH) return 'XEBERDARLIQ';
  if (mode === 'AUTO' && Math.abs(setpoint - levelPV) < 2) return 'STABIL';
  return 'TENZIMLENIR';
}

const EMPTY_TAGS: ProcessTags = {
  LOW_LIMIT: false,
  HIGH_LIMIT: false,
  ALARM_LOW: false,
  ALARM_HIGH: false,
  MAN_RUN: false,
  PUMP_ENABLE: true,
  SENSOR_FAULT: false,
  VALVE_FAULT: false,
};

const INITIAL_LEVEL = 20;
const INITIAL_SP = 50;
const INITIAL_OUTLET = 30;

/** Process state after power-up / reset (operator settings passed in). */
function processInitial(mode: ControlMode, setpoint: number, outletCmd: number) {
  const level = INITIAL_LEVEL;
  const tags = evaluateTags(EMPTY_TAGS, { level, levelPV: level, mode, sensorFault: false, valveFault: false });
  return {
    level,
    levelPV: level,
    volume: (level / 100) * CAPACITY_L,
    inletCmd: 0,
    inletPct: 0,
    outletCmd,
    outletPct: outletCmd,
    qIn: 0,
    qOut: 0,
    netFlow: 0,
    pidOutput: 0,
    pumpPWM: 0,
    drainRate: outletCmd,
    isRunning: false,
    status: computeStatus(tags, mode, setpoint, level),
    trend: [] as TrendPoint[],
    faults: { sensorFrozen: false, valveStuck: false },
    tags,
    simTime: 0,
    trendTimer: 0,
    frozenPV: level,
    stuckInletPct: 0,
    sensorDevTime: 0,
    valveDevTime: 0,
  };
}

const pid = new PIDController(DEFAULT_PID.kp, DEFAULT_PID.ki, DEFAULT_PID.kd);
pid.setLimits(0, 100);

// ─── Store ──────────────────────────────────────────────────────────────────────
export const useStore = create<SimulationState>((set, get) => ({
  ...processInitial('AUTO', INITIAL_SP, INITIAL_OUTLET),
  setpoint: INITIAL_SP,
  mode: 'AUTO',
  kp: DEFAULT_PID.kp,
  ki: DEFAULT_PID.ki,
  kd: DEFAULT_PID.kd,

  setSetpoint: (sp) => {
    const setpoint = clamp(Number.isFinite(sp) ? sp : 0);
    set(s => ({ setpoint, status: computeStatus(s.tags, s.mode, setpoint, s.levelPV) }));
  },

  setPID: (kp, ki, kd) => {
    pid.setParameters(kp, ki, kd);
    set({ kp, ki, kd });
  },

  setInletCmd: (pct) => {
    if (get().mode !== 'MANUAL') return;
    const inletCmd = clamp(pct);
    set({ inletCmd, pidOutput: inletCmd });
  },
  setPumpPWM: (pct) => get().setInletCmd(pct),

  setOutletCmd: (pct) => {
    const outletCmd = clamp(pct);
    set({ outletCmd, drainRate: outletCmd });
  },
  setDrainRate: (pct) => get().setOutletCmd(pct),

  setMode: (mode) => {
    const s = get();
    if (s.mode === mode) return;
    if (mode === 'AUTO') {
      // Bumpless transfer: controller continues from the current command.
      pid.initialize(s.inletCmd, s.setpoint, s.levelPV);
    }
    const tags = { ...s.tags, MAN_RUN: mode === 'MANUAL' };
    set({ mode, tags, pidOutput: s.inletCmd, status: computeStatus(tags, mode, s.setpoint, s.levelPV) });
  },
  toggleMode: () => get().setMode(get().mode === 'AUTO' ? 'MANUAL' : 'AUTO'),

  toggleSimulation: () => {
    const s = get();
    if (!s.isRunning && s.mode === 'AUTO') {
      pid.initialize(s.inletCmd, s.setpoint, s.levelPV);
    }
    set({ isRunning: !s.isRunning });
  },

  resetSimulation: () => {
    const s = get();
    pid.reset();
    set(processInitial(s.mode, s.setpoint, s.outletCmd));
  },

  runScenario: (id) => {
    const s = get();
    switch (id) {
      case 'HIGH_DEMAND':
        set({ outletCmd: 90, drainRate: 90, isRunning: true });
        break;
      case 'OVERFLOW': {
        const tags = { ...s.tags, MAN_RUN: true };
        set({
          mode: 'MANUAL', tags, inletCmd: 100, pidOutput: 100,
          outletCmd: 0, drainRate: 0, isRunning: true,
          status: computeStatus(tags, 'MANUAL', s.setpoint, s.levelPV),
        });
        break;
      }
      case 'SENSOR_FAULT': {
        // Transmitter freezes at a wrong reading (stuck/drifted signal).
        const frozenPV = s.levelPV >= 25 ? s.levelPV - SENSOR_FAULT_OFFSET : s.levelPV + SENSOR_FAULT_OFFSET;
        set({ faults: { ...s.faults, sensorFrozen: true }, frozenPV: clamp(frozenPV), levelPV: clamp(frozenPV), isRunning: true });
        break;
      }
      case 'VALVE_FAULT': {
        // Inlet valve jams: it jumps away from its position and stops following the command.
        const stuck = s.inletPct >= 50 ? s.inletPct - VALVE_JAM_OFFSET : s.inletPct + VALVE_JAM_OFFSET;
        set({ faults: { ...s.faults, valveStuck: true }, stuckInletPct: clamp(stuck), isRunning: true });
        break;
      }
      case 'NORMAL': {
        const levelPV = s.level;
        const mode: ControlMode = 'AUTO';
        const setpoint = INITIAL_SP;
        pid.initialize(s.inletCmd, setpoint, levelPV);
        const tags = evaluateTags(s.tags, { level: s.level, levelPV, mode, sensorFault: false, valveFault: false });
        set({
          faults: { sensorFrozen: false, valveStuck: false },
          sensorDevTime: 0, valveDevTime: 0, frozenPV: levelPV,
          levelPV, mode, setpoint, tags,
          outletCmd: INITIAL_OUTLET, drainRate: INITIAL_OUTLET,
          isRunning: true,
          status: computeStatus(tags, mode, setpoint, levelPV),
        });
        break;
      }
    }
  },

  stepSimulation: (dt) => {
    const s = get();
    if (!s.isRunning || dt <= 0) return;

    // ── 1. Fault detection (on the previous scan's values) ──
    const sensorDevTime = Math.abs(s.levelPV - s.level) > SENSOR_DEV_LIMIT ? s.sensorDevTime + dt : 0;
    const sensorFault = sensorDevTime >= SENSOR_DEV_TIME;

    // ── 2. PLC scan: alarms + interlocks ──
    const scanTags = evaluateTags(s.tags, {
      level: s.level,
      levelPV: s.levelPV,
      mode: s.mode,
      sensorFault,
      valveFault: s.tags.VALVE_FAULT,
    });

    // ── 3. Control: inlet command ──
    let inletCmd = s.inletCmd;
    let pidOutput: number;
    if (!scanTags.PUMP_ENABLE) {
      // Overflow interlock — inlet closed in every mode.
      inletCmd = 0;
      pidOutput = 0;
      if (s.mode === 'AUTO') pid.initialize(0, s.setpoint, s.levelPV);
    } else if (s.mode === 'AUTO') {
      if (scanTags.SENSOR_FAULT) {
        // Measurement can't be trusted: drive inlet to the safe state.
        inletCmd = 0;
        pidOutput = 0;
        pid.initialize(0, s.setpoint, s.levelPV);
      } else {
        pidOutput = pid.compute(s.setpoint, s.levelPV, dt);
        inletCmd = pidOutput;
      }
    } else {
      pidOutput = inletCmd;
    }

    // ── 4. Actuators ──
    const maxTravel = VALVE_RATE * dt;
    const inletPct = s.faults.valveStuck
      ? s.stuckInletPct
      : rampTo(s.inletPct, inletCmd, maxTravel);
    const outletTarget = scanTags.LOW_LIMIT ? 0 : s.outletCmd; // dry-run protection
    const outletPct = rampTo(s.outletPct, outletTarget, maxTravel);

    const valveMoving = Math.abs(inletPct - s.inletPct) > maxTravel * 0.1;
    const valveDevTime = Math.abs(inletCmd - inletPct) > VALVE_DEV_LIMIT && !valveMoving
      ? s.valveDevTime + dt
      : 0;
    const tags: ProcessTags = { ...scanTags, VALVE_FAULT: valveDevTime >= VALVE_DEV_TIME };

    // ── 5. Physics: volume balance ──
    const qIn = (inletPct / 100) * Q_IN_MAX * (tags.PUMP_ENABLE ? 1 : 0);
    const qOut = outflow(outletPct, s.level);
    const volume = clamp(s.volume + (qIn - qOut) * dt, 0, CAPACITY_L);
    const level = (volume / CAPACITY_L) * 100;
    const levelPV = s.faults.sensorFrozen ? s.frozenPV : level;

    // ── 6. Status + trend ──
    const status = computeStatus(tags, s.mode, s.setpoint, levelPV);
    const simTime = s.simTime + dt;
    let trendTimer = s.trendTimer + dt;
    let trend = s.trend;
    if (trendTimer >= TREND_SAMPLE_S - 1e-9) {
      trendTimer -= TREND_SAMPLE_S;
      const point: TrendPoint = { t: simTime, level, setpoint: s.setpoint, qIn, qOut };
      trend = trend.length >= TREND_MAX ? [...trend.slice(trend.length - TREND_MAX + 1), point] : [...trend, point];
    }

    set({
      level, levelPV, volume,
      inletCmd, inletPct, outletPct,
      qIn, qOut, netFlow: qIn - qOut,
      pidOutput, pumpPWM: inletPct,
      tags, status,
      simTime, trendTimer, trend,
      sensorDevTime, valveDevTime,
    });
  },
}));
