import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, getActiveAlarms, CAPACITY_L, STATUS_LABELS, type ProcessStatus } from '../../store/useStore';
import { cn } from '../../lib/utils';

const STATUS_STYLE: Record<ProcessStatus, { chip: string; dot: string }> = {
  STABIL: { chip: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.25)]', dot: 'bg-emerald-400' },
  TENZIMLENIR: { chip: 'text-sky-300 bg-sky-500/10 border-sky-500/50 shadow-[0_0_10px_rgba(56,189,248,0.25)]', dot: 'bg-sky-400' },
  XEBERDARLIQ: { chip: 'text-amber-300 bg-amber-500/10 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]', dot: 'bg-amber-400' },
  QEZA: { chip: 'text-rose-300 bg-rose-500/15 border-rose-500/60 shadow-[0_0_12px_rgba(244,63,94,0.4)]', dot: 'bg-rose-500 animate-pulse' },
};

const mono = { fontFamily: 'Share Tech Mono, monospace' } as const;
const rajdhani = { fontFamily: 'Rajdhani, sans-serif' } as const;

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds > 3600) return '> 1 saat';
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, '0')}`;
}

function Metric({ label, value, unit, className }: { label: string; value: string; unit?: string; className?: string }) {
  return (
    <div className="rounded-lg px-2.5 py-1.5 bg-[rgba(0,0,0,0.35)] border border-[rgba(0,255,255,0.08)] min-w-0">
      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate" style={rajdhani}>{label}</div>
      <div className={cn('text-sm font-bold tabular-nums whitespace-nowrap truncate', className ?? 'text-slate-200')} style={mono}>
        {value}{unit && <span className="text-[10px] text-slate-500 font-normal ml-1">{unit}</span>}
      </div>
    </div>
  );
}

export function ProcessDiagnostics() {
  const s = useStore(useShallow(st => ({
    status: st.status,
    mode: st.mode,
    setpoint: st.setpoint,
    levelPV: st.levelPV,
    volume: st.volume,
    qIn: st.qIn,
    qOut: st.qOut,
    netFlow: st.netFlow,
    pidOutput: st.pidOutput,
    tags: st.tags,
    isRunning: st.isRunning,
  })));

  const alarms = getActiveAlarms(s.tags);
  const deviation = s.setpoint - s.levelPV;

  let eta = { label: 'Təxmini vaxt', value: 'balans' };
  if (s.isRunning && s.netFlow > 0.05) {
    eta = { label: 'Dolma vaxtı', value: formatDuration((CAPACITY_L - s.volume) / s.netFlow) };
  } else if (s.isRunning && s.netFlow < -0.05) {
    eta = { label: 'Boşalma vaxtı', value: formatDuration(s.volume / -s.netFlow) };
  } else if (!s.isRunning) {
    eta = { label: 'Təxmini vaxt', value: '—' };
  }

  const style = STATUS_STYLE[s.status];

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-3 sm:p-4 shadow-lg">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Activity size={16} className="text-cyan-400 shrink-0" />
        <h2 className="text-sm font-semibold font-manrope text-slate-100">Proses Diaqnostikası</h2>
        <span
          className={cn('ml-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold tracking-wider', style.chip)}
          style={mono}
          role="status"
        >
          <span className={cn('w-1.5 h-1.5 rounded-full', style.dot)} />
          {STATUS_LABELS[s.status]}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
        <Metric label="Rejim" value={s.mode === 'AUTO' ? 'AVTO' : 'ƏL'} className={s.mode === 'AUTO' ? 'text-cyan-300' : 'text-blue-300'} />
        <Metric label="Hədəf SP" value={s.setpoint.toFixed(1)} unit="%" className="text-amber-300" />
        <Metric label="Ölçü PV" value={s.levelPV.toFixed(1)} unit="%" className="text-cyan-300" />
        <Metric
          label="Sapma"
          value={`${deviation >= 0 ? '+' : ''}${deviation.toFixed(1)}`}
          unit="%"
          className={Math.abs(deviation) < 2 ? 'text-emerald-300' : Math.abs(deviation) < 10 ? 'text-amber-300' : 'text-rose-300'}
        />
        <Metric label="PID çıxışı" value={s.pidOutput.toFixed(1)} unit="%" className="text-emerald-300" />
        <Metric label="Q giriş" value={s.qIn.toFixed(2)} unit="L/s" className="text-emerald-300" />
        <Metric label="Q çıxış" value={s.qOut.toFixed(2)} unit="L/s" className="text-violet-300" />
        <Metric
          label="Netto axın"
          value={`${s.netFlow >= 0 ? '+' : ''}${s.netFlow.toFixed(2)}`}
          unit="L/s"
          className={Math.abs(s.netFlow) < 0.05 ? 'text-slate-300' : s.netFlow > 0 ? 'text-sky-300' : 'text-orange-300'}
        />
        <Metric label="Həcm" value={`${Math.round(s.volume)}`} unit={`/ ${CAPACITY_L} L`} />
        <Metric label={eta.label} value={eta.value} />
      </div>

      <div className="mt-3">
        {alarms.length === 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400/80" style={rajdhani}>
            <CheckCircle2 size={14} className="shrink-0" /> Aktiv xəbərdarlıq yoxdur
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {alarms.map(a => (
              <li
                key={a.tag}
                className={cn(
                  'flex items-start gap-1.5 text-xs rounded-md px-2 py-1 border',
                  a.severity === 'critical'
                    ? 'text-rose-300 bg-rose-500/10 border-rose-500/30'
                    : 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                )}
                style={rajdhani}
              >
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span className="min-w-0 break-words font-semibold">{a.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
