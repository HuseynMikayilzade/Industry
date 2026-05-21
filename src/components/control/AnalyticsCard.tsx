import { BarChart2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useState, useEffect } from 'react';

export function AnalyticsCard() {
  const { level, isRunning, tags } = useStore();

  const [minLevel, setMinLevel] = useState(100);
  const [maxLevel, setMaxLevel] = useState(0);
  const [pumpRuntime, setPumpRuntime] = useState(0);
  const [alarmCount, setAlarmCount] = useState(0);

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

  const kpis = [
    { label: 'Min Səviyyə', value: minLevel === 100 && !isRunning ? '0.0%' : `${minLevel.toFixed(1)}%`, color: 'text-cyan-400', glow: 'rgba(0,255,255,0.3)' },
    { label: 'Max Səviyyə', value: `${maxLevel.toFixed(1)}%`, color: 'text-cyan-400', glow: 'rgba(0,255,255,0.3)' },
    { label: 'Nasos Müddəti', value: formatTime(pumpRuntime), color: 'text-emerald-400', glow: 'rgba(16,185,129,0.3)' },
    { label: 'Alarm Sayı', value: alarmCount.toString(), color: 'text-amber-400', glow: 'rgba(245,158,11,0.3)' },
  ];

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Analitika</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {kpis.map(({ label, value, color, glow }) => (
          <div key={label} className="bg-[rgba(0,0,0,0.35)] rounded-xl p-3 border border-[rgba(0,255,255,0.1)]">
            <div className="text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
              {label}
            </div>
            <div className={`text-lg font-bold ${color}`} style={{ fontFamily: 'Orbitron, sans-serif', textShadow: `0 0 8px ${glow}` }}>
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
