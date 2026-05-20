import { BarChart2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useState, useEffect } from 'react';

export function AnalyticsCard() {
  const { level, isRunning, tags } = useStore();
  
  const [minLevel, setMinLevel] = useState(100);
  const [maxLevel, setMaxLevel] = useState(0);
  const [pumpRuntime, setPumpRuntime] = useState(0); // in seconds
  const [alarmCount, setAlarmCount] = useState(0);

  // Simple analytics logic
  useEffect(() => {
    if (isRunning) {
      if (level < minLevel) setMinLevel(level);
      if (level > maxLevel) setMaxLevel(level);
    }
  }, [level, isRunning]);

  useEffect(() => {
    let timer: any;
    if (isRunning && tags.PUMP_ENABLE) {
      timer = setInterval(() => setPumpRuntime(prev => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, tags.PUMP_ENABLE]);

  useEffect(() => {
    if (tags.ALARM_HIGH || tags.ALARM_LOW) {
      setAlarmCount(prev => prev + 1);
    }
  }, [tags.ALARM_HIGH, tags.ALARM_LOW]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg">
      <div className="flex items-center gap-2 text-sky-400 mb-4">
        <BarChart2 size={20} />
        <h2 className="text-lg font-semibold font-manrope text-slate-100">Analitika</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-1">Min Səviyyə</div>
          <div className="text-lg font-bold text-slate-200 font-ibm">{minLevel === 100 && !isRunning ? '0.0' : minLevel.toFixed(1)}%</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-1">Max Səviyyə</div>
          <div className="text-lg font-bold text-slate-200 font-ibm">{maxLevel.toFixed(1)}%</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-1">Nasos Müddəti</div>
          <div className="text-lg font-bold text-emerald-400 font-mono">{formatTime(pumpRuntime)}</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-1">Alarm Sayı</div>
          <div className="text-lg font-bold text-amber-400 font-ibm">{alarmCount}</div>
        </div>
      </div>
    </div>
  );
}
