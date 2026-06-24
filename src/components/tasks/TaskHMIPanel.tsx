import { Monitor, Play, Square, Settings2 } from 'lucide-react';
import type { HmiDisplayDef, HmiButtonDef, HmiSliderDef } from '../../data/tasksData';
import type { TaskSimState } from '../../store/createTaskStore';

interface TaskHMIPanelProps {
  displays: HmiDisplayDef[];
  buttons: HmiButtonDef[];
  sliders: HmiSliderDef[];
  useTaskStore: () => TaskSimState;
  MiniViz?: React.ReactNode;
}

export function TaskHMIPanel({ displays, buttons, sliders, useTaskStore, MiniViz }: TaskHMIPanelProps) {
  const store = useTaskStore();

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden relative">
      {/* SIEMENS Branding Header */}
      <div className="h-8 shrink-0 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-sky-900/50 flex items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <div className="text-[10px] font-bold text-teal-500 tracking-widest font-inter">SIEMENS</div>
          <div className="text-[10px] text-slate-400 font-mono tracking-wider">SIMATIC HMI</div>
        </div>
        <Monitor size={14} className="text-slate-500" />
      </div>

      <div className="flex-1 p-2 grid grid-cols-1 lg:grid-cols-12 gap-2 h-auto lg:h-full min-h-0">
        {/* Left Column - Mini Viz */}
        <div className="col-span-1 lg:col-span-4 bg-slate-950/50 rounded-lg border border-slate-800 p-2 flex flex-col relative overflow-hidden min-h-[180px] lg:min-h-0">
           {MiniViz || <div className="m-auto text-slate-600 text-xs">No Viz</div>}
        </div>

        {/* Center Column - Numeric Displays & Sliders */}
        <div className="col-span-1 lg:col-span-5 flex flex-col gap-2 lg:overflow-y-auto custom-scrollbar pr-1">
          {displays.filter(d => d.type === 'value' || d.type === 'bar').map(display => {
             const val = store.tags[display.tag];
             const numVal = typeof val === 'number' ? val : 0;
             return (
               <div key={display.tag} className="bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{display.label}</div>
                  {display.type === 'value' ? (
                     <div className="text-xl font-mono font-bold text-cyan-400 bg-slate-900/80 p-2 rounded border border-cyan-900/30 text-right shadow-inner">
                        {numVal.toFixed(1)} <span className="text-xs text-slate-500">{display.unit}</span>
                     </div>
                  ) : (
                     <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-end">
                           <span className="text-lg font-mono font-bold text-cyan-400">{numVal.toFixed(1)}</span>
                           <span className="text-[10px] text-slate-500">{display.min} - {display.max} {display.unit}</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                           <div 
                              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-300"
                              style={{ width: `${Math.max(0, Math.min(100, ((numVal - (display.min||0)) / ((display.max||100) - (display.min||0))) * 100))}%` }}
                           />
                        </div>
                     </div>
                  )}
               </div>
             );
          })}

          {sliders.map(slider => {
             const val = typeof store.tags[slider.tag] === 'number' ? store.tags[slider.tag] as number : slider.min;
             return (
               <div key={slider.tag} className="bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{slider.label}</span>
                    <span className="text-xs font-mono text-cyan-400">{val.toFixed(1)} {slider.unit}</span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={val}
                    onChange={(e) => store.setTag(slider.tag, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
               </div>
             );
          })}
        </div>

        {/* Right Column - Indicators & Buttons */}
        <div className="col-span-1 lg:col-span-3 flex flex-col gap-2">
           <div className="flex-1 bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800 flex flex-col gap-2 overflow-y-auto custom-scrollbar">
             {displays.filter(d => d.type === 'indicator').map(display => {
                const val = store.tags[display.tag] === true;
                return (
                  <div key={display.tag} className="flex items-center justify-between">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{display.label}</span>
                     <div 
                        className="w-3 h-3 rounded-full transition-all duration-300 shadow-inner"
                        style={{ 
                          backgroundColor: val ? (display.colorTrue || '#10b981') : (display.colorFalse || '#334155'),
                          boxShadow: val ? `0 0 10px ${display.colorTrue || '#10b981'}` : 'none'
                        }}
                     />
                  </div>
                );
             })}
           </div>

           <div className="shrink-0 grid grid-cols-1 gap-2 mt-2">
             {buttons.map(btn => {
                const isStart = btn.type === 'start';
                const isStop = btn.type === 'stop';
                const Icon = isStart ? Play : isStop ? Square : Settings2;
                const baseClass = "h-10 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md border";
                
                let btnClass = `${baseClass} bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700`;
                if (isStart) btnClass = `${baseClass} bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]`;
                if (isStop) btnClass = `${baseClass} bg-rose-500/20 text-rose-400 border-rose-500/50 hover:bg-rose-500/30 hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]`;

                const onClick = () => {
                   if (btn.action === 'toggleSimulation') store.toggleSimulation();
                   if (btn.action === 'resetSimulation') store.resetSimulation();
                   if (btn.action === 'toggleTag' && btn.tag) store.toggleTag(btn.tag);
                };

                return (
                  <button key={btn.label} onClick={onClick} className={btnClass}>
                     <Icon size={14} className={isStart ? "fill-current" : isStop ? "fill-current" : ""} />
                     {btn.label}
                  </button>
                );
             })}
           </div>
        </div>
      </div>
    </div>
  );
}
