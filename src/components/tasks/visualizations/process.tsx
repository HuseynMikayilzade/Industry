import { motion } from 'framer-motion';
import { cn } from '../../../lib/utils';
import { Badge, Beacon, Led, Pipe, Progress } from './parts';
import { clamp, num, on, type VizProps } from './utils';

/* ------------------------------ Lab 3 ------------------------------ */

const TH = { x: 44, w: 20, top: 12, bottom: 200, tMin: -10, tMax: 90 };
const thY = (t: number) => TH.bottom - ((clamp(t, TH.tMin, TH.tMax) - TH.tMin) / (TH.tMax - TH.tMin)) * (TH.bottom - TH.top);

const TEMP_MARKS = [
  { t: 50, text: '50° ALARM', color: '#f43f5e', dy: 0 },
  { t: 30, text: '30° FAN ON', color: '#10b981', dy: -5 },
  { t: 25, text: '25° FAN OFF', color: '#38bdf8', dy: 6 },
];

export function TemperatureViz({ tags }: VizProps) {
  const temp = num(tags, 'TEMP');
  const heat = clamp(num(tags, 'HEAT'), 0, 100) / 100;
  const fan = on(tags, 'FAN_RUN');
  const alarm = on(tags, 'ALARM_HIGH');
  const fault = on(tags, 'SENSOR_FAULT');
  const brk = on(tags, 'SENSOR_BREAK');
  const cx = TH.x + TH.w / 2;
  const mercuryTop = fault ? TH.bottom : thY(temp);
  const mercuryColor = alarm ? '#f43f5e' : temp > 30 ? '#f59e0b' : '#22d3ee';

  return (
    <div className="relative w-full h-full">
      {/* Thermometer */}
      <svg className="absolute inset-0" width={420} height={260}>
        <rect x={TH.x} y={TH.top - 6} width={TH.w} height={TH.bottom - TH.top + 16} rx={10} fill="#1e293b" stroke="#475569" strokeWidth={2} />
        <rect
          x={cx - 4}
          y={mercuryTop}
          width={8}
          height={TH.bottom + 10 - mercuryTop}
          fill={mercuryColor}
          style={{ transition: 'y 100ms linear, height 100ms linear' }}
        />
        <circle cx={cx} cy={TH.bottom + 18} r={16} fill="#1e293b" stroke="#475569" strokeWidth={2} />
        <circle cx={cx} cy={TH.bottom + 18} r={11} fill={fault ? '#334155' : mercuryColor} />
        {Array.from({ length: 11 }, (_, i) => {
          const t = TH.tMin + i * 10;
          const y = thY(t);
          return (
            <g key={t}>
              <line x1={TH.x - 6} y1={y} x2={TH.x} y2={y} stroke="#64748b" strokeWidth={1} />
              <text x={TH.x - 9} y={y + 3} textAnchor="end" fontSize={8} fill="#64748b" fontFamily="monospace">{t}</text>
            </g>
          );
        })}
        {TEMP_MARKS.map((m) => {
          const y = thY(m.t);
          return (
            <g key={m.t}>
              <line x1={TH.x + TH.w} y1={y} x2={TH.x + TH.w + 10} y2={y} stroke={m.color} strokeWidth={2} />
              <line x1={TH.x + TH.w + 10} y1={y} x2={TH.x + TH.w + 16} y2={y + m.dy} stroke={m.color} strokeWidth={1} />
              <text x={TH.x + TH.w + 19} y={y + m.dy + 3} fontSize={9} fontWeight={700} fill={m.color} fontFamily="monospace">{m.text}</text>
            </g>
          );
        })}
      </svg>

      {/* Readout */}
      <div className={cn('absolute left-[150px] top-[12px] w-[124px] rounded-lg border px-2 py-1 shadow-inner', fault ? 'border-rose-500/60 bg-rose-950/50' : 'border-slate-700 bg-slate-950/80')}>
        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Temperatur</div>
        <div className={cn('font-mono text-2xl font-bold leading-tight', fault ? 'text-rose-400' : alarm ? 'text-rose-400' : temp > 30 ? 'text-amber-400' : 'text-cyan-400')}>
          {fault ? '---.-' : temp.toFixed(1)}
          <span className="text-xs text-slate-500"> °C</span>
        </div>
      </div>
      <Led on={fault} color="#f43f5e" label="SENSOR XƏTASI" style={{ left: 152, top: 76 }} labelClassName={fault ? 'text-rose-400' : undefined} />
      {brk && <Badge tone="amber" style={{ left: 152, top: 96 }}>QIRILMA (TEST)</Badge>}

      {/* Heat source */}
      <div className="absolute left-[150px] top-[128px] w-[124px] h-[56px]">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute bottom-0 w-[3px] h-[26px] rounded-full bg-orange-400/70 blur-[1px]"
            style={{ left: 30 + i * 30 }}
            animate={heat > 0 ? { y: [0, -24], opacity: [0, heat, 0] } : { opacity: 0 }}
            transition={heat > 0 ? { repeat: Infinity, duration: 1.6 - heat * 0.8, delay: i * 0.3, ease: 'easeOut' } : { duration: 0.2 }}
          />
        ))}
      </div>
      <svg className="absolute left-[150px] top-[186px]" width={124} height={36}>
        <rect x={2} y={22} width={120} height={12} rx={3} fill="#334155" stroke="#475569" />
        <path
          d="M8 22 L16 4 L24 22 L32 4 L40 22 L48 4 L56 22 L64 4 L72 22 L80 4 L88 22 L96 4 L104 22 L112 4 L118 22"
          fill="none"
          stroke={`rgba(249,115,22,${0.25 + heat * 0.75})`}
          strokeWidth={3}
          strokeLinejoin="round"
          style={{ filter: heat > 0.05 ? `drop-shadow(0 0 ${2 + heat * 8}px rgba(249,115,22,${heat}))` : undefined }}
        />
      </svg>
      <div className="absolute left-[150px] top-[226px] w-[124px] text-center text-[10px] font-mono font-bold text-orange-400/90">
        İSTİLİK YÜKÜ {Math.round(heat * 100)}%
      </div>

      {/* Fan */}
      <div
        className={cn(
          'absolute left-[287px] top-[78px] w-[96px] h-[96px] rounded-full border-4 bg-slate-800 shadow-xl overflow-hidden',
          fan ? 'border-emerald-500/70 shadow-[0_0_18px_rgba(16,185,129,0.35)]' : 'border-slate-600',
        )}
      >
        <svg viewBox="-50 -50 100 100" className={cn('absolute inset-0 w-full h-full', fan && 'animate-spin')} style={{ animationDuration: '0.35s' }}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} d="M0 0 C 8 -10, 30 -18, 42 -6 C 32 4, 14 6, 0 0 Z" transform={`rotate(${a})`} fill={fan ? '#cbd5e1' : '#64748b'} />
          ))}
          <circle r={8} fill="#475569" stroke="#94a3b8" strokeWidth={2} />
        </svg>
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_55%,rgba(15,23,42,0.9)_100%)]" />
        {[0, 45, 90, 135].map((a) => (
          <div key={a} className="absolute top-1/2 left-0 w-full h-px bg-slate-900/60" style={{ transform: `rotate(${a}deg)` }} />
        ))}
      </div>
      <div className="absolute left-[335px] top-[180px] -translate-x-1/2 flex flex-col items-center leading-tight whitespace-nowrap">
        <span className={cn('text-[11px] font-bold font-mono', fan ? 'text-emerald-400' : 'text-slate-400')}>FAN {fan ? 'İŞLƏYİR' : 'DAYANIB'}</span>
        <span className="text-[9px] font-mono text-slate-500">ON &gt;30° · OFF &lt;25°</span>
        {fault && <span className="text-[9px] font-mono font-bold text-rose-400">FAIL-SAFE ON</span>}
      </div>

      <Beacon on={alarm} label="> 50°C" style={{ left: 380, top: 2 }} />
    </div>
  );
}

/* ------------------------------ Lab 6 ------------------------------ */

const G = { cx: 322, cy: 116, r: 78, max: 12 };
const gAngle = (p: number) => -135 + (clamp(p, 0, G.max) / G.max) * 270;
const polar = (r: number, deg: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: G.cx + r * Math.sin(rad), y: G.cy - r * Math.cos(rad) };
};
const arc = (r: number, p0: number, p1: number) => {
  const a = polar(r, gAngle(p0));
  const b = polar(r, gAngle(p1));
  const large = gAngle(p1) - gAngle(p0) > 180 ? 1 : 0;
  return `M${a.x} ${a.y} A${r} ${r} 0 ${large} 1 ${b.x} ${b.y}`;
};

export function PressureViz({ tags, timers }: VizProps) {
  const pressure = num(tags, 'PRESSURE');
  const comp = on(tags, 'COMP_RUN');
  const rest = on(tags, 'REST');
  const fault = on(tags, 'FAULT');
  const leak = on(tags, 'LEAK');
  const runTime = num(tags, 'RUN_TIME');
  const restTimer = timers['REST_TIMER'];
  const needleColor = pressure > 8 ? '#f43f5e' : pressure < 5 ? '#f59e0b' : '#22d3ee';

  return (
    <div className="relative w-full h-full">
      {/* Status */}
      {fault ? (
        <Badge tone="red" className="animate-pulse" style={{ left: 8, top: 8 }}>XƏTA: TƏZYİQ ARTMIR</Badge>
      ) : rest ? (
        <Badge tone="amber" style={{ left: 8, top: 8 }}>İSTİRAHƏT {(restTimer?.elapsed ?? 0).toFixed(1)} / 5 s</Badge>
      ) : comp ? (
        <Badge tone="green" style={{ left: 8, top: 8 }}>KOMPRESSOR İŞLƏYİR</Badge>
      ) : (
        <Badge style={{ left: 8, top: 8 }}>GÖZLƏMƏ</Badge>
      )}
      {leak && <Badge tone="amber" style={{ left: 8, top: 34 }}>SIZMA AKTİV</Badge>}
      <Led on={on(tags, 'DEMAND')} color="#22d3ee" label="TƏLƏB" style={{ left: 10, top: 62 }} />
      <Led on={fault} color="#f43f5e" label="FAULT" style={{ left: 80, top: 62 }} />

      <svg className="absolute inset-0" width={420} height={260}>
        <Pipe d="M115 150 H152" flowing={comp} color="#a5f3fc" />
        <Pipe d="M178 200 V210 H322 V194" flowing={pressure > 0.2} color="#a5f3fc" width={6} />
      </svg>

      {/* Compressor */}
      <motion.div
        className={cn(
          'absolute left-[15px] top-[104px] w-[100px] h-[76px] rounded-xl border-4 flex items-center gap-2 px-2 overflow-hidden',
          comp ? 'bg-emerald-900/60 border-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.35)]' : fault ? 'bg-rose-950/60 border-rose-500/70' : 'bg-slate-800 border-slate-600',
        )}
        animate={comp ? { x: [-1, 1, -1] } : { x: 0 }}
        transition={comp ? { repeat: Infinity, duration: 0.12 } : { duration: 0.1 }}
      >
        <div className="flex flex-col gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={cn('w-9 h-1 rounded-full', comp ? 'bg-emerald-400/60' : 'bg-slate-600')} />
          ))}
        </div>
        <div className="relative w-10 h-10 rounded-full border-2 border-slate-500 bg-slate-900">
          <div className={cn('absolute inset-0', comp && 'animate-spin')} style={{ animationDuration: '0.3s' }}>
            <div className="absolute left-1/2 top-0.5 bottom-0.5 -translate-x-1/2 w-1 rounded-full bg-slate-400" />
            <div className="absolute top-1/2 left-0.5 right-0.5 -translate-y-1/2 h-1 rounded-full bg-slate-400" />
          </div>
        </div>
      </motion.div>
      <div className="absolute left-[65px] top-[184px] -translate-x-1/2 text-[10px] font-bold font-mono text-slate-300">KOMPRESSOR</div>

      {/* Receiver */}
      <div className="absolute left-[150px] top-[72px] w-[56px] h-[130px] rounded-full border-4 border-slate-500 bg-gradient-to-r from-slate-600 to-slate-800 shadow-lg flex items-center justify-center">
        <span className="text-[9px] font-mono font-bold text-slate-300 -rotate-90 whitespace-nowrap">RESİVER</span>
      </div>
      {leak && (
        <div className="absolute left-[206px] top-[112px] w-[36px] h-[24px]">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute left-0 top-1/2 w-2 h-2 rounded-full bg-sky-200/60"
              animate={{ x: [0, 30], opacity: [0.8, 0], scale: [0.5, 1.6] }}
              transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.3, ease: 'easeOut' }}
            />
          ))}
        </div>
      )}

      {/* Gauge 0…12 bar */}
      <svg className="absolute inset-0" width={420} height={260}>
        <circle cx={G.cx} cy={G.cy} r={G.r} fill="#0f172a" stroke="#475569" strokeWidth={6} />
        <path d={arc(G.r - 14, 0, 12)} fill="none" stroke="#1e293b" strokeWidth={8} />
        <path d={arc(G.r - 14, 0, 5)} fill="none" stroke="#f59e0b" strokeOpacity={0.35} strokeWidth={8} />
        <path d={arc(G.r - 14, 5, 8)} fill="none" stroke="#10b981" strokeOpacity={0.5} strokeWidth={8} />
        <path d={arc(G.r - 14, 8, 12)} fill="none" stroke="#f43f5e" strokeOpacity={0.35} strokeWidth={8} />
        {Array.from({ length: 13 }, (_, p) => {
          const a = polar(G.r - 8, gAngle(p));
          const b = polar(G.r - (p % 2 === 0 ? 20 : 14), gAngle(p));
          const l = polar(G.r - 30, gAngle(p));
          return (
            <g key={p}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#94a3b8" strokeWidth={p % 2 === 0 ? 2 : 1} />
              {p % 2 === 0 && (
                <text x={l.x} y={l.y + 3} textAnchor="middle" fontSize={9} fill="#94a3b8" fontFamily="monospace">{p}</text>
              )}
            </g>
          );
        })}
        {[
          { p: 5, color: '#10b981', text: 'START' },
          { p: 8, color: '#f43f5e', text: 'STOP' },
        ].map((m) => {
          const a = polar(G.r - 2, gAngle(m.p));
          const b = polar(G.r - 24, gAngle(m.p));
          const l = polar(G.r + 12, gAngle(m.p));
          return (
            <g key={m.p}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={m.color} strokeWidth={3} />
              <text x={l.x} y={l.y + 3} textAnchor="middle" fontSize={8} fontWeight={700} fill={m.color} fontFamily="monospace">
                {m.p} {m.text}
              </text>
            </g>
          );
        })}
        <g style={{ transform: `rotate(${gAngle(pressure)}deg)`, transformOrigin: `${G.cx}px ${G.cy}px`, transition: 'transform 100ms linear' }}>
          <line x1={G.cx} y1={G.cy + 10} x2={G.cx} y2={G.cy - G.r + 22} stroke={needleColor} strokeWidth={3} strokeLinecap="round" />
        </g>
        <circle cx={G.cx} cy={G.cy} r={6} fill="#94a3b8" stroke="#e2e8f0" />
        <rect x={G.cx - 30} y={G.cy + 26} width={60} height={20} rx={4} fill="#020617" stroke="#334155" />
        <text x={G.cx} y={G.cy + 40} textAnchor="middle" fontSize={12} fontWeight={700} fill={needleColor} fontFamily="monospace">
          {pressure.toFixed(1)} bar
        </text>
      </svg>

      <Progress
        frac={runTime / 20}
        label="Fasiləsiz iş"
        value={`${runTime.toFixed(1)} / 20 s`}
        color={runTime > 15 ? '#f59e0b' : '#10b981'}
        active={comp}
        style={{ left: 8, top: 222, width: 220 }}
      />
    </div>
  );
}
