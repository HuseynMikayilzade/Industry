import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../lib/db';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function TrendCharts() {
  const records = useLiveQuery(() => db.historian.orderBy('timestamp').reverse().limit(30).toArray());

  // Recharts expects data in chronological order
  const data = records ? [...records].reverse().map(r => ({
    time: new Date(r.timestamp).toLocaleTimeString('az-AZ', { hour12: false, second: '2-digit', minute: '2-digit' }),
    level: Number(r.level.toFixed(1)),
    setpoint: Number(r.setpoint),
    pump: Number(r.pumpPWM.toFixed(1))
  })) : [];

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-5 shadow-lg h-64 flex flex-col">
      <h2 className="text-sm font-semibold font-manrope text-slate-100 mb-2">Trend Qrafikləri (Səviyyə və Nasos)</h2>
      <div className="flex-1 w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} tickMargin={10} minTickGap={30} />
            <YAxis yAxisId="left" domain={[0, 100]} stroke="#64748b" tick={{ fill: '#64748b' }} />
            <YAxis yAxisId="right" orientation="right" domain={[0, 100]} stroke="#64748b" tick={{ fill: '#64748b' }} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
              itemStyle={{ fontWeight: 'bold' }}
            />
            <Line yAxisId="left" type="monotone" dataKey="level" stroke="#0ea5e9" strokeWidth={2} dot={false} isAnimationActive={false} name="Səviyyə %" />
            <Line yAxisId="left" type="stepAfter" dataKey="setpoint" stroke="#f59e0b" strokeWidth={1} strokeDasharray="5 5" dot={false} isAnimationActive={false} name="Hədəf %" />
            <Line yAxisId="right" type="monotone" dataKey="pump" stroke="#10b981" strokeWidth={1.5} dot={false} isAnimationActive={false} name="Nasos %" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
