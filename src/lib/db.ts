import Dexie, { type Table } from 'dexie';

export interface HistorianRecord {
  id?: number;
  timestamp: number;
  level: number;
  setpoint: number;
  pumpPWM: number;
  drainRate: number;
}

export interface AlarmRecord {
  id?: number;
  timestamp: number;
  message: string;
  type: 'HIGH' | 'LOW' | 'SYSTEM';
  acknowledged: boolean;
}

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
