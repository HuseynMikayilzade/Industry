import { useStore } from '../../../store/useStore';
import type { ProcessStatus } from '../../../store/useStore';

const STATUS_UI: Record<ProcessStatus, { label: string; cls: string; dot: string }> = {
  STABIL: { label: 'Sistem stabil', cls: 'border-emerald-500/50 text-emerald-300', dot: 'bg-emerald-400' },
  TENZIMLENIR: { label: 'Tənzimlənir', cls: 'border-cyan-500/50 text-cyan-300', dot: 'bg-cyan-400' },
  XEBERDARLIQ: { label: 'Xəbərdarlıq', cls: 'border-amber-500/60 text-amber-300', dot: 'bg-amber-400' },
  QEZA: { label: 'Qəza', cls: 'border-red-500/70 text-red-300', dot: 'bg-red-500 animate-pulse' },
};

const chip =
  'flex items-center gap-1.5 rounded-md border bg-slate-950/75 px-2 py-1 backdrop-blur-md whitespace-nowrap shadow-sm';

/** HTML overlay above the 3D canvas: title, live status, mode, flows, active alarm count. */
export function Hud() {
  const status = useStore(s => s.status);
  const mode = useStore(s => s.mode);
  const qIn = useStore(s => s.qIn);
  const qOut = useStore(s => s.qOut);
  const alarmLow = useStore(s => s.tags.ALARM_LOW);
  const alarmHigh = useStore(s => s.tags.ALARM_HIGH);
  const sensorFault = useStore(s => s.tags.SENSOR_FAULT);
  const valveFault = useStore(s => s.tags.VALVE_FAULT);

  const ui = STATUS_UI[status] ?? STATUS_UI.STABIL;
  const alarms = [alarmLow, alarmHigh, sensorFault, valveFault].filter(Boolean).length;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2 text-[10px] font-semibold sm:p-3 sm:text-xs">
      {/* Top row: title + status (left), mode + alarms (right); wraps instead of overlapping */}
      <div className="flex flex-wrap items-start justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className={`${chip} border-slate-700 text-slate-200`}>3D Rəqəmsal Əkiz</div>
          <div className={`${chip} ${ui.cls}`} role="status" aria-live="polite">
            <span className={`h-1.5 w-1.5 rounded-full ${ui.dot}`} />
            {ui.label}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {alarms > 0 && (
            <div className={`${chip} border-red-500/60 text-red-300`}>
              Alarm: <span className="font-mono">{alarms}</span>
            </div>
          )}
          <div
            className={`${chip} ${mode === 'AUTO' ? 'border-cyan-500/50 text-cyan-300' : 'border-amber-500/50 text-amber-300'}`}
          >
            {mode === 'AUTO' ? 'AVTO' : 'ƏL'}
          </div>
        </div>
      </div>

      {/* Bottom row: flows */}
      <div className="flex flex-wrap items-end gap-1.5">
        <div className={`${chip} border-slate-700 text-slate-300`}>
          <span className="text-cyan-400">Q<sub>in</sub></span>
          <span className="font-mono text-slate-100">{qIn.toFixed(1)}</span>
          <span className="text-slate-500">L/s</span>
        </div>
        <div className={`${chip} border-slate-700 text-slate-300`}>
          <span className="text-blue-400">Q<sub>out</sub></span>
          <span className="font-mono text-slate-100">{qOut.toFixed(1)}</span>
          <span className="text-slate-500">L/s</span>
        </div>
      </div>
    </div>
  );
}
