import { create } from 'zustand';

export type TagValue = boolean | number;
export type SimTags = Record<string, TagValue>;

export interface TimerState {
  elapsed: number;
  preset: number;
  done: boolean;
  active: boolean;
}

export interface CounterState {
  count: number;
  preset: number;
  done: boolean;
  lastInput: boolean;
}

/** Actions available to a lab simulator during one scan cycle. */
export interface SimActions {
  /** Current value of a tag (includes writes made earlier in this scan). */
  get: (name: string) => TagValue | undefined;
  num: (name: string) => number;
  bool: (name: string) => boolean;
  setTag: (name: string, value: TagValue) => void;
  /** TON: runs while `active`, resets when inactive. Returns Q. */
  ton: (name: string, active: boolean, preset: number) => boolean;
  /** TONR: accumulates while `active`, holds when inactive. Returns Q. */
  tonr: (name: string, active: boolean, preset: number) => boolean;
  resetTimer: (name: string) => void;
  timer: (name: string) => TimerState | undefined;
  /** CTU: counts rising edges of `input`. Returns current count. */
  ctu: (name: string, input: boolean, preset: number) => number;
  resetCounter: (name: string) => void;
}

/** Simulator signature. `prev` is the tag image at the start of the scan. */
export type SimulateFn = (prev: Readonly<SimTags>, dt: number, a: SimActions) => void;

export interface TaskSimState {
  tags: SimTags;
  timers: Record<string, TimerState>;
  counters: Record<string, CounterState>;
  isRunning: boolean;

  toggleSimulation: () => void;
  resetSimulation: () => void;
  setTag: (name: string, value: TagValue) => void;
  toggleTag: (name: string) => void;
  pulseTag: (name: string) => void;
  stepSimulation: (dt: number) => void;
}

export function createTaskStore(initialTags: SimTags, simulate: SimulateFn) {
  return create<TaskSimState>((set, get) => ({
    tags: { ...initialTags },
    timers: {},
    counters: {},
    isRunning: false,

    toggleSimulation: () => set((s) => ({ isRunning: !s.isRunning })),
    resetSimulation: () => set({ tags: { ...initialTags }, isRunning: false, timers: {}, counters: {} }),

    setTag: (name, value) => set((s) => ({ tags: { ...s.tags, [name]: value } })),
    toggleTag: (name) =>
      set((s) => {
        const current = s.tags[name];
        return typeof current === 'boolean' ? { tags: { ...s.tags, [name]: !current } } : s;
      }),
    pulseTag: (name) => set((s) => ({ tags: { ...s.tags, [name]: true } })),

    stepSimulation: (dt) => {
      const state = get();
      if (!state.isRunning) return;

      const prev = state.tags;
      const tags: SimTags = { ...prev };
      const timers: Record<string, TimerState> = { ...state.timers };
      const counters: Record<string, CounterState> = { ...state.counters };

      const runTimer = (name: string, active: boolean, preset: number, retentive: boolean) => {
        const t = timers[name] ?? { elapsed: 0, preset, done: false, active: false };
        let elapsed = t.elapsed;
        if (active) elapsed = Math.min(elapsed + dt, preset);
        else if (!retentive) elapsed = 0;
        const done = elapsed >= preset;
        timers[name] = { elapsed, preset, done, active };
        return done;
      };

      const actions: SimActions = {
        get: (name) => tags[name],
        num: (name) => {
          const v = tags[name];
          return typeof v === 'number' ? v : 0;
        },
        bool: (name) => tags[name] === true,
        setTag: (name, value) => {
          tags[name] = value;
        },
        ton: (name, active, preset) => runTimer(name, active, preset, false),
        tonr: (name, active, preset) => runTimer(name, active, preset, true),
        resetTimer: (name) => {
          const t = timers[name];
          timers[name] = { elapsed: 0, preset: t?.preset ?? 0, done: false, active: false };
        },
        timer: (name) => timers[name],
        ctu: (name, input, preset) => {
          const c = counters[name] ?? { count: 0, preset, done: false, lastInput: false };
          const count = input && !c.lastInput ? c.count + 1 : c.count;
          counters[name] = { count, preset, done: count >= preset, lastInput: input };
          return count;
        },
        resetCounter: (name) => {
          const c = counters[name];
          counters[name] = { count: 0, preset: c?.preset ?? 0, done: false, lastInput: c?.lastInput ?? false };
        },
      };

      simulate(prev, dt, actions);
      set({ tags, timers, counters });
    },
  }));
}

export type TaskStore = ReturnType<typeof createTaskStore>;
