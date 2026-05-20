import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { Power, ArrowRightLeft } from 'lucide-react';

export function WinCCPanel() {
  const { level, volume, pumpPWM, tags, mode, toggleSimulation, toggleMode, isRunning } = useStore();

  return (
    <div className="rounded-xl border-2 border-[rgba(0,255,255,0.3)] shadow-[0_0_24px_rgba(0,255,255,0.1),inset_0_0_20px_rgba(0,0,0,0.5)] relative overflow-hidden" style={{ background: 'rgba(6,10,22,0.9)' }}>
      {/* Top bar */}
      <div className="flex items-center px-4 h-8 border-b border-[rgba(0,255,255,0.15)]" style={{ background: 'rgba(0,0,0,0.6)' }}>
        <span className="text-cyan-400 font-bold tracking-[0.3em] text-sm" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.5)' }}>SIEMENS</span>
        <span className="ml-auto text-slate-500 text-xs tracking-wider" style={{ fontFamily: 'Share Tech Mono, monospace' }}>SIMATIC HMI — TP1200</span>
      </div>

      <div className="p-4 grid grid-cols-3 gap-6 h-64" style={{ background: 'rgba(8,12,28,0.95)' }}>

        {/* Left: Tank visualization */}
        <div className="col-span-1 flex flex-col items-center justify-end h-full gap-2">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>Su Anbarı</span>
          <div className="relative w-20 h-48 border border-[rgba(0,255,255,0.3)] rounded-b-lg overflow-hidden flex flex-col justify-end shadow-[inset_0_0_15px_rgba(0,0,0,0.8)]" style={{ background: 'rgba(0,0,0,0.6)' }}>
            {/* Limit lines */}
            <div className="absolute top-[5%] left-0 right-0 border-t border-dashed border-red-500/60 z-10"></div>
            <div className="absolute top-[10%] left-0 right-0 border-t border-dashed border-amber-500/50 z-10"></div>
            <div className="absolute bottom-[10%] left-0 right-0 border-b border-dashed border-amber-500/50 z-10"></div>
            <div className="absolute bottom-[5%] left-0 right-0 border-b border-dashed border-red-500/60 z-10"></div>

            {/* Water fill */}
            <div
              className="w-full transition-all duration-300 ease-linear relative"
              style={{
                height: `${level}%`,
                background: 'linear-gradient(to top, rgba(0,120,200,0.9), rgba(0,200,255,0.6))',
                boxShadow: 'inset 0 0 10px rgba(0,200,255,0.3)'
              }}
            >
              {/* Water surface shimmer */}
              <div className="absolute top-0 left-0 right-0 h-1 opacity-60" style={{ background: 'linear-gradient(to right, transparent, rgba(0,255,255,0.5), transparent)' }}></div>
            </div>
          </div>
        </div>

        {/* Middle: Display readouts */}
        <div className="col-span-1 flex flex-col gap-3">
          {[
            { label: 'Səviyyə (%)', value: level.toFixed(1), color: '#00ffff' },
            { label: 'Həcm (L)', value: Math.round(volume).toString(), color: '#00ffff' },
            { label: 'Nasos gücü (%)', value: pumpPWM.toFixed(1), color: '#f59e0b' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-lg p-2 text-right border border-[rgba(0,255,255,0.1)]" style={{ background: 'rgba(0,5,15,0.8)', boxShadow: 'inset 0 0 8px rgba(0,0,0,0.5)' }}>
              <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5" style={{ fontFamily: 'Rajdhani, sans-serif' }}>{label}</div>
              <div className="text-xl font-bold" style={{ fontFamily: 'Share Tech Mono, monospace', color, textShadow: `0 0 8px ${color}80` }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Status LEDs & controls */}
        <div className="col-span-1 flex flex-col justify-between">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {[
              { label: 'Yüksək', active: tags.ALARM_HIGH, color: 'red' },
              { label: 'Aşağı', active: tags.ALARM_LOW, color: 'amber' },
              { label: 'Nasos', active: tags.PUMP_ENABLE, color: 'green' },
              { label: 'Manual', active: mode === 'MANUAL', color: 'blue' },
            ].map(({ label, active, color }) => {
              const colors: Record<string, string> = {
                red: active ? '#ef4444' : '#1a0a0a',
                amber: active ? '#f59e0b' : '#1a1200',
                green: active ? '#10b981' : '#0a1a12',
                blue: active ? '#3b82f6' : '#0a0f1a',
              };
              const glows: Record<string, string> = {
                red: 'rgba(239,68,68,0.8)',
                amber: 'rgba(245,158,11,0.8)',
                green: 'rgba(16,185,129,0.8)',
                blue: 'rgba(59,130,246,0.8)',
              };
              return (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div
                    className="w-4 h-4 rounded-full border border-slate-600 transition-all duration-300"
                    style={{
                      background: colors[color],
                      boxShadow: active ? `0 0 10px ${glows[color]}, 0 0 20px ${glows[color]}40` : 'inset 0 0 4px rgba(0,0,0,0.5)'
                    }}
                  ></div>
                  <span className="text-[9px] uppercase text-slate-500 tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>{label}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <button
              onClick={toggleSimulation}
              className={cn(
                "py-1.5 px-2 rounded text-xs font-bold tracking-wider flex justify-center items-center gap-1 border-b-2 active:border-b-0 active:translate-y-0.5 transition-all",
                isRunning
                  ? "bg-[rgba(239,68,68,0.2)] border-b-red-800 text-red-400 border border-red-500/40 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                  : "bg-[rgba(16,185,129,0.2)] border-b-emerald-800 text-emerald-400 border border-emerald-500/40 hover:shadow-[0_0_10px_rgba(16,185,129,0.3)]"
              )}
              style={{ fontFamily: 'Rajdhani, sans-serif' }}
            >
              <Power size={12} />
              {isRunning ? 'STOP' : 'START'}
            </button>
            <button
              onClick={toggleMode}
              className="py-1.5 px-2 rounded text-xs font-bold tracking-wider flex justify-center items-center gap-1 bg-[rgba(0,255,255,0.05)] border border-[rgba(0,255,255,0.2)] border-b-2 border-b-[rgba(0,255,255,0.1)] text-cyan-400 active:border-b-0 active:translate-y-0.5 transition-all hover:shadow-[0_0_10px_rgba(0,255,255,0.2)]"
              style={{ fontFamily: 'Rajdhani, sans-serif' }}
            >
              <ArrowRightLeft size={12} />
              REJİM: {mode}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
