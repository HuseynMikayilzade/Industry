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
      case 'HIGH': return 'text-rose-400';
      case 'LOW': return 'text-amber-400';
      case 'SYSTEM': return 'text-sky-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="bg-[#0b1120] rounded-2xl border border-slate-700/50 p-4 shadow-lg h-64 flex flex-col font-mono text-sm relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[#0b1120] to-transparent z-10"></div>
      
      <div className="flex items-center gap-2 text-slate-500 mb-3 z-20 sticky top-0 bg-[#0b1120]">
        <Terminal size={16} />
        <span className="text-xs font-semibold uppercase tracking-wider">Sistem Konsolu</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin flex flex-col-reverse relative z-0 pl-1">
        <div ref={endRef} />
        {events?.map((event) => (
          <div key={event.id} className="flex items-start gap-3 opacity-90 hover:opacity-100 transition-opacity">
            <span className="text-slate-600 shrink-0">
              {new Date(event.timestamp).toLocaleTimeString('az-AZ', { hour12: false })}
            </span>
            <span className={getColor(event.type)}>
              [{event.type}] {event.message}
            </span>
          </div>
        ))}
        {!events?.length && (
          <div className="text-slate-600 italic">Konsol gözləyir...</div>
        )}
      </div>
    </div>
  );
}
