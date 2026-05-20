import { Play, Square, RotateCcw, Droplets } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function ProcessCard() {
  const { isRunning, drainRate, toggleSimulation, resetSimulation, setDrainRate } = useStore();

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg">
      <div className="flex items-center gap-2 text-sky-400 mb-4">
        <Droplets size={20} />
        <h2 className="text-lg font-semibold font-manrope text-slate-100">Proses İdarəsi</h2>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-slate-400">Çıxış Klapanı (Drain Rate)</label>
            <span className="text-sm font-mono font-medium text-sky-400">{drainRate}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={drainRate}
            onChange={(e) => setDrainRate(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleSimulation}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all duration-200",
              isRunning 
                ? "bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 border border-amber-500/30" 
                : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
            )}
          >
            {isRunning ? (
              <>
                <Square size={18} fill="currentColor" />
                <span>Dayandır</span>
              </>
            ) : (
              <>
                <Play size={18} fill="currentColor" />
                <span>Başlat</span>
              </>
            )}
          </button>
          
          <button
            onClick={resetSimulation}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition-all duration-200"
          >
            <RotateCcw size={18} />
            <span>Sıfırla</span>
          </button>
        </div>
      </div>
    </div>
  );
}
