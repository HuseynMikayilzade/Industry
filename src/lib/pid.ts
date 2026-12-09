/**
 * Discrete PID controller (parallel form) for the water-tank twin.
 *
 * - Integral term is stored in output units, so changing Ki does not bump the output.
 * - Anti-windup: back-calculation using the *unsaturated* output, plus the integrator
 *   is kept inside the output range.
 * - Derivative acts on the measurement (no setpoint kick) and is low-pass filtered.
 * - `initialize()` supports bumpless transfer (MANUAL -> AUTO, resume).
 */
export class PIDController {
  private kp: number;
  private ki: number;
  private kd: number;

  private iTerm = 0;
  private prevPV: number | null = null;
  private dFiltered = 0;
  private outputMin = 0;
  private outputMax = 100;

  /** Back-calculation tracking time constant (s). */
  private trackingTime = 1.0;
  /** Derivative filter time constant (s). */
  private derivativeFilter = 0.5;

  constructor(kp: number, ki: number, kd: number) {
    this.kp = kp;
    this.ki = ki;
    this.kd = kd;
  }

  public setParameters(kp: number, ki: number, kd: number) {
    this.kp = kp;
    this.ki = ki;
    this.kd = kd;
  }

  public setLimits(min: number, max: number) {
    this.outputMin = min;
    this.outputMax = max;
    this.iTerm = this.clamp(this.iTerm);
  }

  private clamp(v: number) {
    return Math.min(this.outputMax, Math.max(this.outputMin, v));
  }

  public compute(setpoint: number, processVariable: number, dt: number): number {
    if (dt <= 0) return this.clamp(this.iTerm);

    const error = setpoint - processVariable;
    const P = this.kp * error;

    // Derivative on measurement (filtered) — a setpoint step produces no kick.
    let rawD = 0;
    if (this.prevPV !== null) {
      rawD = -(processVariable - this.prevPV) / dt;
    }
    const alpha = Math.min(1, dt / Math.max(dt, this.derivativeFilter));
    this.dFiltered += (rawD - this.dFiltered) * alpha;
    const D = this.kd * this.dFiltered;
    this.prevPV = processVariable;

    // Integrate, then back-calculate with the unsaturated output.
    this.iTerm += this.ki * error * dt;
    const unsaturated = P + this.iTerm + D;
    const output = this.clamp(unsaturated);
    const k = Math.min(1, dt / this.trackingTime);
    this.iTerm += (output - unsaturated) * k;
    this.iTerm = this.clamp(this.iTerm);

    return output;
  }

  /**
   * Bumpless initialization: the next output equals `output` (as far as the integrator
   * range allows). When setpoint/pv are given the proportional part is compensated.
   */
  public initialize(output: number, setpoint?: number, processVariable?: number) {
    const p = setpoint !== undefined && processVariable !== undefined
      ? this.kp * (setpoint - processVariable)
      : 0;
    this.iTerm = this.clamp(output - p);
    this.prevPV = processVariable ?? null;
    this.dFiltered = 0;
  }

  public reset() {
    this.iTerm = 0;
    this.prevPV = null;
    this.dFiltered = 0;
  }
}
