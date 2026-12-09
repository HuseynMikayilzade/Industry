import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../lib/utils';
import { Badge, Beacon, Led, Pipe, Progress, Pump, Valve } from './parts';
import { clamp, num, on, timerFrac, type VizProps } from './utils';

const BORDER = 4;

interface TankProps {
  x: number;
  y: number;
  w: number;
  h: number;
  level: number;
  liquid?: string;
  surface?: string;
  className?: string;
  children?: ReactNode;
}

/** Vertical tank; `level` in %. Children are positioned inside the inner (liquid) box. */
function Tank({ x, y, w, h, level, liquid = 'bg-cyan-500/60', surface = 'bg-cyan-300/60', className, children }: TankProps) {
  return (
    <div
      className={cn(
        'absolute rounded-t-md rounded-b-xl border-slate-500 bg-slate-800/80 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] overflow-hidden',
        className,
      )}
      style={{ left: x, top: y, width: w, height: h, borderWidth: BORDER }}
    >
      <div className={cn('absolute bottom-0 left-0 right-0', liquid)} style={{ height: `${clamp(level, 0, 100)}%`, transition: 'height 100ms linear' }}>
        <div className={cn('absolute top-0 left-0 right-0 h-1', surface)} />
      </div>
      <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white/10 to-transparent pointer-events-none" />
      {children}
    </div>
  );
}

/** Dashed level mark inside a tank (percent of the inner height). */
function LevelMark({ pct, active, color }: { pct: number; active: boolean; color: string }) {
  return (
    <div
      className="absolute left-0 right-0 border-t border-dashed"
      style={{ bottom: `${pct}%`, borderColor: active ? color : 'rgba(148,163,184,0.45)' }}
    />
  );
}

/** Stage y of a level mark for a tank at (y, h). */
const markY = (y: number, h: number, pct: number) => y + BORDER + (h - 2 * BORDER) * (1 - pct / 100);

/* ------------------------------ Lab 2 ------------------------------ */

export function TankDualPumpViz({ tags }: VizProps) {
  const level = num(tags, 'LEVEL');
  const p1 = on(tags, 'PUMP1_RUN');
  const p2 = on(tags, 'PUMP2_RUN');
  const f1 = on(tags, 'PUMP1_FAULT');
  const f2 = on(tags, 'PUMP2_FAULT');
  const low = on(tags, 'LOW_LIMIT');
  const high = on(tags, 'HIGH_LIMIT');
  const drain = num(tags, 'DRAIN_RATE');
  const demand = on(tags, 'DEMAND');
  const select = on(tags, 'SELECT_BIT');

  const T = { x: 160, y: 40, w: 100, h: 180 };

  const pumpInfo = (name: string, hours: number, fault: boolean, run: boolean, left: number) => (
    <div className="absolute w-[84px] -translate-x-1/2 flex flex-col items-center leading-tight" style={{ left, top: 222 }}>
      <span className={cn('text-[10px] font-bold font-mono', run ? 'text-emerald-400' : 'text-slate-300')}>{name}</span>
      <span className="text-[10px] font-mono text-cyan-400">{hours.toFixed(1)} s</span>
      {fault && <span className="text-[9px] font-bold font-mono text-rose-400">NASAZ</span>}
    </div>
  );

  return (
    <div className="relative w-full h-full">
      <svg className="absolute inset-0" width={420} height={260}>
        <Pipe d="M8 196 H50" flowing={p1} />
        <Pipe d="M70 176 V24 H185 V42" flowing={p1} />
        <Pipe d="M412 196 H370" flowing={p2} />
        <Pipe d="M350 176 V24 H235 V42" flowing={p2} />
        <Pipe d="M210 218 V262" flowing={drain > 0 && level > 0} color="#60a5fa" />
        <Valve x={210} y={238} open={drain > 0} color="#f59e0b" vertical />
      </svg>

      <Tank {...T} level={level}>
        <LevelMark pct={90} active={high} color="#3b82f6" />
        <LevelMark pct={20} active={low} color="#f59e0b" />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-lg font-bold text-white drop-shadow">{level.toFixed(0)}%</div>
      </Tank>
      <Led on={high} color="#3b82f6" label="H 90%" style={{ left: 266, top: markY(T.y, T.h, 90) - 6 }} />
      <Led on={low} color="#f59e0b" label="L 20%" style={{ left: 266, top: markY(T.y, T.h, 20) - 6 }} />
      <div className="absolute text-[10px] font-mono font-bold text-amber-400/90" style={{ left: 238, top: 232 }}>ÇIXIŞ {drain.toFixed(0)}%</div>

      <Pump running={p1} fault={f1} style={{ left: 48, top: 174 }} />
      <Pump running={p2} fault={f2} style={{ left: 328, top: 174 }} />
      {pumpInfo('NASOS 1', num(tags, 'P1_HOURS'), f1, p1, 70)}
      {pumpInfo('NASOS 2', num(tags, 'P2_HOURS'), f2, p2, 350)}

      <Led on={demand} color="#22d3ee" label="TƏLƏB" style={{ left: 8, top: 44 }} />
      <div className="absolute text-[10px] font-mono text-slate-400" style={{ left: 8, top: 64 }}>
        SEÇİM: <span className="font-bold text-cyan-400">{select ? 'N2' : 'N1'}</span>
      </div>

      <Beacon on={on(tags, 'ALARM')} style={{ left: 380, top: 2 }} />
    </div>
  );
}

/* ------------------------------ Lab 4 ------------------------------ */

const PHASES = ['Gözləmə', 'Doldurma', 'Qarışdırma', 'Boşaltma'];

export function TankMixerViz({ tags, timers }: VizProps) {
  const level = num(tags, 'LEVEL');
  const fill = on(tags, 'FILL_VALVE');
  const drain = on(tags, 'DRAIN_VALVE');
  const mix = on(tags, 'MIXER_RUN');
  const alarm = on(tags, 'ALARM');
  const temp = num(tags, 'TEMP');
  const phase = Math.round(num(tags, 'PHASE'));
  const mixTimer = timers['MIX_TIMER'];

  const T = { x: 150, y: 60, w: 140, h: 165 };
  const innerTop = T.y + BORDER;
  const innerH = T.h - 2 * BORDER;
  const surfaceY = innerTop + innerH * (1 - clamp(level, 0, 100) / 100);

  return (
    <div className="relative w-full h-full">
      <svg className="absolute inset-0" width={420} height={260}>
        <Pipe d="M6 32 H175 V64" flowing={fill} color="#60a5fa" />
        <Valve x={90} y={32} open={fill} color="#3b82f6" />
        <Pipe d="M260 225 V246 H414" flowing={drain && level > 0} color="#818cf8" />
        <Valve x={330} y={246} open={drain} color="#f59e0b" />
      </svg>
      <div className="absolute text-[9px] font-mono font-bold text-slate-500" style={{ left: 104, top: 8 }}>DOLDURMA</div>
      <div className="absolute text-[9px] font-mono font-bold text-slate-500" style={{ left: 346, top: 226 }}>BOŞALTMA</div>

      <Tank {...T} level={level} liquid="bg-indigo-500/60" surface="bg-indigo-300/60" className="rounded-b-3xl">
        <LevelMark pct={95} active={on(tags, 'HIGH_SW')} color="#3b82f6" />
        <LevelMark pct={5} active={on(tags, 'LOW_SW')} color="#f59e0b" />
        <div className="absolute right-2 bottom-3 font-mono text-xs font-bold text-white/90">{level.toFixed(0)}%</div>
      </Tank>

      {/* Fill stream */}
      {fill && (
        <div
          className="absolute w-[5px] bg-blue-400/80 animate-pulse"
          style={{ left: 172.5, top: 64, height: Math.max(0, surfaceY - 64), boxShadow: '0 0 6px rgba(59,130,246,0.8)' }}
        />
      )}

      {/* Mixer: motor, shaft, impeller */}
      <div
        className={cn(
          'absolute left-[203px] top-[12px] w-[34px] h-[34px] rounded-md border flex items-center justify-center font-mono text-xs font-bold',
          mix ? 'bg-emerald-900/70 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-slate-700 border-slate-500 text-slate-400',
        )}
      >
        M
      </div>
      <div className="absolute left-[219px] top-[46px] w-[3px] h-[150px] bg-slate-300" />
      <motion.div
        className="absolute left-[190px] top-[190px] w-[60px] h-[8px] flex justify-between"
        animate={mix ? { scaleX: [1, -1, 1] } : { scaleX: 1 }}
        transition={mix ? { repeat: Infinity, duration: 0.5, ease: 'linear' } : { duration: 0.2 }}
      >
        <div className="w-[26px] h-full rounded-sm bg-slate-400" />
        <div className="w-[26px] h-full rounded-sm bg-slate-500" />
      </motion.div>

      <Led on={on(tags, 'HIGH_SW')} color="#3b82f6" label="HIGH_SW" style={{ left: 296, top: markY(T.y, T.h, 95) - 6 }} />
      <Led on={on(tags, 'LOW_SW')} color="#f59e0b" label="LOW_SW" style={{ left: 296, top: markY(T.y, T.h, 5) - 6 }} />

      {/* Process info */}
      <div className="absolute left-[8px] top-[56px] w-[134px] rounded-lg border border-slate-700 bg-slate-950/80 px-2 py-1">
        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Faza {phase}</div>
        <div className="text-sm font-bold text-cyan-400">{PHASES[phase] ?? '—'}</div>
      </div>
      <div
        className={cn(
          'absolute left-[8px] top-[106px] w-[134px] rounded-lg border px-2 py-1',
          alarm ? 'border-rose-500/60 bg-rose-950/60' : 'border-slate-700 bg-slate-950/80',
        )}
      >
        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Temperatur</div>
        <div className={cn('font-mono text-lg font-bold leading-tight', alarm ? 'text-rose-400' : temp > 36 ? 'text-amber-400' : 'text-emerald-400')}>
          {temp.toFixed(1)} °C
        </div>
      </div>
      <Progress
        frac={timerFrac(mixTimer)}
        label="Qarışdırma"
        value={`${(mixTimer?.elapsed ?? 0).toFixed(1)} / 10 s`}
        color={alarm && phase === 2 ? '#f59e0b' : '#10b981'}
        active={mix}
        style={{ left: 8, top: 160, width: 134 }}
      />
      {alarm && phase === 2 && (
        <div className="absolute left-[8px] top-[190px] w-[134px] text-[9px] font-mono text-amber-400 leading-tight">
          Alarm: qarışdırma pauzada (≤38 °C gözlənilir)
        </div>
      )}
      <div className="absolute left-[8px] top-[226px] text-[10px] font-mono text-slate-400">
        Dövr: <span className="font-bold text-cyan-400">{Math.round(num(tags, 'CYCLES'))}</span>
      </div>

      <Beacon on={alarm} label="T > 40" style={{ left: 378, top: 2 }} />
    </div>
  );
}

/* ------------------------------ Lab 7 ------------------------------ */

export function DualTankViz({ tags }: VizProps) {
  const levelA = num(tags, 'TANK_A_LEVEL');
  const levelB = num(tags, 'TANK_B_LEVEL');
  const pump = on(tags, 'PUMP_RUN');
  const alarm = on(tags, 'ALARM');
  const stuck = on(tags, 'SENSOR_FAIL');
  const inRate = num(tags, 'TANK_A_IN');
  const outRate = num(tags, 'TANK_B_OUT');

  const A = { x: 50, y: 50, w: 90, h: 170 };
  const B = { x: 280, y: 50, w: 90, h: 170 };

  return (
    <div className="relative w-full h-full">
      <svg className="absolute inset-0" width={420} height={260}>
        <Pipe d="M6 30 H95 V54" flowing={inRate > 0} color="#22d3ee" />
        <Pipe d="M140 205 H190" flowing={pump} color="#22d3ee" />
        <Pipe d="M210 185 V28 H325 V54" flowing={pump} color="#22d3ee" />
        <Pipe d="M325 220 V246 H414" flowing={outRate > 0 && levelB > 0} color="#818cf8" />
      </svg>
      <div className="absolute text-[9px] font-mono font-bold text-slate-500" style={{ left: 8, top: 8 }}>GİRİŞ {inRate.toFixed(0)}%/s</div>
      <div className="absolute text-[9px] font-mono font-bold text-slate-500" style={{ left: 336, top: 228 }}>ÇIXIŞ {outRate.toFixed(0)}%/s</div>

      <Tank {...A} level={levelA}>
        <LevelMark pct={95} active={on(tags, 'A_HIGH')} color="#3b82f6" />
        <LevelMark pct={5} active={on(tags, 'A_LOW')} color="#f59e0b" />
        <div className="absolute left-2 top-2 text-[10px] font-bold font-mono text-slate-300">TANK A</div>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-base font-bold text-white drop-shadow">{levelA.toFixed(0)}%</div>
      </Tank>
      <Tank {...B} level={levelB} liquid="bg-indigo-500/60" surface="bg-indigo-300/60">
        <LevelMark pct={95} active={on(tags, 'B_HIGH')} color="#3b82f6" />
        <LevelMark pct={5} active={on(tags, 'B_LOW')} color="#f59e0b" />
        <div className="absolute left-2 top-2 text-[10px] font-bold font-mono text-slate-300">TANK B</div>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-base font-bold text-white drop-shadow">{levelB.toFixed(0)}%</div>
      </Tank>

      {/* Discrete level sensors */}
      <Led on={on(tags, 'A_HIGH')} color="#3b82f6" label="HI" style={{ left: 8, top: markY(A.y, A.h, 95) - 6 }} />
      <Led on={on(tags, 'A_LOW')} color="#f59e0b" label="LO" style={{ left: 8, top: markY(A.y, A.h, 5) - 6 }} />
      <Led on={on(tags, 'B_HIGH')} color={stuck ? '#f43f5e' : '#3b82f6'} label="HI" style={{ left: 378, top: markY(B.y, B.h, 95) - 6 }} />
      <Led on={on(tags, 'B_LOW')} color="#f59e0b" label="LO" style={{ left: 378, top: markY(B.y, B.h, 5) - 6 }} />

      <Pump running={pump} style={{ left: 188, top: 183 }} />
      <div className={cn('absolute -translate-x-1/2 text-[10px] font-bold font-mono', pump ? 'text-emerald-400' : 'text-slate-400')} style={{ left: 210, top: 232 }}>
        NASOS
      </div>

      {stuck && <Badge tone="amber" style={{ left: 140, top: 2 }}>B_HIGH İLİŞİB</Badge>}
      {alarm && <Badge tone="red" className="animate-pulse" style={{ left: 217, top: 100 }}>ZİDDİYYƏT</Badge>}
      <Beacon on={alarm} style={{ left: 382, top: 0 }} />
    </div>
  );
}
