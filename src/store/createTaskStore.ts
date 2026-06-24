import { create } from 'zustand';

export interface TaskSimState {
  tags: Record<string, boolean | number>;
  timers: Record<string, { elapsed: number; preset: number; done: boolean }>;
  counters: Record<string, { count: number; preset: number; done: boolean }>;
  isRunning: boolean;
  mode: 'AUTO' | 'MANUAL';
  
  toggleSimulation: () => void;
  toggleMode: () => void;
  resetSimulation: () => void;
  setTag: (name: string, value: boolean | number) => void;
  toggleTag: (name: string) => void;
  getTimer: (name: string) => { elapsed: number; preset: number; done: boolean } | undefined;
  getCounter: (name: string) => { count: number; preset: number; done: boolean } | undefined;
  stepSimulation: (dt: number) => void;
}

type SimulateFn = (
  state: Record<string, boolean | number>,
  dt: number,
  actions: {
    setTag: (name: string, value: boolean | number) => void;
    updateTimer: (name: string, active: boolean, preset: number, dt: number) => boolean;
    updateCounter: (name: string, countUp: boolean, reset: boolean, preset: number) => boolean;
    getTimer: (name: string) => { elapsed: number; preset: number; done: boolean } | undefined;
    getCounter: (name: string) => { count: number; preset: number; done: boolean } | undefined;
  }
) => void;

export function createTaskStore(initialTags: Record<string, boolean | number>, simulateFn: SimulateFn) {
  return create<TaskSimState>((set, get) => ({
    tags: { ...initialTags },
    timers: {},
    counters: {},
    isRunning: false,
    mode: 'AUTO',

    toggleSimulation: () => set((state) => ({ isRunning: !state.isRunning })),
    toggleMode: () => set((state) => ({ mode: state.mode === 'AUTO' ? 'MANUAL' : 'AUTO' })),
    resetSimulation: () => set({ tags: { ...initialTags }, isRunning: false, timers: {}, counters: {} }),
    
    setTag: (name, value) => set((state) => ({ tags: { ...state.tags, [name]: value } })),
    toggleTag: (name) => set((state) => {
      const current = state.tags[name];
      if (typeof current === 'boolean') {
        return { tags: { ...state.tags, [name]: !current } };
      }
      return state;
    }),

    getTimer: (name) => get().timers[name],
    getCounter: (name) => get().counters[name],

    stepSimulation: (dt) => {
      if (!get().isRunning) return;

      const currentTags = get().tags;
      
      const updateTimer = (name: string, active: boolean, preset: number, dt: number) => {
        let timer = get().timers[name] || { elapsed: 0, preset, done: false };
        if (!active) {
          timer = { elapsed: 0, preset, done: false };
        } else {
          timer.elapsed = Math.min(timer.elapsed + dt, preset);
          timer.done = timer.elapsed >= preset;
        }
        set((state) => ({ timers: { ...state.timers, [name]: timer } }));
        return timer.done;
      };

      const updateCounter = (name: string, countUp: boolean, reset: boolean, preset: number) => {
        let counter = get().counters[name] as any || { count: 0, preset, done: false, lastCountUp: false };
        if (reset) {
           counter = { count: 0, preset, done: false, lastCountUp: countUp };
        } else {
           if (countUp && !counter.lastCountUp) {
              counter.count = Math.min(counter.count + 1, preset);
              counter.done = counter.count >= preset;
           }
           counter.lastCountUp = countUp;
        }
        set((state) => ({ counters: { ...state.counters, [name]: counter } }));
        return counter.done;
      };

      simulateFn(currentTags, dt, {
        setTag: get().setTag,
        updateTimer,
        updateCounter,
        getTimer: get().getTimer,
        getCounter: get().getCounter
      });
    }
  }));
}
