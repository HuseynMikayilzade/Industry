import { Play, Square, RotateCcw, Droplets, TrendingUp, Waves, Gauge, Wrench, ShieldCheck, Lock } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, type ScenarioId } from '../../store/useStore';
import { cn } from '../../lib/utils';

const labelClass = 'text-xs font-semibold text-slate-400 uppercase tracking-wider';
const mono = { fontFamily: 'Share Tech Mono, monospace' } as const;
const rajdhani = { fontFamily: 'Rajdhani, sans-serif' } as const;

const SCENARIOS: { id: ScenarioId; label: string; icon: typeof Play; className: string }[] = [
  { id: 'HIGH_DEMAND', label: 'Çıxış axınını artır', icon: TrendingUp, className: 'text-amber-300 border-amber-500/30 hover:border-amber-400/60 hover:shadow-[0_0_10px_rgba(245,158,11,0.3)]' },
  { id: 'OVERFLOW', label: 'Daşma ssenarisi', icon: Waves, className: 'text-rose-300 border-rose-500/30 hover:border-rose-400/60 hover:shadow-[0_0_10px_rgba(244,63,94,0.3)]' },
  { id: 'SENSOR_FAULT', label: 'Sensor xətası', icon: Gauge, className: 'text-fuchsia-300 border-fuchsia-500/30 hover:border-fuchsia-400/60 hover:shadow-[0_0_10px_rgba(217,70,239,0.3)]' },
  { id: 'VALVE_FAULT', label: 'Klapan xətası', icon: Wrench, className: 'text-orange-300 border-orange-500/30 hover:border-orange-400/60 hover:shadow-[0_0_10px_rgba(249,115,22,0.3)]' },
];

interface FlowSliderProps {
  label: string;
  value: number;
  flow: number;
  color: string;
  disabled?: boolean;
  onChange?: (v: number) => void;
  hint?: string;
}

function FlowSlider({ label, value, flow, color, disabled, onChange, hint }: FlowSliderProps) {
  return (
    <div>
      <div className="flex items-end justify-between gap-2 mb-2">
        <label className={cn(labelClass, 'min-w-0')} style={rajdhani}>{label}</label>
        <div className="flex items-baseline gap-2 shrink-0" style={mono}>
          <span className="text-sm font-medium" style={{ color, textShadow: `0 0 6px ${color}66` }}>{value.toFixed(0)}%</span>
          <span className="text-[11px] text-slate-400">{flow.toFixed(1)} L/s</span>
        </div>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={Math.round(value)}
        disabled={disabled}
        readOnly={disabled}
        aria-label={label}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className={cn('w-full h-1.5 rounded-lg appearance-none', disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer')}
        style={{ background: `linear-gradient(to right, ${color} ${value}%, rgba(255,255,255,0.1) ${value}%)` }}
      />
      {hint && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-rose-300" style={rajdhani}>
          <Lock size={11} className="shrink-0" /> {hint}
        </p>
      )}
    </div>
  );
}

export function ProcessCard() {
  const s = useStore(useShallow(st => ({
    isRunning: st.isRunning,
    mode: st.mode,
    inletCmd: st.inletCmd,
    pidOutput: st.pidOutput,
    outletCmd: st.outletCmd,
    qIn: st.qIn,
    qOut: st.qOut,
    pumpEnable: st.tags.PUMP_ENABLE,
    lowLimit: st.tags.LOW_LIMIT,
    sensorFault: st.tags.SENSOR_FAULT,
  })));
  const { toggleSimulation, resetSimulation, setMode, setInletCmd, setOutletCmd, runScenario } = useStore.getState();
  const isAuto = s.mode === 'AUTO';

  let inletHint: string | undefined;
  if (!s.pumpEnable) inletHint = 'HH blokirovkası: nasos dayandırılıb';
  else if (isAuto && s.sensorFault) inletHint = 'Sensor xətası: giriş təhlükəsiz vəziyyətdə (0%)';

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-4">
        <Droplets size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Proses İdarəsi</h2>
      </div>

      <div className="space-y-5">
        {/* Mode selector */}
        <div role="radiogroup" aria-label="İdarəetmə rejimi" className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[rgba(0,0,0,0.4)] border border-[rgba(0,255,255,0.12)]">
          {([['AUTO', 'AVTO REJİM'], ['MANUAL', 'ƏL REJİM']] as const).map(([m, label]) => {
            const active = s.mode === m;
            return (
              <button
                key={m}
                role="radio"
                aria-checked={active}
                onClick={() => setMode(m)}
                className={cn(
                  'py-2 rounded-lg text-xs sm:text-sm font-semibold tracking-wider transition-all duration-200',
                  active
                    ? m === 'AUTO'
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(0,255,255,0.25)]'
                      : 'bg-blue-500/15 text-blue-300 border border-blue-400/50 shadow-[0_0_10px_rgba(59,130,246,0.3)]'
                    : 'text-slate-500 border border-transparent hover:text-slate-300'
                )}
                style={rajdhani}
              >
                {label}
              </button>
            );
          })}
        </div>

        <FlowSlider
          label={isAuto ? 'Giriş nasosu — PID çıxışı' : 'Giriş nasosu / klapanı'}
          value={isAuto ? s.pidOutput : s.inletCmd}
          flow={s.qIn}
          color="#10b981"
          disabled={isAuto}
          onChange={setInletCmd}
          hint={inletHint}
        />

        <FlowSlider
          label="Çıxış klapanı / istehlak"
          value={s.outletCmd}
          flow={s.qOut}
          color="#00ffff"
          onChange={setOutletCmd}
          hint={s.lowLimit ? 'LL qoruması: çıxış klapanı bağlıdır' : undefined}
        />

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleSimulation}
            className={cn(
              'flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm tracking-wider transition-all duration-200',
              s.isRunning
                ? 'bg-red-500/10 text-red-400 border border-red-500/40 hover:shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.4)]'
            )}
            style={rajdhani}
          >
            {s.isRunning ? (
              <><Square size={16} fill="currentColor" /><span>DAYANDIR</span></>
            ) : (
              <><Play size={16} fill="currentColor" /><span>BAŞLAT</span></>
            )}
          </button>

          <button
            onClick={resetSimulation}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm tracking-wider bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-cyan-400 hover:border-[rgba(0,255,255,0.3)] hover:shadow-[0_0_8px_rgba(0,255,255,0.2)] transition-all duration-200"
            style={rajdhani}
          >
            <RotateCcw size={16} />
            <span>SIFIRLA</span>
          </button>
        </div>

        {/* Scenarios */}
        <div>
          <div className={cn(labelClass, 'mb-2')} style={rajdhani}>Ssenarilər</div>
          <div className="grid grid-cols-2 gap-2">
            {SCENARIOS.map(({ id, label, icon: Icon, className }) => (
              <button
                key={id}
                onClick={() => runScenario(id)}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[rgba(0,0,0,0.35)] border text-left text-xs sm:text-[13px] font-semibold leading-tight transition-all duration-200 min-w-0',
                  className
                )}
                style={rajdhani}
              >
                <Icon size={14} className="shrink-0" />
                <span className="min-w-0">{label}</span>
              </button>
            ))}
            <button
              onClick={() => runScenario('NORMAL')}
              className="col-span-2 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs sm:text-[13px] font-semibold transition-all duration-200 hover:shadow-[0_0_10px_rgba(16,185,129,0.35)]"
              style={rajdhani}
            >
              <ShieldCheck size={14} className="shrink-0" />
              Normala qaytar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
