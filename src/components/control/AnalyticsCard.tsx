import { BarChart2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ALARM_DEFS, useStore } from '../../store/useStore';

interface Stats {
  min: number | null;
  max: number | null;
  pumpSeconds: number;
  alarms: number;
}

const EMPTY: Stats = { min: null, max: null, pumpSeconds: 0, alarms: 0 };

export function AnalyticsCard() {
  const [stats, setStats] = useState<Stats>(EMPTY);

  // Derive KPIs from store transitions (simulated time, not wall clock).
  useEffect(() => {
    let local: Stats = { ...EMPTY };
    return useStore.subscribe((s, prev) => {
      if (s.simTime < prev.simTime) {
        // Simulation was reset.
        local = { ...EMPTY };
        setStats(local);
        return;
      }
      let next = local;
      if (s.isRunning && s.simTime > prev.simTime) {
        const dt = s.simTime - prev.simTime;
        next = {
          ...next,
          min: next.min === null ? s.level : Math.min(next.min, s.level),
          max: next.max === null ? s.level : Math.max(next.max, s.level),
          pumpSeconds: next.pumpSeconds + (s.inletPct > 0 && s.qIn > 0 ? dt : 0),
        };
      }
      const rising = ALARM_DEFS.filter(d => s.tags[d.tag] && !prev.tags[d.tag]).length;
      if (rising) next = { ...next, alarms: next.alarms + rising };
      if (next !== local) {
        local = next;
        setStats(next);
      }
    });
  }, []);

  const formatTime = (seconds: number) => {
    const total = Math.floor(seconds);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const kpis = [
    { label: 'Min Səviyyə', value: stats.min === null ? '—' : `${stats.min.toFixed(1)}%`, color: 'text-cyan-400', glow: 'rgba(0,255,255,0.3)' },
    { label: 'Max Səviyyə', value: stats.max === null ? '—' : `${stats.max.toFixed(1)}%`, color: 'text-cyan-400', glow: 'rgba(0,255,255,0.3)' },
    { label: 'Nasos Müddəti', value: formatTime(stats.pumpSeconds), color: 'text-emerald-400', glow: 'rgba(16,185,129,0.3)' },
    { label: 'Alarm Sayı', value: stats.alarms.toString(), color: 'text-amber-400', glow: 'rgba(245,158,11,0.3)' },
  ];

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 size={18} className="text-cyan-400" style={{ filter: 'drop-shadow(0 0 4px rgba(0,255,255,0.5))' }} />
        <h2 className="text-base font-semibold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 8px rgba(0,255,255,0.3)' }}>Analitika</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {kpis.map(({ label, value, color, glow }) => (
          <div key={label} className="bg-[rgba(0,0,0,0.35)] rounded-xl p-3 border border-[rgba(0,255,255,0.1)] min-w-0">
            <div className="text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider truncate" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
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
