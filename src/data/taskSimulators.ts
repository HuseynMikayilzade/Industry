export const simulateTask1 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let pos = tags['BOX_POS'] || 0;
  if (tags['CONVEYOR_RUN']) pos += 20 * dt; 
  actions.setTag('BOX_POS', pos);
  
  // Boxes are spaced by 50 units. We detect if ANY box is near the sensor (85).
  // A box is at `pos - i*50`. So we check `(pos % 50)`.
  // Wait, if box is at 85, `(pos - i*50) == 85`. So `(pos - 85) % 50 == 0`.
  // To be safe with negative numbers and floats:
  const localPos = ((pos % 50) + 50) % 50; 
  // If sensor is at 85 relative to screen, and we want it to trigger when a box hits 85:
  // A box is at screen position: `bp = pos - i*50`. 
  // If `bp == 85`, then `pos - i*50 == 85` => `pos % 50 == 35`.
  const sensor = localPos >= 34 && localPos <= 36;
  actions.setTag('SENSOR', sensor);

  // LOGIC (State Machine)
  let state = tags['STATE'] || 0; // 0=Moving, 1=Wait 2s, 2=Wait 5s, 3=Wait Clear, 4=Stopped
  
  if (tags['SYS_STOP']) state = 4;

  if (state === 0) {
      actions.setTag('CONVEYOR_RUN', true);
      if (sensor) {
          state = 1;
          // Snap pos so the box is EXACTLY at 85
          // localPos is around 35. We want localPos = 35.
          // pos = Math.floor(pos/50)*50 + 35
          actions.setTag('BOX_POS', Math.floor(pos / 50) * 50 + 35);
          actions.updateTimer('TON_2S', false, 2.0, dt); // Reset timer
      }
  }
  else if (state === 1) {
      actions.setTag('CONVEYOR_RUN', true); 
      const done = actions.updateTimer('TON_2S', true, 2.0, dt);
      if (done) {
          state = 2;
          actions.updateTimer('TON_5S', false, 5.0, dt); // Reset next timer
      }
  }
  else if (state === 2) {
      actions.setTag('CONVEYOR_RUN', false);
      const done = actions.updateTimer('TON_5S', true, 5.0, dt);
      if (done) {
          actions.updateCounter('CTU', true, false, 10);
          const count = actions.getCounter('CTU')?.count || 0;
          actions.setTag('COUNT', count);
          
          if (count >= 10) {
              state = 4;
              actions.setTag('SYS_STOP', true);
          } else {
              state = 3;
          }
      }
  }
  else if (state === 3) {
      actions.setTag('CONVEYOR_RUN', true);
      if (!sensor) {
          state = 0;
          actions.updateCounter('CTU', false, false, 10); // Reset edge
      }
  }
  else if (state === 4) {
      actions.setTag('CONVEYOR_RUN', false);
  }
  
  actions.setTag('STATE', state);
};

export const simulateTask2 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let level = tags['LEVEL'] as number;
  let drain = tags['DRAIN_RATE'] || 0;
  
  if (tags['PUMP1_RUN']) level += 15 * dt;
  if (tags['PUMP2_RUN']) level += 15 * dt;
  level -= (drain / 10) * dt;
  
  level = Math.max(0, Math.min(100, level));
  actions.setTag('LEVEL', level);

  const isLow = level <= 10;
  const isHigh = level >= 90;
  actions.setTag('LOW_LIMIT', isLow);
  actions.setTag('HIGH_LIMIT', isHigh);

  // LOGIC
  let p1 = tags['PUMP1_RUN'];
  let p2 = tags['PUMP2_RUN'];
  let select = tags['SELECT_BIT'] || false;

  if (isHigh) {
    p1 = false;
    p2 = false;
  } else if (isLow && !p1 && !p2) {
    if (select) {
       if (!tags['PUMP2_FAULT']) p2 = true;
       else if (!tags['PUMP1_FAULT']) p1 = true;
    } else {
       if (!tags['PUMP1_FAULT']) p1 = true;
       else if (!tags['PUMP2_FAULT']) p2 = true;
    }
    actions.setTag('SELECT_BIT', !select);
  }

  if (tags['PUMP1_FAULT']) p1 = false;
  if (tags['PUMP2_FAULT']) p2 = false;

  actions.setTag('PUMP1_RUN', p1);
  actions.setTag('PUMP2_RUN', p2);
};

export const simulateTask3 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let temp = tags['TEMP'] as number;
  let fan = tags['FAN_RUN'] as boolean;

  // Environment heats it up to 60C slowly
  if (temp < 60) temp += 2 * dt;
  // Fan cools it down to 10C rapidly
  if (fan && temp > 10) temp -= 5 * dt;
  
  actions.setTag('TEMP', temp);

  // LOGIC
  if (temp > 30) fan = true;
  if (temp < 25) fan = false;

  actions.setTag('FAN_RUN', fan);
  actions.setTag('ALARM_HIGH', temp > 50);
  actions.setTag('SENSOR_FAULT', temp <= -10 || temp >= 110);
};

export const simulateTask4 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let level = tags['LEVEL'] as number;
  let temp = tags['TEMP'] as number;
  
  if (tags['FILL_VALVE']) level += 10 * dt;
  if (tags['DRAIN_VALVE']) level -= 10 * dt;
  level = Math.max(0, Math.min(100, level));
  actions.setTag('LEVEL', level);

  // Mixer heats liquid
  if (tags['MIXER_RUN']) temp += 2 * dt;
  else if (temp > 20) temp -= 0.5 * dt; // natural cooling
  actions.setTag('TEMP', temp);

  // LOGIC
  let phase = tags['PHASE'] as number; // 0=idle, 1=fill, 2=mix, 3=drain
  
  if (phase === 0 && level <= 5) phase = 1;
  
  if (phase === 1) { 
    actions.setTag('FILL_VALVE', true);
    actions.setTag('MIXER_RUN', false);
    actions.setTag('DRAIN_VALVE', false);
    if (level >= 95) phase = 2;
  }
  
  if (phase === 2) { 
    actions.setTag('FILL_VALVE', false);
    actions.setTag('DRAIN_VALVE', false);
    
    if (temp > 40) {
      actions.setTag('MIXER_RUN', false);
      actions.setTag('ALARM', true);
    } else {
      actions.setTag('MIXER_RUN', true);
      actions.setTag('ALARM', false);
    }
    
    const mixDone = actions.updateTimer('MIX_TIMER', true, 10.0, dt);
    if (mixDone) phase = 3;
  } else {
    actions.updateTimer('MIX_TIMER', false, 10.0, dt);
  }
  
  if (phase === 3) { 
    actions.setTag('FILL_VALVE', false);
    actions.setTag('MIXER_RUN', false);
    actions.setTag('DRAIN_VALVE', true);
    if (level <= 5) phase = 0;
  }

  actions.setTag('PHASE', phase);
};

export const simulateTask5 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let pos = tags['BOTTLE_POS'] || 0;
  if (tags['CONVEYOR_RUN']) pos += 20 * dt;
  actions.setTag('BOTTLE_POS', pos);

  // Bottles are spaced by 40 units. Screen position is `bp = pos - i*40 + 10`.
  // Wait, if we want nozzle at 50, and bottle is at 50.
  // `pos - i*40 + 10 == 50` => `pos % 40 == 0`.
  // Let's use `localPos = (pos % 40 + 40) % 40`.
  const localPos = ((pos % 40) + 40) % 40;
  // Sensor detects when localPos is near 0.
  // Wide window: 0-2 or 38-40.
  const sensor = localPos <= 2 || localPos >= 38;
  actions.setTag('SENSOR', sensor);

  // LOGIC (State Machine)
  let state = tags['STATE'] || 0; // 0=Moving, 1=Filling, 2=Wait Clear, 3=Paused
  
  if (tags['PAUSE']) state = 3;

  if (state === 0) {
      actions.setTag('CONVEYOR_RUN', true);
      actions.setTag('FILL_VALVE', false);
      if (sensor) {
          state = 1;
          // Snap exactly to 0 for perfect visual alignment
          const snapPos = Math.round(pos / 40) * 40;
          actions.setTag('BOTTLE_POS', snapPos);
          actions.updateTimer('FILL_TIMER', false, 3.0, dt); // Reset timer
      }
  } 
  else if (state === 1) {
      actions.setTag('CONVEYOR_RUN', false);
      actions.setTag('FILL_VALVE', true);
      
      const done = actions.updateTimer('FILL_TIMER', true, 3.0, dt);
      if (done) {
          actions.setTag('FILL_VALVE', false);
          actions.updateCounter('BOTTLE_COUNT', true, false, 15);
          const count = actions.getCounter('BOTTLE_COUNT')?.count || 0;
          actions.setTag('COUNT', count);
          
          if (count >= 15) {
              state = 3; 
              actions.setTag('PAUSE', true);
          } else {
              state = 2; // Wait for sensor to clear
          }
      }
  }
  else if (state === 2) {
      actions.setTag('CONVEYOR_RUN', true);
      actions.setTag('FILL_VALVE', false);
      if (!sensor) {
          state = 0;
          actions.updateCounter('BOTTLE_COUNT', false, false, 15); // Reset edge
      }
  }
  else if (state === 3) {
      actions.setTag('CONVEYOR_RUN', false);
      actions.setTag('FILL_VALVE', false);
  }
  
  actions.setTag('STATE', state);
};

export const simulateTask6 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let pressure = tags['PRESSURE'] as number;
  let usage = (tags['USAGE'] || 0) as number;
  let compRun = tags['COMP_RUN'] as boolean;
  
  if (compRun) pressure += 1.5 * dt;
  pressure -= (usage / 100) * dt;
  pressure = Math.max(0, Math.min(12, pressure));
  actions.setTag('PRESSURE', pressure);

  // LOGIC
  if (pressure < 5 && !tags['FAULT']) compRun = true;
  if (pressure > 8) compRun = false;

  if (compRun) {
    const maxRun = actions.updateTimer('MAX_RUN', true, 20.0, dt);
    if (maxRun) {
      compRun = false;
      actions.setTag('FAULT', true);
    }
  } else {
    actions.updateTimer('MAX_RUN', false, 20.0, dt);
  }

  actions.setTag('COMP_RUN', compRun);
};

export const simulateTask7 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let levelA = tags['TANK_A_LEVEL'] as number;
  let levelB = tags['TANK_B_LEVEL'] as number;
  let pump = tags['PUMP_RUN'] as boolean;

  levelA += (tags['TANK_A_IN'] || 0) * dt;
  levelB -= (tags['TANK_B_OUT'] || 0) * dt;

  if (pump) {
    levelA -= 10 * dt;
    levelB += 10 * dt;
  }

  levelA = Math.max(0, Math.min(100, levelA));
  levelB = Math.max(0, Math.min(100, levelB));
  actions.setTag('TANK_A_LEVEL', levelA);
  actions.setTag('TANK_B_LEVEL', levelB);

  // LOGIC
  if (levelA >= 95 && levelB <= 5) pump = true;
  if (levelB >= 95 || levelA <= 5) pump = false;

  actions.setTag('PUMP_RUN', pump);

  const alarm = (levelA > 99 && levelB > 99) || (levelA < 1 && levelB < 1);
  actions.setTag('ALARM', alarm);
};

export const simulateTask8 = (tags: any, dt: number, actions: any) => {
  // PHYSICS
  let pos = tags['DOOR_POS'] as number; 
  let openMotor = tags['OPEN_MOTOR'] as boolean;
  let closeMotor = tags['CLOSE_MOTOR'] as boolean;

  if (openMotor) pos += 20 * dt;
  if (closeMotor) pos -= 20 * dt;
  pos = Math.max(0, Math.min(100, pos));
  actions.setTag('DOOR_POS', pos);

  // Simulate random person arriving every 10-15s if we want, but user can click SENSOR TEST
  // Let's rely on HMI SENSOR TEST momentary button for this one.

  // LOGIC
  let sensor = tags['OBJECT_SENSOR'] as boolean;

  if (sensor) {
    openMotor = true;
    closeMotor = false;
    actions.updateTimer('DOOR_WAIT', false, 5.0, dt);
  } else {
    if (pos >= 100) {
      openMotor = false;
      const waitDone = actions.updateTimer('DOOR_WAIT', true, 5.0, dt);
      if (waitDone) closeMotor = true;
    }
    if (pos <= 0) {
      closeMotor = false;
      actions.updateTimer('DOOR_WAIT', false, 5.0, dt);
    }
  }

  actions.setTag('OPEN_MOTOR', openMotor);
  actions.setTag('CLOSE_MOTOR', closeMotor);
};

export const taskSimulators: Record<number, any> = {
  1: simulateTask1,
  2: simulateTask2,
  3: simulateTask3,
  4: simulateTask4,
  5: simulateTask5,
  6: simulateTask6,
  7: simulateTask7,
  8: simulateTask8,
};
