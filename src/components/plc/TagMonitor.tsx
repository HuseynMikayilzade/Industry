import { Cpu } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, LIMITS, type ProcessTags } from '../../store/useStore';
import { cn } from '../../lib/utils';

const BOOL_TAGS: { name: keyof ProcessTags; type: 'I' | 'Q' | 'M'; desc: string }[] = [
  { name: 'LOW_LIMIT', type: 'I', desc: `LSLL: L ≤ ${LIMITS.LL}% → çıxış bağlı` },
  { name: 'HIGH_LIMIT', type: 'I', desc: `LSHH: L ≥ ${LIMITS.HH}% → nasos blok` },
  { name: 'ALARM_LOW', type: 'Q', desc: `L ≤ ${LIMITS.L}% xəbərdarlıq` },
  { name: 'ALARM_HIGH', type: 'Q', desc: `L ≥ ${LIMITS.H}% xəbərdarlıq` },
  { name: 'MAN_RUN', type: 'M', desc: 'Əl rejimi aktiv' },
  { name: 'PUMP_ENABLE', type: 'Q', desc: 'Nasosa icazə (HH interlock)' },
  { name: 'SENSOR_FAULT', type: 'M', desc: 'PV ≠ model > 5% (3 s)' },
  { name: 'VALVE_FAULT', type: 'M', desc: 'Əmr ≠ mövqe > 10% (2 s)' },
];

const typeBadgeClass: Record<string, string> = {
  I: 'bg-blue-500/10 text-blue-400 border border-blue-500/30',
  Q: 'bg-purple-500/10 text-purple-400 border border-purple-500/30',
  M: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
  IW: 'bg-sky-500/10 text-sky-400 border border-sky-500/30',
};

const FAULT_TAGS = new Set<keyof ProcessTags>(['SENSOR_FAULT', 'VALVE_FAULT', 'HIGH_LIMIT', 'LOW_LIMIT']);

export function TagMonitor() {
  const { tags, levelPV, qIn, qOut, inletPct } = useStore(useShallow(s => ({
    tags: s.tags, levelPV: s.levelPV, qIn: s.qIn, qOut: s.qOut, inletPct: s.inletPct,
  })));

  const analog = [
    { name: 'LEVEL_PV', value: `${levelPV.toFixed(1)} %` },
    { name: 'INLET_POS', value: `${inletPct.toFixed(0)} %` },
    { name: 'Q_IN', value: `${qIn.toFixed(1)} L/s` },
    { name: 'Q_OUT', value: `${qOut.toFixed(1)} L/s` },
  ];

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-3 sm:p-4 shadow-lg flex flex-col mb-4">
      <div className="flex items-center gap-2 mb-4">
        <Cpu size={18} className="text-sky-400" />
        <h2 className="text-base font-semibold font-manrope text-slate-100">Tag Monitor</h2>
        <span className="ml-auto text-xs text-emerald-500 font-mono">● LIVE</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {BOOL_TAGS.map(tag => {
          const value = tags[tag.name];
          const isFault = FAULT_TAGS.has(tag.name) && value;
          return (
            <div
              key={tag.name}
              title={tag.desc}
              className={cn(
                'flex items-center justify-between gap-1 rounded-lg px-1.5 py-2 border transition-all duration-200 min-w-0',
                isFault ? 'border-rose-500/40' : 'border-[rgba(0,255,255,0.08)] hover:border-[rgba(0,255,255,0.2)]'
              )}
              style={{ background: isFault ? 'rgba(244,63,94,0.08)' : 'rgba(0,0,0,0.35)' }}
            >
              <div className="flex items-center gap-1 min-w-0">
                <span className={cn('text-[9px] font-bold px-1 py-0.5 rounded shrink-0', typeBadgeClass[tag.type])} style={{ fontFamily: 'Rajdhani, sans-serif' }}>
                  {tag.type}
                </span>
                <span className="text-[10px] font-medium text-slate-400 truncate" style={{ fontFamily: 'Share Tech Mono, monospace' }}>{tag.name}</span>
              </div>
              <div className={cn(
                'text-[10px] font-bold px-1 py-0.5 rounded transition-all duration-200 shrink-0',
                value
                  ? isFault
                    ? 'text-rose-300 bg-rose-500/15 border border-rose-500/40'
                    : 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                  : 'text-slate-600 bg-transparent border border-transparent'
              )} style={{ fontFamily: 'Share Tech Mono, monospace', boxShadow: value ? (isFault ? '0 0 6px rgba(244,63,94,0.35)' : '0 0 6px rgba(0,255,255,0.3)') : 'none' }}>
                {value ? 'TRUE' : 'FALSE'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        {analog.map(a => (
          <div key={a.name} className="flex items-center justify-between gap-1 rounded-lg p-2 border border-[rgba(0,255,255,0.08)] min-w-0" style={{ background: 'rgba(0,0,0,0.35)' }}>
            <div className="flex items-center gap-1 min-w-0">
              <span className={cn('text-[9px] font-bold px-1 py-0.5 rounded shrink-0', typeBadgeClass.IW)} style={{ fontFamily: 'Rajdhani, sans-serif' }}>IW</span>
              <span className="text-[10px] font-medium text-slate-400 truncate" style={{ fontFamily: 'Share Tech Mono, monospace' }}>{a.name}</span>
            </div>
            <span className="text-[10px] font-bold text-sky-300 shrink-0 tabular-nums" style={{ fontFamily: 'Share Tech Mono, monospace' }}>{a.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
