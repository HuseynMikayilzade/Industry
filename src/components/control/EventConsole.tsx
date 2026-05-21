import { Terminal } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { useEffect, useRef } from 'react';

export function EventConsole() {
  const events = useLiveQuery(() => db.alarms.orderBy('timestamp').reverse().limit(50).toArray());
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const getColor = (type: string) => {
    switch (type) {
      case 'HIGH': return 'text-red-400';
      case 'LOW': return 'text-amber-400';
      case 'SYSTEM': return 'text-cyan-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4 h-64 flex flex-col relative overflow-hidden" style={{ background: 'rgba(4,6,11,0.85)' }}>
      <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[rgba(4,6,11,0.9)] to-transparent z-10 pointer-events-none"></div>

      <div className="flex items-center gap-2 mb-3 z-20 relative">
        <Terminal size={14} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
          Sistem Konsolu
        </span>
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" style={{ boxShadow: '0 0 6px rgba(0,255,255,0.7)' }}></span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 flex flex-col-reverse relative z-0 pl-1">
        <div ref={endRef} />
        {events?.map((event) => (
          <div key={event.id} className="flex items-start gap-3 opacity-80 hover:opacity-100 transition-opacity">
            <span className="text-[10px] shrink-0 text-slate-600" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
              {new Date(event.timestamp).toLocaleTimeString('az-AZ', { hour12: false })}
            </span>
            <span className={`text-[11px] ${getColor(event.type)}`} style={{ fontFamily: 'Share Tech Mono, monospace' }}>
              [{event.type}] {event.message}
            </span>
          </div>
        ))}
        {!events?.length && (
          <div className="text-xs text-slate-600 italic" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
            &gt;_ konsol gözləyir...
          </div>
        )}
      </div>
    </div>
  );
}
