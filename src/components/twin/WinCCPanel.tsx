import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { Power, ArrowRightLeft } from 'lucide-react';

export function WinCCPanel() {
  const { level, volume, pumpPWM, tags, mode, toggleSimulation, toggleMode, isRunning } = useStore();

  return (
    <div className="bg-[#1e293b] rounded-xl border-4 border-[#334155] p-1 shadow-2xl relative h-full flex flex-col min-h-0">
      {/* Siemens Logo Area */}
      <div className="bg-[#0f172a] h-7 shrink-0 flex items-center px-3 mb-1.5 rounded border-b-2 border-slate-700">
        <span className="text-[#0ea5e9] font-bold tracking-wider text-xs">SIEMENS</span>
        <span className="ml-auto text-slate-400 text-[10px] font-mono">SIMATIC HMI</span>
      </div>

      <div className="bg-slate-300 p-2.5 rounded grid grid-cols-3 gap-4 flex-1 min-h-0 overflow-hidden">
        
        {/* Left: Tank visualization */}
        <div className="col-span-1 flex flex-col items-center justify-end h-full pb-1">
          <div className="relative w-full max-w-[70px] h-full bg-white border-2 border-slate-500 rounded-b-lg overflow-hidden flex flex-col justify-end shadow-inner">
            {/* Limit Lines */}
            <div className="absolute top-[5%] left-0 right-0 border-t-2 border-dashed border-rose-500 z-10"></div>
            <div className="absolute top-[10%] left-0 right-0 border-t border-dashed border-amber-500 z-10"></div>
            <div className="absolute bottom-[10%] left-0 right-0 border-b border-dashed border-amber-500 z-10"></div>
            <div className="absolute bottom-[5%] left-0 right-0 border-b-2 border-dashed border-rose-500 z-10"></div>
            
            {/* Water Fill */}
            <div 
              className="bg-blue-500 w-full transition-all duration-300 ease-linear shadow-[0_-2px_10px_rgba(59,130,246,0.5)]"
              style={{ height: `${level}%` }}
            ></div>
          </div>
        </div>

        {/* Middle: Displays */}
        <div className="col-span-1 flex flex-col justify-between h-full">
          <div className="bg-slate-800 px-2 py-1.5 rounded shadow-inner border border-slate-600 text-right">
            <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">Səviyyə (%)</div>
            <div className="text-lg leading-none font-mono text-emerald-400 font-bold">{level.toFixed(1)}</div>
          </div>
          
          <div className="bg-slate-800 px-2 py-1.5 rounded shadow-inner border border-slate-600 text-right">
            <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">Həcm (L)</div>
            <div className="text-lg leading-none font-mono text-emerald-400 font-bold">{Math.round(volume)}</div>
          </div>

          <div className="bg-slate-800 px-2 py-1.5 rounded shadow-inner border border-slate-600 text-right">
            <div className="text-[9px] text-slate-400 uppercase tracking-wider mb-0.5">Nasos gücü (%)</div>
            <div className="text-lg leading-none font-mono text-amber-400 font-bold">{pumpPWM.toFixed(1)}</div>
          </div>
        </div>

        {/* Right: Controls & Indicators */}
        <div className="col-span-1 flex flex-col justify-between h-full">
          <div className="grid grid-cols-2 gap-x-1 gap-y-2 text-[9px] uppercase font-bold text-slate-700">
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-3.5 h-3.5 rounded-full border border-slate-400 shadow-inner", tags.ALARM_HIGH ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" : "bg-slate-400")}></div>
              <span>Yüksək</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-3.5 h-3.5 rounded-full border border-slate-400 shadow-inner", tags.ALARM_LOW ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" : "bg-slate-400")}></div>
              <span>Aşağı</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-3.5 h-3.5 rounded-full border border-slate-400 shadow-inner", tags.PUMP_ENABLE ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-slate-400")}></div>
              <span>Nasos</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className={cn("w-3.5 h-3.5 rounded-full border border-slate-400 shadow-inner", mode === 'MANUAL' ? "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" : "bg-slate-400")}></div>
              <span>Manual</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-auto">
            <button 
              onClick={toggleSimulation}
              className={cn(
                "py-1.5 px-1 rounded border-b-[3px] active:border-b-0 active:translate-y-[3px] transition-all flex justify-center items-center gap-1 text-[11px] font-bold text-white shadow-md",
                isRunning ? "bg-rose-600 border-rose-800 hover:bg-rose-500" : "bg-emerald-600 border-emerald-800 hover:bg-emerald-500"
              )}
            >
              <Power size={12} />
              {isRunning ? 'STOP' : 'START'}
            </button>
            <button 
              onClick={toggleMode}
              className="py-1.5 px-1 rounded bg-slate-600 border-b-[3px] border-slate-800 hover:bg-slate-500 active:border-b-0 active:translate-y-[3px] transition-all flex justify-center items-center gap-1 text-[11px] font-bold text-white shadow-md"
            >
              <ArrowRightLeft size={12} />
              {mode}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
