import { AlertTriangle, X, CheckCheck } from 'lucide-react';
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
    <div className="fixed bottom-6 right-6 z-50 w-80 overflow-hidden rounded-xl" style={{ background: 'rgba(8,4,10,0.95)', border: '1px solid rgba(239,68,68,0.35)', boxShadow: '0 0 30px rgba(239,68,68,0.15), 0 8px 32px rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-red-500/20" style={{ background: 'rgba(239,68,68,0.08)' }}>
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-red-400 animate-pulse" style={{ filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.7))' }} />
          <span className="text-sm font-semibold text-red-400 tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif', textShadow: '0 0 8px rgba(239,68,68,0.4)' }}>
            Aktiv Alarmlar ({unacknowledgedAlarms.length})
          </span>
        </div>
        <button onClick={() => setIsVisible(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
          <X size={14} />
        </button>
      </div>

      <div className="max-h-48 overflow-y-auto p-2 space-y-2">
        {unacknowledgedAlarms.map(alarm => (
          <div key={alarm.id} className="p-2.5 rounded-lg border transition-all" style={{ background: 'rgba(0,0,0,0.5)', borderColor: alarm.type === 'HIGH' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)' }}>
            <div className={cn("text-xs font-semibold mb-1", alarm.type === 'HIGH' ? "text-red-400" : "text-amber-400")} style={{ fontFamily: 'Rajdhani, sans-serif' }}>
              {alarm.message}
            </div>
            <div className="text-[10px] text-slate-600" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
              {new Date(alarm.timestamp).toLocaleTimeString('az-AZ')}
            </div>
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-[rgba(0,255,255,0.08)]" style={{ background: 'rgba(0,0,0,0.3)' }}>
        <button
          onClick={acknowledgeAll}
          className="w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold tracking-wider text-emerald-400 border border-emerald-500/30 transition-all hover:shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:border-emerald-400/50"
          style={{ background: 'rgba(16,185,129,0.08)', fontFamily: 'Rajdhani, sans-serif' }}
        >
          <CheckCheck size={14} />
          HAMISINI TƏSDİQLƏ
        </button>
      </div>
    </div>
  );
}
