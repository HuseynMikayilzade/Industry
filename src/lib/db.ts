import Dexie, { type Table } from 'dexie';

export interface HistorianRecord {
  id?: number;
  timestamp: number;
  level: number;
  setpoint: number;
  pumpPWM: number;
  drainRate: number;
  qIn?: number;   // L/s
  qOut?: number;  // L/s
}

export type AlarmType = 'HIGH' | 'LOW' | 'HH' | 'LL' | 'SENSOR' | 'VALVE' | 'SYSTEM';

export interface AlarmRecord {
  id?: number;
  timestamp: number;
  message: string;
  type: AlarmType;
  /**
   * 0 = active/unacknowledged, 1 = acknowledged.
   * Stored as a number: IndexedDB cannot index booleans, so `where('acknowledged').equals(0)`
   * would never match a `false` value.
   */
  acknowledged: 0 | 1;
}

/** Severity colour per alarm type (shared by EventConsole / AlarmPanel). */
export const ALARM_TYPE_COLOR: Record<AlarmType, string> = {
  HH: 'text-rose-400',
  LL: 'text-rose-400',
  SENSOR: 'text-fuchsia-400',
  VALVE: 'text-orange-400',
  HIGH: 'text-amber-400',
  LOW: 'text-amber-400',
  SYSTEM: 'text-cyan-400',
};

export class ScadaDatabase extends Dexie {
  historian!: Table<HistorianRecord, number>;
  alarms!: Table<AlarmRecord, number>;

  constructor() {
    super('ScadaDB');
    this.version(1).stores({
      historian: '++id, timestamp',
      alarms: '++id, timestamp, acknowledged'
    });
  }
}

export const db = new ScadaDatabase();
