import type { SimTags, TimerState } from '../../../store/createTaskStore';

/** Fixed design stage; every visualization is drawn in these px and scaled to fit. */
export const STAGE_W = 420;
export const STAGE_H = 260;

export interface VizProps {
  tags: SimTags;
  timers: Record<string, TimerState>;
}

export const num = (tags: SimTags, name: string): number => {
  const v = tags[name];
  return typeof v === 'number' ? v : 0;
};

export const on = (tags: SimTags, name: string): boolean => tags[name] === true;

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Fraction elapsed/preset of a timer (0 when not yet created). */
export const timerFrac = (t: TimerState | undefined) => (t && t.preset > 0 ? clamp(t.elapsed / t.preset, 0, 1) : 0);
