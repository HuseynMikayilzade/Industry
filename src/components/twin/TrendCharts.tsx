import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg p-3 border border-[rgba(0,255,255,0.2)] text-xs" style={{ background: 'rgba(4,6,11,0.97)', fontFamily: 'Share Tech Mono, monospace' }}>
        <p className="text-slate-400 mb-2">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.value}%</span></p>
        ))}
      </div>
    );
  }
  return null;
};

export function TrendCharts() {
  const records = useLiveQuery(() => db.historian.orderBy('timestamp').reverse().limit(30).toArray());

  const data = records ? [...records].reverse().map(r => ({
    time: new Date(r.timestamp).toLocaleTimeString('az-AZ', { hour12: false, second: '2-digit', minute: '2-digit' }),
    level: Number(r.level.toFixed(1)),
    setpoint: Number(r.setpoint),
    pump: Number(r.pumpPWM.toFixed(1))
  })) : [];

  return (
    <div className="glass-card rounded-2xl p-5 h-64 flex flex-col">
      <h2 className="text-xs font-semibold text-cyan-400 mb-3 uppercase tracking-widest" style={{ fontFamily: 'Rajdhani, sans-serif', textShadow: '0 0 6px rgba(0,255,255,0.3)' }}>
        Trend Qrafikləri — Səviyyə · Nasos
      </h2>
      <div className="flex-1 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,255,0.07)" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="rgba(0,255,255,0.15)"
              tick={{ fill: '#475569', fontSize: 9, fontFamily: 'Share Tech Mono, monospace' }}
              tickMargin={8}
              minTickGap={30}
            />
            <YAxis
              yAxisId="left"
              domain={[0, 100]}
              stroke="rgba(0,255,255,0.15)"
              tick={{ fill: '#475569', fontSize: 9, fontFamily: 'Share Tech Mono, monospace' }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              stroke="rgba(0,255,255,0.15)"
              tick={{ fill: '#475569', fontSize: 9, fontFamily: 'Share Tech Mono, monospace' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line yAxisId="left" type="monotone" dataKey="level" stroke="#00ffff" strokeWidth={2} dot={false} isAnimationActive={false} name="Səviyyə %" style={{ filter: 'drop-shadow(0 0 3px rgba(0,255,255,0.5))' }} />
            <Line yAxisId="left" type="stepAfter" dataKey="setpoint" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="5 5" dot={false} isAnimationActive={false} name="Hədəf %" />
            <Line yAxisId="right" type="monotone" dataKey="pump" stroke="#10b981" strokeWidth={1.5} dot={false} isAnimationActive={false} name="Nasos %" style={{ filter: 'drop-shadow(0 0 2px rgba(16,185,129,0.5))' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
