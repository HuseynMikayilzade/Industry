import { useShallow } from 'zustand/react/shallow';
import { Power, ArrowRightLeft } from 'lucide-react';
import { useStore, CAPACITY_L, LIMITS, STATUS_LABELS, type ProcessStatus } from '../../store/useStore';
import { cn } from '../../lib/utils';

const STATUS_CHIP: Record<ProcessStatus, string> = {
  STABIL: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60',
  TENZIMLENIR: 'bg-sky-500/20 text-sky-300 border-sky-500/60',
  XEBERDARLIQ: 'bg-amber-500/20 text-amber-300 border-amber-500/60',
  QEZA: 'bg-rose-500/25 text-rose-300 border-rose-500/70 animate-pulse',
};

function Lamp({ on, color, label }: { on: boolean; color: 'red' | 'amber' | 'green' | 'blue'; label: string }) {
  const onClass = {
    red: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]',
    amber: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]',
    green: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]',
    blue: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]',
  }[color];
  return (
    <div className="flex flex-col items-center gap-0.5 min-w-0">
      <div className={cn('w-3 h-3 rounded-full border border-slate-400 shadow-inner shrink-0', on ? onClass : 'bg-slate-400')} />
      <span className="text-[9px] leading-tight uppercase font-bold text-slate-700 truncate max-w-full">{label}</span>
    </div>
  );
}

function Display({ label, value, unit, color = 'text-emerald-400' }: { label: string; value: string; unit?: string; color?: string }) {
  return (
    <div className="bg-slate-800 px-2 py-1 rounded shadow-inner border border-slate-600 text-right min-w-0">
      <div className="text-[9px] text-slate-400 uppercase tracking-wider truncate">{label}</div>
      <div className={cn('text-sm sm:text-base leading-tight font-mono font-bold tabular-nums whitespace-nowrap', color)}>
        {value}
        {unit && <span className="text-[10px] text-slate-400 font-normal ml-0.5">{unit}</span>}
      </div>
    </div>
  );
}

export function WinCCPanel() {
  const s = useStore(useShallow(st => ({
    levelPV: st.levelPV,
    setpoint: st.setpoint,
    qIn: st.qIn,
    qOut: st.qOut,
    tags: st.tags,
    mode: st.mode,
    status: st.status,
    isRunning: st.isRunning,
  })));
  const { toggleSimulation, toggleMode } = useStore.getState();
  // The HMI shows what the PLC measures (PV).
  const volumePV = (s.levelPV / 100) * CAPACITY_L;
  const fill = Math.min(100, Math.max(0, s.levelPV));

  return (
    <div className="bg-[#1e293b] rounded-xl border-4 border-[#334155] p-1 shadow-2xl relative h-full flex flex-col min-h-0">
      {/* Siemens header */}
      <div className="bg-[#0f172a] h-7 shrink-0 flex items-center gap-2 px-2 sm:px-3 mb-1 rounded border-b-2 border-slate-700 min-w-0">
        <span className="text-[#0ea5e9] font-bold tracking-wider text-xs">SIEMENS</span>
        <span className="text-slate-400 text-[10px] font-mono hidden sm:inline">SIMATIC HMI</span>
        <span className={cn('ml-auto px-2 py-0.5 rounded border text-[10px] font-bold font-mono tracking-wider whitespace-nowrap', STATUS_CHIP[s.status])}>
          {STATUS_LABELS[s.status]}
        </span>
      </div>

      <div className="bg-slate-300 p-2 rounded grid grid-cols-[52px_1fr] sm:grid-cols-[68px_1fr_minmax(150px,0.9fr)] gap-2 sm:gap-3 flex-1 min-h-0 overflow-hidden">
        {/* Tank */}
        <div className="row-span-1 flex flex-col items-center min-h-[140px]">
          <div className="relative w-full flex-1 bg-white border-2 border-slate-500 rounded-b-lg overflow-hidden flex flex-col justify-end shadow-inner" aria-label={`Səviyyə ${s.levelPV.toFixed(1)}%`}>
            {/* Trip (HH/LL) and warning (H/L) lines */}
            <div className="absolute left-0 right-0 border-t-2 border-rose-500 z-10" style={{ bottom: `${LIMITS.HH}%` }} title={`HH ${LIMITS.HH}%`} />
            <div className="absolute left-0 right-0 border-t border-dashed border-amber-500 z-10" style={{ bottom: `${LIMITS.H}%` }} title={`H ${LIMITS.H}%`} />
            <div className="absolute left-0 right-0 border-t border-dashed border-amber-500 z-10" style={{ bottom: `${LIMITS.L}%` }} title={`L ${LIMITS.L}%`} />
            <div className="absolute left-0 right-0 border-t-2 border-rose-500 z-10" style={{ bottom: `${LIMITS.LL}%` }} title={`LL ${LIMITS.LL}%`} />
            {/* Setpoint */}
            <div className="absolute left-0 right-0 z-20 border-t-2 border-cyan-600" style={{ bottom: `${s.setpoint}%` }}>
              <span className="absolute right-0.5 -top-3 text-[8px] font-bold text-cyan-700 leading-none">SP</span>
            </div>
            <div
              className="bg-blue-500 w-full transition-[height] duration-300 ease-linear shadow-[0_-2px_10px_rgba(59,130,246,0.5)]"
              style={{ height: `${fill}%` }}
            />
          </div>
        </div>

        {/* Displays */}
        <div className="grid grid-cols-2 gap-1.5 content-start min-w-0">
          <Display label="Səviyyə PV" value={s.levelPV.toFixed(1)} unit="%" />
          <Display label="Hədəf SP" value={s.setpoint.toFixed(0)} unit="%" color="text-cyan-300" />
          <div className="col-span-2">
            <Display label="Həcm" value={`${Math.round(volumePV)} / ${CAPACITY_L}`} unit="L" />
          </div>
          <Display label="Q giriş" value={s.qIn.toFixed(1)} unit="L/s" color="text-amber-400" />
          <Display label="Q çıxış" value={s.qOut.toFixed(1)} unit="L/s" color="text-amber-400" />
        </div>

        {/* Indicators & controls */}
        <div className="col-span-2 sm:col-span-1 flex flex-col gap-2 min-w-0">
          <div className="grid grid-cols-4 gap-x-1 gap-y-1.5">
            <Lamp on={s.tags.HIGH_LIMIT} color="red" label="HH" />
            <Lamp on={s.tags.ALARM_HIGH} color="amber" label="H" />
            <Lamp on={s.tags.ALARM_LOW} color="amber" label="L" />
            <Lamp on={s.tags.LOW_LIMIT} color="red" label="LL" />
            <Lamp on={s.tags.PUMP_ENABLE && s.qIn > 0} color="green" label="Nasos" />
            <Lamp on={s.tags.SENSOR_FAULT} color="red" label="Sensor" />
            <Lamp on={s.tags.VALVE_FAULT} color="red" label="Klapan" />
            <Lamp on={s.mode === 'MANUAL'} color="blue" label="Əl" />
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-auto">
            <button
              onClick={toggleSimulation}
              className={cn(
                'py-1.5 px-1 rounded border-b-[3px] active:border-b-0 active:translate-y-[3px] transition-all flex justify-center items-center gap-1 text-[11px] font-bold text-white shadow-md',
                s.isRunning ? 'bg-rose-600 border-rose-800 hover:bg-rose-500' : 'bg-emerald-600 border-emerald-800 hover:bg-emerald-500'
              )}
            >
              <Power size={12} />
              {s.isRunning ? 'STOP' : 'START'}
            </button>
            <button
              onClick={toggleMode}
              title="Rejimi dəyiş"
              className={cn(
                'py-1.5 px-1 rounded border-b-[3px] active:border-b-0 active:translate-y-[3px] transition-all flex justify-center items-center gap-1 text-[11px] font-bold text-white shadow-md',
                s.mode === 'AUTO' ? 'bg-sky-700 border-sky-900 hover:bg-sky-600' : 'bg-blue-600 border-blue-800 hover:bg-blue-500'
              )}
            >
              <ArrowRightLeft size={12} />
              {s.mode === 'AUTO' ? 'AVTO' : 'ƏL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
