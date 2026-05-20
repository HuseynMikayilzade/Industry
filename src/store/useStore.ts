import { create } from 'zustand';
import { PIDController } from '../lib/pid';

interface SimulationState {
  // Process Variables
  level: number; // 0 to 100 (%)
  volume: number; // Liters
  pumpPWM: number; // 0 to 100 (%)
  drainRate: number; // 0 to 100 (%)
  
  // PID Parameters
  setpoint: number;
  kp: number;
  ki: number;
  kd: number;
  
  // PLC Tags
  tags: {
    LOW_LIMIT: boolean;
    HIGH_LIMIT: boolean;
    MAN_RUN: boolean;
    PUMP_ENABLE: boolean;
    ALARM_HIGH: boolean;
    ALARM_LOW: boolean;
  };

  // Simulation Status
  isRunning: boolean;
  mode: 'AUTO' | 'MANUAL';
  
  // Actions
  setLevel: (level: number) => void;
  setDrainRate: (rate: number) => void;
  setSetpoint: (sp: number) => void;
  setPID: (kp: number, ki: number, kd: number) => void;
  setPumpPWM: (pwm: number) => void; // Only effective in MANUAL mode
  toggleSimulation: () => void;
  toggleMode: () => void;
  resetSimulation: () => void;
  stepSimulation: (dt: number) => void;
}

const TANK_CAPACITY_LITERS = 5000;
const MAX_PUMP_RATE = 20; // % per second
const MAX_DRAIN_RATE = 15; // % per second

const pid = new PIDController(2.0, 0.1, 0.5);

export const useStore = create<SimulationState>((set, get) => ({
  level: 20,
  volume: 1000,
  pumpPWM: 0,
  drainRate: 20,
  
  setpoint: 50,
  kp: 2.0,
  ki: 0.1,
  kd: 0.5,
  
  tags: {
    LOW_LIMIT: false,
    HIGH_LIMIT: false,
    MAN_RUN: false,
    PUMP_ENABLE: false,
    ALARM_HIGH: false,
    ALARM_LOW: false,
  },

  isRunning: false,
  mode: 'AUTO',

  setLevel: (level) => set({ level, volume: (level / 100) * TANK_CAPACITY_LITERS }),
  setDrainRate: (drainRate) => set({ drainRate }),
  setSetpoint: (setpoint) => set({ setpoint }),
  setPID: (kp, ki, kd) => {
    pid.setParameters(kp, ki, kd);
    set({ kp, ki, kd });
  },
  setPumpPWM: (pumpPWM) => {
    const { mode } = get();
    if (mode === 'MANUAL') {
      set({ pumpPWM });
    }
  },
  toggleSimulation: () => set((state) => {
    if (!state.isRunning) {
        pid.reset();
    }
    return { isRunning: !state.isRunning };
  }),
  toggleMode: () => set((state) => {
    pid.reset();
    return { mode: state.mode === 'AUTO' ? 'MANUAL' : 'AUTO' };
  }),
  resetSimulation: () => {
    pid.reset();
    set({
      level: 20,
      volume: 1000,
      pumpPWM: 0,
      isRunning: false,
      tags: {
        LOW_LIMIT: false,
        HIGH_LIMIT: false,
        MAN_RUN: false,
        PUMP_ENABLE: false,
        ALARM_HIGH: false,
        ALARM_LOW: false,
      }
    });
  },

  stepSimulation: (dt) => {
    const state = get();
    if (!state.isRunning) return;

    let { level, pumpPWM, tags, mode, setpoint } = state;

    // PLC Logic Evaluation (Before PID)
    tags.LOW_LIMIT = level <= 10;
    tags.HIGH_LIMIT = level >= 90;
    tags.ALARM_LOW = level <= 5;
    tags.ALARM_HIGH = level >= 95;
    tags.MAN_RUN = mode === 'MANUAL';

    // Interlock logic: Disable pump if HIGH_LIMIT is reached (even in manual)
    tags.PUMP_ENABLE = !tags.HIGH_LIMIT;

    // PID Control
    if (mode === 'AUTO') {
      if (tags.PUMP_ENABLE) {
        pumpPWM = pid.compute(setpoint, level, dt);
      } else {
        pumpPWM = 0;
        pid.reset(); // Prevent windup while disabled
      }
    } else {
      if (!tags.PUMP_ENABLE) {
          pumpPWM = 0; // Override manual control if limit reached
      }
    }

    // Process Simulation
    // Inflow from pump, Outflow from drain
    const inflow = (pumpPWM / 100) * MAX_PUMP_RATE * dt;
    const outflow = (state.drainRate / 100) * MAX_DRAIN_RATE * dt;

    level += (inflow - outflow);
    
    // Physical constraints
    if (level < 0) level = 0;
    if (level > 100) level = 100;

    const volume = (level / 100) * TANK_CAPACITY_LITERS;

    set({ level, volume, pumpPWM, tags });
  }
}));
