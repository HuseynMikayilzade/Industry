import { GitMerge } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

export function LadderEditor() {
  const { tags } = useStore();

  const getPowerStyle = (powered: boolean) =>
    powered
      ? { background: '#10b981', boxShadow: '0 0 8px rgba(16,185,129,0.8)' }
      : { background: 'rgba(255,255,255,0.08)' };

  const getLineClass = (powered: boolean) =>
    powered ? 'bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.7)]' : 'bg-white/10';

  const getLabelClass = (powered: boolean) =>
    powered ? 'text-emerald-400' : 'text-slate-500';

  return (
    <div className="glass-card rounded-2xl p-5 flex-1 flex flex-col">
      <div className="flex items-center gap-2 mb-5">
        <GitMerge size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Ladder Məntiqi</h2>
        <span className="ml-auto text-[10px] text-cyan-400/60 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>IEC 61131-3</span>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="min-w-[500px] h-full flex flex-col gap-6 relative border-l-4 border-cyan-500/30 pl-4 py-2">

          {/* Rung 1: PUMP_ENABLE */}
          <div className="flex items-center">
            <div className={cn("h-0.5 w-12 transition-colors duration-200", getLineClass(true))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(!tags.HIGH_LIMIT))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>HIGH_LIMIT</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-0.5 transition-colors duration-200", getLineClass(true))} />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(!tags.HIGH_LIMIT))} />
                <div className={cn("h-7 w-px transform rotate-45 mx-0.5 transition-all duration-200", getLineClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-4 h-0.5 transition-colors duration-200", getLineClass(!tags.HIGH_LIMIT))} />
              </div>
            </div>

            <div className={cn("h-0.5 flex-1 transition-colors duration-200", getLineClass(!tags.HIGH_LIMIT))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(tags.PUMP_ENABLE))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>PUMP_ENABLE</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-0.5", getLineClass(!tags.HIGH_LIMIT))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-all duration-200", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[-2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-all duration-200", tags.PUMP_ENABLE ? "border-emerald-400 shadow-[2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className={cn("w-2 h-0.5", getLineClass(tags.PUMP_ENABLE))} />
              </div>
            </div>

            <div className={cn("h-0.5 w-12 transition-colors duration-200", getLineClass(tags.PUMP_ENABLE))} />
            <div className="w-4 h-full border-r-4 border-cyan-500/20 absolute right-0 top-0 bottom-0"></div>
          </div>

          {/* Rung 2: ALARM_HIGH */}
          <div className="flex items-center">
            <div className={cn("h-0.5 w-12", getLineClass(true))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(tags.ALARM_HIGH))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>LEVEL &gt;= 95</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-0.5", getLineClass(true))} />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(tags.ALARM_HIGH))} />
                <div className="w-2" />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(tags.ALARM_HIGH))} />
                <div className={cn("w-4 h-0.5 transition-colors duration-200", getLineClass(tags.ALARM_HIGH))} />
              </div>
            </div>

            <div className={cn("h-0.5 flex-1 transition-colors duration-200", getLineClass(tags.ALARM_HIGH))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(tags.ALARM_HIGH))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>ALARM_HIGH</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-0.5", getLineClass(tags.ALARM_HIGH))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-all duration-200", tags.ALARM_HIGH ? "border-emerald-400 shadow-[-2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-all duration-200", tags.ALARM_HIGH ? "border-emerald-400 shadow-[2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className={cn("w-2 h-0.5", getLineClass(tags.ALARM_HIGH))} />
              </div>
            </div>

            <div className={cn("h-0.5 w-12 transition-colors duration-200", getLineClass(tags.ALARM_HIGH))} />
          </div>

          {/* Rung 3: ALARM_LOW */}
          <div className="flex items-center">
            <div className={cn("h-0.5 w-12", getLineClass(true))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(tags.ALARM_LOW))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>LEVEL &lt;= 5</span>
              <div className="flex items-center h-8">
                <div className={cn("w-4 h-0.5", getLineClass(true))} />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(tags.ALARM_LOW))} />
                <div className="w-2" />
                <div className={cn("w-0.5 h-6 transition-all duration-200", getLineClass(tags.ALARM_LOW))} />
                <div className={cn("w-4 h-0.5 transition-colors duration-200", getLineClass(tags.ALARM_LOW))} />
              </div>
            </div>

            <div className={cn("h-0.5 flex-1 transition-colors duration-200", getLineClass(tags.ALARM_LOW))} />

            <div className="flex flex-col items-center mx-2">
              <span className={cn("text-[10px] mb-1 transition-colors duration-200", getLabelClass(tags.ALARM_LOW))} style={{ fontFamily: 'Share Tech Mono, monospace' }}>ALARM_LOW</span>
              <div className="flex items-center h-8">
                <div className={cn("w-2 h-0.5", getLineClass(tags.ALARM_LOW))} />
                <div className={cn("w-2 h-6 rounded-l-full border-l-2 border-y-2 border-r-0 transition-all duration-200", tags.ALARM_LOW ? "border-emerald-400 shadow-[-2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className="w-2" />
                <div className={cn("w-2 h-6 rounded-r-full border-r-2 border-y-2 border-l-0 transition-all duration-200", tags.ALARM_LOW ? "border-emerald-400 shadow-[2px_0_6px_rgba(52,211,153,0.6)]" : "border-white/20")} />
                <div className={cn("w-2 h-0.5", getLineClass(tags.ALARM_LOW))} />
              </div>
            </div>

            <div className={cn("h-0.5 w-12 transition-colors duration-200", getLineClass(tags.ALARM_LOW))} />
          </div>

        </div>
      </div>
    </div>
  );
}
