import { Play, Square, RotateCcw, Droplets } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function ProcessCard() {
  const { isRunning, drainRate, toggleSimulation, resetSimulation, setDrainRate } = useStore();

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Droplets size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Proses İdarəsi</h2>
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
              Çıxış Klapanı (Drain Rate)
            </label>
            <span className="text-sm font-medium text-cyan-400" style={{ fontFamily: 'Share Tech Mono, monospace', textShadow: '0 0 6px rgba(0,255,255,0.4)' }}>
              {drainRate}%
            </span>
          </div>
          <div className="relative">
            <input
              type="range"
              min="0"
              max="100"
              value={drainRate}
              onChange={(e) => setDrainRate(Number(e.target.value))}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, #00ffff ${drainRate}%, rgba(255,255,255,0.1) ${drainRate}%)` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleSimulation}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm tracking-wider transition-all duration-200",
              isRunning
                ? "bg-red-500/10 text-red-400 border border-red-500/40 hover:shadow-[0_0_12px_rgba(239,68,68,0.4)]"
                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.4)]"
            )}
            style={{ fontFamily: 'Rajdhani, sans-serif' }}
          >
            {isRunning ? (
              <><Square size={16} fill="currentColor" /><span>DAYANDYR</span></>
            ) : (
              <><Play size={16} fill="currentColor" /><span>BAŞLAT</span></>
            )}
          </button>

          <button
            onClick={resetSimulation}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm tracking-wider bg-[rgba(0,255,255,0.05)] text-slate-400 border border-[rgba(0,255,255,0.15)] hover:text-cyan-400 hover:border-[rgba(0,255,255,0.3)] hover:shadow-[0_0_8px_rgba(0,255,255,0.2)] transition-all duration-200"
            style={{ fontFamily: 'Rajdhani, sans-serif' }}
          >
            <RotateCcw size={16} />
            <span>SIFIRLA</span>
          </button>
        </div>
      </div>
    </div>
  );
}
