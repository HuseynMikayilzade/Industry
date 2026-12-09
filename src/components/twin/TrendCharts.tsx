import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useStore, LIMITS, Q_IN_MAX } from '../../store/useStore';

const SERIES = [
  { key: 'level', name: 'Səviyyə', unit: '%', color: '#00ffff', axis: 'left', dash: undefined, width: 2 },
  { key: 'setpoint', name: 'Hədəf (SP)', unit: '%', color: '#f59e0b', axis: 'left', dash: '5 5', width: 1.5 },
  { key: 'qIn', name: 'Q giriş', unit: 'L/s', color: '#10b981', axis: 'right', dash: undefined, width: 1.5 },
  { key: 'qOut', name: 'Q çıxış', unit: 'L/s', color: '#a78bfa', axis: 'right', dash: undefined, width: 1.5 },
] as const;

const tickStyle = { fill: '#64748b', fontSize: 9, fontFamily: 'Share Tech Mono, monospace' };

const formatTime = (t: number) => {
  const total = Math.max(0, Math.round(t));
  return `${Math.floor(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}`;
};

interface TooltipEntry { dataKey?: unknown; value?: unknown; color?: string }
interface TrendTooltipProps { active?: boolean; payload?: ReadonlyArray<TooltipEntry>; label?: unknown }

function TrendTooltip({ active, payload, label }: TrendTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg p-2.5 border border-[rgba(0,255,255,0.2)] text-xs" style={{ background: 'rgba(4,6,11,0.97)', fontFamily: 'Share Tech Mono, monospace' }}>
      <p className="text-slate-400 mb-1.5">t = {formatTime(Number(label))}</p>
      {payload.map(p => {
        const s = SERIES.find(x => x.key === p.dataKey);
        if (!s) return null;
        return (
          <p key={s.key} style={{ color: s.color }}>
            {s.name}: <span className="font-bold">{Number(p.value).toFixed(1)} {s.unit}</span>
          </p>
        );
      })}
    </div>
  );
}

export function TrendCharts() {
  const trend = useStore(s => s.trend);
  const last = trend.length ? trend[trend.length - 1].t : 0;
  const first = trend.length ? trend[0].t : 0;
  // Fixed 60 s window once enough data exists.
  const domain: [number, number] = [Math.min(first, Math.max(0, last - 60)), Math.max(last, 60)];

  return (
    <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-3 sm:p-4 shadow-lg h-full flex flex-col min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2 shrink-0">
        <h2 className="text-sm font-semibold font-manrope text-slate-100">Canlı Trend (son 60 s)</h2>
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
          {SERIES.map(s => (
            <li key={s.key} className="flex items-center gap-1">
              <span
                className="inline-block w-3 h-0"
                style={{ borderTop: `2px ${s.dash ? 'dashed' : 'solid'} ${s.color}` }}
              />
              {s.name} <span className="text-slate-600">({s.unit})</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1 w-full text-xs min-h-[200px] relative">
        {trend.length === 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center text-xs text-slate-500 italic pointer-events-none" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
            Məlumat yoxdur — simulyasiyanı başladın
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ top: 5, right: 0, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,255,0.07)" vertical={false} />
            <XAxis
              dataKey="t"
              type="number"
              domain={domain}
              allowDataOverflow
              stroke="rgba(0,255,255,0.15)"
              tick={tickStyle}
              tickFormatter={formatTime}
              tickMargin={6}
              minTickGap={24}
            />
            <YAxis yAxisId="left" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} stroke="rgba(0,255,255,0.15)" tick={tickStyle} unit="%" width={44} />
            <YAxis yAxisId="right" orientation="right" domain={[0, Q_IN_MAX]} ticks={[0, 5, 10, 15, 20, 25]} stroke="rgba(167,139,250,0.25)" tick={tickStyle} width={30} />
            <ReferenceLine yAxisId="left" y={LIMITS.H} stroke="rgba(245,158,11,0.35)" strokeDasharray="2 4" />
            <ReferenceLine yAxisId="left" y={LIMITS.L} stroke="rgba(245,158,11,0.35)" strokeDasharray="2 4" />
            <Tooltip content={<TrendTooltip />} />
            {SERIES.map(s => (
              <Line
                key={s.key}
                yAxisId={s.axis}
                type={s.key === 'setpoint' ? 'stepAfter' : 'monotone'}
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
