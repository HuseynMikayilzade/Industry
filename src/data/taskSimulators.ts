import type { SimulateFn } from '../store/createTaskStore';
import { BOTTLE, CONVEYOR, mod } from './simConstants';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * Lab 1 — Conveyor: the sensor's rising edge counts the product (CTU) and starts
 * TON 2s while the belt keeps running; then the belt stops for TON 5s and
 * restarts. After the 10th product the system stops completely.
 */
export const simulateTask1: SimulateFn = (prev, dt, a) => {
  // Physics (uses outputs from previous scan)
  let pos = a.num('BOX_POS');
  if (prev.CONVEYOR_RUN) pos += CONVEYOR.SPEED * dt;
  a.setTag('BOX_POS', pos);

  const sensor = mod(pos, CONVEYOR.SPACING) < CONVEYOR.WINDOW;
  a.setTag('SENSOR', sensor);
  const rising = sensor && !prev.SENSOR;

  // CTU on sensor input
  const count = a.ctu('CTU', sensor, 10);
  a.setTag('COUNT', count);

  let tDelay = a.bool('T_DELAY');
  let tWait = a.bool('T_WAIT');
  let sysStop = a.bool('SYS_STOP');

  if (rising && !tDelay && !tWait && !sysStop) tDelay = true;

  const delayDone = a.ton('TON_2S', tDelay, 2);
  if (delayDone) {
    tDelay = false;
    if (count >= 10) sysStop = true;
    else tWait = true;
  }

  const waitDone = a.ton('TON_5S', tWait, 5);
  if (waitDone) tWait = false;

  a.setTag('T_DELAY', tDelay);
  a.setTag('T_WAIT', tWait);
  a.setTag('SYS_STOP', sysStop);
  a.setTag('CONVEYOR_RUN', !sysStop && !tWait);
};

/**
 * Lab 2 — Tank level with two pumps: LOW sets demand, HIGH resets it. At demand
 * start the healthy pump with fewer run-seconds is selected; if the running
 * pump faults, the other one takes over immediately.
 */
export const simulateTask2: SimulateFn = (prev, dt, a) => {
  let level = a.num('LEVEL');
  const drain = a.num('DRAIN_RATE');
  if (prev.PUMP1_RUN) level += 4 * dt;
  if (prev.PUMP2_RUN) level += 4 * dt;
  level -= (drain / 100) * 3 * dt;
  level = clamp(level, 0, 100);
  a.setTag('LEVEL', level);

  if (prev.PUMP1_RUN) a.setTag('P1_HOURS', a.num('P1_HOURS') + dt);
  if (prev.PUMP2_RUN) a.setTag('P2_HOURS', a.num('P2_HOURS') + dt);

  const low = level <= 20;
  const high = level >= 90;
  a.setTag('LOW_LIMIT', low);
  a.setTag('HIGH_LIMIT', high);

  const f1 = a.bool('PUMP1_FAULT');
  const f2 = a.bool('PUMP2_FAULT');

  let demand = a.bool('DEMAND');
  let select = a.bool('SELECT_BIT');
  if (low && !demand) {
    demand = true;
    // Pick the pump that has run less (tie → pump 1)
    select = a.num('P2_HOURS') < a.num('P1_HOURS');
  }
  if (high) demand = false;

  // Automatic fail-over
  if (!select && f1 && !f2) select = true;
  if (select && f2 && !f1) select = false;

  a.setTag('DEMAND', demand);
  a.setTag('SELECT_BIT', select);
  a.setTag('PUMP1_RUN', demand && !select && !f1);
  a.setTag('PUMP2_RUN', demand && select && !f2);
  a.setTag('ALARM', f1 && f2);
};

/**
 * Lab 3 — Temperature: fan ON above 30 °C, OFF below 25 °C (hysteresis),
 * alarm above 50 °C. A broken sensor reads the range limit → SENSOR_FAULT,
 * fan forced ON (fail-safe).
 */
export const simulateTask3: SimulateFn = (prev, dt, a) => {
  let real = a.num('TEMP_REAL');
  const heat = a.num('HEAT');
  const target = 20 + heat * 0.8;
  real += (target - real) * 0.12 * dt;
  if (prev.FAN_RUN) real -= 4 * dt;
  real = clamp(real, -5, 105);
  a.setTag('TEMP_REAL', real);

  const reading = a.bool('SENSOR_BREAK') ? -10 : clamp(real, -9.9, 109.9);
  a.setTag('TEMP', reading);

  const fault = reading <= -10 || reading >= 110;
  let fan = a.bool('FAN_RUN');
  if (fault) {
    fan = true;
  } else {
    if (reading > 30) fan = true;
    if (reading < 25) fan = false;
  }

  a.setTag('SENSOR_FAULT', fault);
  a.setTag('FAN_RUN', fan);
  a.setTag('ALARM_HIGH', !fault && reading > 50);
};

/**
 * Lab 4 — Fill → mix (10 s, retentive) → drain. Temperature > 40 °C stops the
 * mixer and raises the alarm; mixing resumes once it cools to ≤ 38 °C.
 */
export const simulateTask4: SimulateFn = (prev, dt, a) => {
  let level = a.num('LEVEL');
  if (prev.FILL_VALVE) level += 8 * dt;
  if (prev.DRAIN_VALVE) level -= 8 * dt;
  level = clamp(level, 0, 100);
  a.setTag('LEVEL', level);

  let temp = a.num('TEMP');
  if (prev.MIXER_RUN) temp += 0.6 * dt;
  else if (temp > 22) temp -= 0.5 * dt;
  a.setTag('TEMP', temp);

  const lowSw = level <= 5;
  const highSw = level >= 95;
  a.setTag('LOW_SW', lowSw);
  a.setTag('HIGH_SW', highSw);

  const alarm = prev.ALARM ? temp > 38 : temp > 40;
  a.setTag('ALARM', alarm);

  let phase = a.num('PHASE');
  if (phase === 0 && lowSw) phase = 1;
  if (phase === 1 && highSw) phase = 2;

  const mixing = phase === 2 && !alarm;
  if (phase === 2) {
    const done = a.tonr('MIX_TIMER', mixing, 10);
    if (done) {
      phase = 3;
      a.resetTimer('MIX_TIMER');
    }
  }
  if (phase === 3 && lowSw) {
    phase = 0;
    a.setTag('CYCLES', a.num('CYCLES') + 1);
  }

  a.setTag('PHASE', phase);
  a.setTag('FILL_VALVE', phase === 1);
  a.setTag('MIXER_RUN', phase === 2 && !alarm);
  a.setTag('DRAIN_VALVE', phase === 3);
};

/**
 * Lab 5 — Bottle filling: sensor rising edge stops the belt, valve opens for
 * 3 s, then the belt continues. After 15 bottles the line pauses until DAVAM.
 */
export const simulateTask5: SimulateFn = (prev, dt, a) => {
  if (a.bool('CMD_RESUME')) {
    a.setTag('CMD_RESUME', false);
    a.resetCounter('BOTTLE_CTU');
    a.setTag('COUNT', 0);
    a.setTag('PAUSE', false);
  }

  let pos = a.num('BOTTLE_POS');
  if (prev.CONVEYOR_RUN) pos += BOTTLE.SPEED * dt;

  const local = mod(pos, BOTTLE.SPACING);
  const sensor = local < BOTTLE.WINDOW;
  const rising = sensor && !prev.SENSOR;
  a.setTag('SENSOR', sensor);

  const pause = a.bool('PAUSE');
  let filling = a.bool('FILL_VALVE');
  if (rising && !pause && !filling) {
    filling = true;
    pos -= local; // bottle exactly under the nozzle
  }
  a.setTag('BOTTLE_POS', pos);

  const done = a.ton('FILL_TIMER', filling, 3);
  if (done) filling = false;

  const count = a.ctu('BOTTLE_CTU', done, 15);
  a.setTag('COUNT', count);
  const paused = pause || count >= 15;

  a.setTag('PAUSE', paused);
  a.setTag('FILL_VALVE', filling);
  a.setTag('CONVEYOR_RUN', !filling && !paused);
};

/**
 * Lab 6 — Compressor: < 5 bar start, > 8 bar stop. Max 20 s continuous run,
 * then 5 s forced rest. While running, if pressure rises < 0.2 bar in 5 s a
 * leak FAULT is latched (reset with XƏTA SIFIRLA).
 */
export const simulateTask6: SimulateFn = (prev, dt, a) => {
  let pressure = a.num('PRESSURE');
  if (prev.COMP_RUN) pressure += 1.5 * dt;
  pressure -= ((a.num('USAGE') / 100) * 1.4 + (a.bool('LEAK') ? 1.6 : 0)) * dt;
  pressure = clamp(pressure, 0, 12);
  a.setTag('PRESSURE', pressure);

  let fault = a.bool('FAULT');
  if (a.bool('CMD_RESET')) {
    a.setTag('CMD_RESET', false);
    fault = false;
    a.resetTimer('CHECK_TIMER');
  }

  let demand = a.bool('DEMAND');
  if (pressure < 5) demand = true;
  if (pressure > 8) demand = false;

  let rest = a.bool('REST');
  if (a.ton('REST_TIMER', rest, 5)) rest = false;

  let run = demand && !rest && !fault;
  if (a.ton('RUN_TIMER', run, 20)) {
    rest = true;
    run = false;
  }
  a.setTag('RUN_TIME', a.timer('RUN_TIMER')?.elapsed ?? 0);

  // Leak / no-pressure-rise supervision
  if (run && prev.COMP_RUN) {
    if (a.ton('CHECK_TIMER', true, 5)) {
      if (pressure - a.num('P_REF') < 0.2) {
        fault = true;
        run = false;
      }
      a.setTag('P_REF', pressure);
      a.resetTimer('CHECK_TIMER');
    }
  } else {
    a.setTag('P_REF', pressure);
    a.ton('CHECK_TIMER', false, 5);
  }

  a.setTag('DEMAND', demand);
  a.setTag('REST', rest);
  a.setTag('FAULT', fault);
  a.setTag('COMP_RUN', run);
};

/**
 * Lab 7 — Transfer A → B: A full AND B empty → pump Set; B full OR A empty →
 * Reset. HIGH and LOW active together on one tank = sensor conflict → ALARM,
 * pump stopped.
 */
export const simulateTask7: SimulateFn = (prev, dt, a) => {
  let levelA = a.num('TANK_A_LEVEL');
  let levelB = a.num('TANK_B_LEVEL');
  levelA += a.num('TANK_A_IN') * dt;
  levelB -= a.num('TANK_B_OUT') * dt;
  if (prev.PUMP_RUN && levelA > 0) {
    const moved = Math.min(10 * dt, levelA);
    levelA -= moved;
    levelB += moved;
  }
  levelA = clamp(levelA, 0, 100);
  levelB = clamp(levelB, 0, 100);
  a.setTag('TANK_A_LEVEL', levelA);
  a.setTag('TANK_B_LEVEL', levelB);

  const aHigh = levelA >= 95;
  const aLow = levelA <= 5;
  const bHigh = levelB >= 95 || a.bool('SENSOR_FAIL'); // stuck sensor injection
  const bLow = levelB <= 5;
  a.setTag('A_HIGH', aHigh);
  a.setTag('A_LOW', aLow);
  a.setTag('B_HIGH', bHigh);
  a.setTag('B_LOW', bLow);

  const alarm = (aHigh && aLow) || (bHigh && bLow);
  a.setTag('ALARM', alarm);

  let pump = a.bool('PUMP_RUN');
  if (aHigh && bLow && !alarm) pump = true;
  if (bHigh || aLow || alarm) pump = false;
  a.setTag('PUMP_RUN', pump);
};

/**
 * Lab 8 — Automatic door: sensor opens (until OPEN limit), 5 s after reaching
 * OPEN limit with no object the door closes; sensor while closing reopens.
 * Motors are interlocked.
 */
export const simulateTask8: SimulateFn = (prev, dt, a) => {
  let pos = a.num('DOOR_POS');
  if (prev.OPEN_MOTOR) pos += 25 * dt;
  if (prev.CLOSE_MOTOR) pos -= 20 * dt;
  pos = clamp(pos, 0, 100);
  a.setTag('DOOR_POS', pos);

  const lsOpen = pos >= 100;
  const lsClosed = pos <= 0;
  a.setTag('LS_OPEN', lsOpen);
  a.setTag('LS_CLOSED', lsClosed);

  const sensor = a.bool('OBJECT_SENSOR');
  let open = a.bool('OPEN_MOTOR');
  let close = a.bool('CLOSE_MOTOR');

  if (sensor) {
    close = false;
    open = !lsOpen;
  } else if (open && lsOpen) {
    open = false;
  }

  const waiting = lsOpen && !sensor && !open && !close;
  if (a.ton('DOOR_TIMER', waiting, 5)) close = true;
  if (close && lsClosed) close = false;
  if (open) close = false; // interlock

  a.setTag('OPEN_MOTOR', open);
  a.setTag('CLOSE_MOTOR', close);
};

export const taskSimulators: Record<number, SimulateFn> = {
  1: simulateTask1,
  2: simulateTask2,
  3: simulateTask3,
  4: simulateTask4,
  5: simulateTask5,
  6: simulateTask6,
  7: simulateTask7,
  8: simulateTask8,
};
