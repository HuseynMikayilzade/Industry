import { GitMerge } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function LadderEditor() {
  const { tags } = useStore();

  const getPowerClass = (powered: boolean) => 
    powered ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-slate-600";

  const getTextClass = (powered: boolean) => 
    powered ? "text-emerald-400" : "text-slate-400";

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg flex-1 flex flex-col">
      <div className="flex items-center gap-2 text-sky-400 mb-6">
        <GitMerge size={20} />
        <h2 className="text-lg font-semibold font-manrope text-slate-100">Ladder Məntiqi (Canlı)</h2>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="min-w-[500px] h-full flex flex-col gap-6 relative border-l-4 border-slate-500 pl-4 py-2">
          
          {/* Rung 1: PUMP_ENABLE */}
          <div className="flex items-center group">
            {/* Power line */}
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(true))} />
            
            {/* Normally Closed Contact (NOT HIGH_LIMIT) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(!tags.HIGH_LIMIT))}>HIGH_LIMIT</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(true))} />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />
                <div className={cn("h-8 w-px transform rotate-45 mx-0.5 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />
              </div>
            </div>

            <div className={cn("h-1 flex-1 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />

            {/* Output Coil (PUMP_ENABLE) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(tags.PUMP_ENABLE))}>PUMP_ENABLE</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-colors", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[-2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-colors", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(tags.PUMP_ENABLE))} />
              </div>
            </div>
            
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(tags.PUMP_ENABLE))} />
            <div className="w-4 h-full border-r-4 border-slate-500 absolute right-0 top-0 bottom-0"></div>
          </div>

          {/* Rung 2: ALARM_HIGH */}
          <div className="flex items-center group">
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(true))} />
            
            {/* Normally Open Contact (HIGH_LIMIT > 95) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(tags.ALARM_HIGH))}>LEVEL {'>'}= 95</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(true))} />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
                <div className="w-2" />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
              </div>
            </div>

            <div className={cn("h-1 flex-1 transition-colors", getPowerClass(tags.ALARM_HIGH))} />

            {/* Output Coil (ALARM_HIGH) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(tags.ALARM_HIGH))}>ALARM_HIGH</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-colors", tags.ALARM_HIGH ? "border-emerald-400 shadow-[-2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-colors", tags.ALARM_HIGH ? "border-emerald-400 shadow-[2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
              </div>
            </div>
            
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(tags.ALARM_HIGH))} />
          </div>

          {/* Rung 3: ALARM_LOW */}
          <div className="flex items-center group">
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(true))} />
            
            {/* Normally Open Contact (LOW_LIMIT < 5) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(tags.ALARM_LOW))}>LEVEL {'<'}= 5</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(true))} />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(tags.ALARM_LOW))} />
                <div className="w-2" />
                <div className={cn("w-1 h-6 transition-colors", getPowerClass(tags.ALARM_LOW))} />
                <div className={cn("w-4 h-1 transition-colors", getPowerClass(tags.ALARM_LOW))} />
              </div>
            </div>

            <div className={cn("h-1 flex-1 transition-colors", getPowerClass(tags.ALARM_LOW))} />

            {/* Output Coil (ALARM_LOW) */}
            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] font-mono mb-1 transition-colors", getTextClass(tags.ALARM_LOW))}>ALARM_LOW</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(tags.ALARM_LOW))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-colors", tags.ALARM_LOW ? "border-emerald-400 shadow-[-2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-colors", tags.ALARM_LOW ? "border-emerald-400 shadow-[2px_0_5px_rgba(52,211,153,0.5)]" : "border-slate-500")} />
                <div className={cn("w-2 h-1 transition-colors", getPowerClass(tags.ALARM_LOW))} />
              </div>
            </div>
            
            <div className={cn("h-1 w-12 transition-colors", getPowerClass(tags.ALARM_LOW))} />
          </div>

        </div>
      </div>
    </div>
  );
}
