import { useEffect } from 'react';
import { db, type AlarmType } from '../lib/db';
import { ALARM_DEFS, STATUS_LABELS, useStore, type SimulationState } from '../store/useStore';

/** Adds an unacknowledged alarm unless one of the same type is still unacknowledged. */
async function raiseAlarm(type: AlarmType, message: string, pending: Set<AlarmType>) {
  if (pending.has(type)) return;
  pending.add(type);
  try {
    const existing = await db.alarms
      .where('acknowledged').equals(0)
      .and(a => a.type === type)
      .count();
    if (existing === 0) {
      await db.alarms.add({ timestamp: Date.now(), message, type, acknowledged: 0 });
    }
  } catch (err) {
    console.error('Alarm logger error:', err);
  } finally {
    pending.delete(type);
  }
}

function logSystem(message: string) {
  db.alarms
    .add({ timestamp: Date.now(), message, type: 'SYSTEM', acknowledged: 1 })
    .catch(err => console.error('Alarm logger error:', err));
}

/**
 * Writes Dexie alarm records on the rising edge of every alarm/fault tag and logs
 * operator events (start/stop, mode, status). Call once in the Dashboard.
 */
export function useAlarmLogger() {
  useEffect(() => {
    const pending = new Set<AlarmType>();

    const check = (state: SimulationState, prev: SimulationState | null) => {
      for (const def of ALARM_DEFS) {
        if (state.tags[def.tag] && !(prev?.tags[def.tag])) {
          void raiseAlarm(def.type, def.message, pending);
        }
      }
      if (!prev) return;
      if (state.isRunning !== prev.isRunning) {
        logSystem(state.isRunning ? 'Simulyasiya başladıldı' : 'Simulyasiya dayandırıldı');
      }
      if (state.mode !== prev.mode) {
        logSystem(`Rejim dəyişdi: ${state.mode === 'AUTO' ? 'AVTO' : 'ƏL'}`);
      }
      if (state.status !== prev.status && state.status === 'STABIL') {
        logSystem(`Proses ${STATUS_LABELS.STABIL}: səviyyə hədəfdə (${state.setpoint.toFixed(0)}%)`);
      }
    };

    // Alarms that are already active when the dashboard mounts.
    check(useStore.getState(), null);
    return useStore.subscribe((state, prev) => check(state, prev));
  }, []);
}
