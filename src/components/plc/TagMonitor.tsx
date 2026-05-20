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

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg flex flex-col mb-6">
      <div className="flex items-center gap-2 text-sky-400 mb-4">
        <Cpu size={20} />
        <h2 className="text-lg font-semibold font-manrope text-slate-100">Tag Monitor (Live)</h2>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {booleanTags.map(tag => (
          <div key={tag.name} className="flex items-center justify-between bg-slate-800/80 p-2 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded",
                tag.type === 'I' ? "bg-blue-500/20 text-blue-400" :
                tag.type === 'Q' ? "bg-purple-500/20 text-purple-400" :
                "bg-amber-500/20 text-amber-400"
              )}>
                {tag.type}
              </span>
              <span className="text-xs font-mono text-slate-300">{tag.name}</span>
            </div>
            <div className={cn(
              "text-xs font-bold font-mono px-2 py-0.5 rounded",
              tag.value ? "text-emerald-400 bg-emerald-500/10" : "text-slate-500 bg-slate-900"
            )}>
              {tag.value ? 'TRUE' : 'FALSE'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
