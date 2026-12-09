import { useStore, STATUS_LABELS } from '../../store/useStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { ShieldCheck, Database, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Footer() {
  const isRunning = useStore(s => s.isRunning);
  const status = useStore(s => s.status);
  const mode = useStore(s => s.mode);
  const unacknowledgedAlarms = useLiveQuery(
    () => db.alarms.where('acknowledged').equals(0).count()
  );
  
  const [runtime, setRuntime] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setRuntime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <footer className="h-[32px] shrink-0 bg-[#0f172a] border-t border-sky-900/50 flex items-center px-4 text-[11px] font-mono text-slate-400 select-none z-50">
      <div className="flex items-center gap-2 w-48">
        <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-amber-500'}`} />
        <span>SYSTEM: {isRunning ? 'ONLINE' : 'STANDBY'}</span>
      </div>
      
      <div className="h-4 w-px bg-slate-700 mx-2" />
      
      <div className="flex items-center gap-2 w-48">
        <Database size={12} className="text-sky-500" />
        <span>OPC UA: CONNECTED</span>
      </div>

      <div className="h-4 w-px bg-slate-700 mx-2" />
      
      <div className="flex items-center gap-2">
        <Zap size={12} className="text-amber-500" />
        <span className={unacknowledgedAlarms ? 'text-rose-400 font-bold' : ''}>
          ALARMS: {unacknowledgedAlarms || 0}
        </span>
      </div>

      <div className="h-4 w-px bg-slate-700 mx-2" />

      <span className={status === 'QEZA' ? 'text-rose-400 font-bold' : status === 'XEBERDARLIQ' ? 'text-amber-400' : status === 'STABIL' ? 'text-emerald-400' : 'text-sky-400'}>
        PROSES: {STATUS_LABELS[status]} · {mode === 'AUTO' ? 'AVTO' : 'ƏL'}
      </span>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <ShieldCheck size={12} className="text-emerald-500" />
          <span>USER: ADMIN</span>
        </div>
        
        <div className="h-4 w-px bg-slate-700" />
        
        <div className="w-32 text-right">
          RUNTIME: {formatTime(runtime)}
        </div>
      </div>
    </footer>
  );
}
