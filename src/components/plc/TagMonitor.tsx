import { Cpu } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function TagMonitor() {
  const { tags } = useStore();

  const booleanTags = [
    { name: 'LOW_LIMIT', value: tags.LOW_LIMIT, type: 'I' },
    { name: 'HIGH_LIMIT', value: tags.HIGH_LIMIT, type: 'I' },
    { name: 'MAN_RUN', value: tags.MAN_RUN, type: 'M' },
    { name: 'PUMP_ENABLE', value: tags.PUMP_ENABLE, type: 'Q' },
    { name: 'ALARM_HIGH', value: tags.ALARM_HIGH, type: 'Q' },
    { name: 'ALARM_LOW', value: tags.ALARM_LOW, type: 'Q' }
  ];

  const typeBadgeClass: Record<string, string> = {
    I: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
    Q: 'bg-purple-500/10 text-purple-400 border border-purple-500/30',
    M: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
  };

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Cpu size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Tag Monitor</h2>
        <span className="ml-auto text-[10px] text-emerald-400 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>● Live</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {booleanTags.map(tag => (
          <div key={tag.name} className="flex items-center justify-between rounded-lg p-2 border border-[rgba(0,255,255,0.08)] transition-all duration-200 hover:border-[rgba(0,255,255,0.2)]" style={{ background: 'rgba(0,0,0,0.35)' }}>
            <div className="flex items-center gap-1.5">
              <span className={cn("text-[9px] font-bold px-1 py-0.5 rounded", typeBadgeClass[tag.type])} style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                {tag.type}
              </span>
              <span className="text-[10px] font-medium text-slate-400" style={{ fontFamily: 'Share Tech Mono, monospace' }}>{tag.name}</span>
            </div>
            <div className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded transition-all duration-200",
              tag.value
                ? "text-cyan-400 bg-cyan-500/10 border border-cyan-500/30"
                : "text-slate-600 bg-transparent border border-transparent"
            )} style={{ fontFamily: 'Share Tech Mono, monospace', boxShadow: tag.value ? '0 0 6px rgba(0,255,255,0.3)' : 'none' }}>
              {tag.value ? 'TRUE' : 'FALSE'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
