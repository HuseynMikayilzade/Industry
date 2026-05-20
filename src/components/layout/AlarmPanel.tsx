import { AlertTriangle, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { cn } from '../../lib/utils';
import { useEffect, useState } from 'react';

export function AlarmPanel() {
  const { tags } = useStore();
  const unacknowledgedAlarms = useLiveQuery(
    () => db.alarms.where('acknowledged').equals(0).toArray()
  );

  const [isVisible, setIsVisible] = useState(false);

  // Auto-generate alarms based on tags
  useEffect(() => {
    const checkAlarms = async () => {
      if (tags.ALARM_HIGH) {
        const existing = await db.alarms.where({ type: 'HIGH', acknowledged: 0 }).count();
        if (existing === 0) {
          await db.alarms.add({
            timestamp: Date.now(),
            message: 'Yüksək Səviyyə Alarmı (L > 95%)',
            type: 'HIGH',
            acknowledged: false
          });
        }
      }
      if (tags.ALARM_LOW) {
        const existing = await db.alarms.where({ type: 'LOW', acknowledged: 0 }).count();
        if (existing === 0) {
          await db.alarms.add({
            timestamp: Date.now(),
            message: 'Aşağı Səviyyə Alarmı (L < 5%)',
            type: 'LOW',
            acknowledged: false
          });
        }
      }
    };
    checkAlarms();
  }, [tags.ALARM_HIGH, tags.ALARM_LOW]);

  useEffect(() => {
    if (unacknowledgedAlarms && unacknowledgedAlarms.length > 0) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [unacknowledgedAlarms]);

  const acknowledgeAll = async () => {
    if (unacknowledgedAlarms) {
      const ids = unacknowledgedAlarms.map(a => a.id!);
      await db.alarms.bulkUpdate(ids.map(id => ({ key: id, changes: { acknowledged: true } })));
    }
    setIsVisible(false);
  };

  if (!isVisible || !unacknowledgedAlarms?.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] overflow-hidden animate-in slide-in-from-bottom-5">
      <div className="bg-rose-500/20 px-4 py-3 flex items-center justify-between border-b border-rose-500/30">
        <div className="flex items-center gap-2 text-rose-400">
          <AlertTriangle size={18} className="animate-pulse" />
          <span className="font-semibold font-manrope">Aktiv Alarmlar ({unacknowledgedAlarms.length})</span>
        </div>
        <button onClick={() => setIsVisible(false)} className="text-slate-400 hover:text-white">
          <X size={16} />
        </button>
      </div>
      
      <div className="max-h-48 overflow-y-auto p-2 space-y-2">
        {unacknowledgedAlarms.map(alarm => (
          <div key={alarm.id} className="bg-slate-800/50 p-2 rounded border border-slate-700 text-sm">
            <div className={cn("font-medium", alarm.type === 'HIGH' ? "text-rose-400" : "text-amber-400")}>
              {alarm.message}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-mono">
              {new Date(alarm.timestamp).toLocaleTimeString('az-AZ')}
            </div>
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-slate-800 bg-slate-900/50">
        <button 
          onClick={acknowledgeAll}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded text-sm transition-colors"
        >
          Hamısını Təsdiqlə (Acknowledge)
        </button>
      </div>
    </div>
  );
}
