export class PIDController {
  private kp: number;
  private ki: number;
  private kd: number;
  
  private integral: number = 0;
  private previousError: number = 0;
  private outputMin: number = 0;
  private outputMax: number = 100;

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
  }

  public compute(setpoint: number, processVariable: number, dt: number): number {
    if (dt <= 0) return 0;

    const error = setpoint - processVariable;
    
    // Proportional term
    const P = this.kp * error;

    // Integral term with anti-windup
    this.integral += error * dt;
    const I = this.ki * this.integral;

    // Derivative term
    const derivative = (error - this.previousError) / dt;
    const D = this.kd * derivative;

    // Compute output
    let output = P + I + D;

    // Apply limits and anti-windup strategy
    if (output > this.outputMax) {
      output = this.outputMax;
      // Anti-windup: subtract the excess from integral if Ki is not 0
      if (this.ki !== 0) {
          this.integral -= (output - this.outputMax) / this.ki;
      }
    } else if (output < this.outputMin) {
      output = this.outputMin;
      if (this.ki !== 0) {
          this.integral -= (output - this.outputMin) / this.ki;
      }
    }

    this.previousError = error;

    return output;
  }

  public reset() {
    this.integral = 0;
    this.previousError = 0;
  }
}
