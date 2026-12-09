import { AlertTriangle, X } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db, ALARM_TYPE_COLOR } from '../../lib/db';
import { cn } from '../../lib/utils';

/**
 * Lists and acknowledges unacknowledged alarms. Alarm records are written by
 * `useAlarmLogger` (Dashboard), so logging works even when this panel is hidden.
 */
export function AlarmPanel() {
  const unacknowledgedAlarms = useLiveQuery(
    () => db.alarms.where('acknowledged').equals(0).reverse().sortBy('timestamp')
  );
  // Key of the alarm set the user closed; a new alarm (different key) re-opens the panel.
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  const alarms = unacknowledgedAlarms ?? [];
  const key = alarms.map(a => a.id).join(',');

  const acknowledgeAll = async () => {
    const ids = alarms.map(a => a.id).filter((id): id is number => id !== undefined);
    if (ids.length) {
      await db.alarms.bulkUpdate(ids.map(id => ({ key: id, changes: { acknowledged: 1 as const } })));
    }
  };

  if (!alarms.length || dismissedKey === key) return null;

  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-md border border-rose-500/50 rounded-xl shadow-lg overflow-hidden animate-in fade-in sticky bottom-0 z-40 mt-auto">
      <div className="bg-rose-500/20 px-3 sm:px-4 py-3 flex items-center justify-between gap-2 border-b border-rose-500/30">
        <div className="flex items-center gap-2 text-rose-400 min-w-0">
          <AlertTriangle size={18} className="animate-pulse shrink-0" />
          <span className="font-semibold font-manrope truncate">Aktiv Alarmlar ({alarms.length})</span>
        </div>
        <button
          onClick={() => setDismissedKey(key)}
          className="text-slate-400 hover:text-white transition-colors shrink-0"
          aria-label="Bağla"
        >
          <X size={16} />
        </button>
      </div>

      <div className="max-h-40 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {alarms.map(alarm => (
          <div key={alarm.id} className="bg-slate-800/80 p-2.5 rounded border border-slate-700 text-sm shadow-sm">
            <div className={cn('font-medium break-words', ALARM_TYPE_COLOR[alarm.type] ?? 'text-slate-300')}>
              <span className="font-mono text-[11px] mr-1.5 opacity-80">[{alarm.type}]</span>
              {alarm.message}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-mono">
              {new Date(alarm.timestamp).toLocaleTimeString('az-AZ')}
            </div>
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-slate-800 bg-slate-950/50">
        <button
          onClick={acknowledgeAll}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded text-sm transition-colors border border-slate-700"
        >
          Hamısını Təsdiqlə
        </button>
      </div>
    </div>
  );
}
