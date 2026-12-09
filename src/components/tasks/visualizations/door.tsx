import { motion } from 'framer-motion';
import { PersonStanding } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Led } from './parts';
import { clamp, num, on, type VizProps } from './utils';

/* Door opening on the stage */
const OPEN_X = 78;
const OPEN_Y = 58;
const OPEN_W = 264;
const OPEN_H = 174;
const PANEL_W = OPEN_W / 2;
/** Panels slide into the wall pockets, leaving a small visible edge. */
const TRAVEL = PANEL_W * 0.92;

export function AutoDoorViz({ tags, timers }: VizProps) {
  const pos = clamp(num(tags, 'DOOR_POS'), 0, 100);
  const openM = on(tags, 'OPEN_MOTOR');
  const closeM = on(tags, 'CLOSE_MOTOR');
  const sensor = on(tags, 'OBJECT_SENSOR');
  const lsOpen = on(tags, 'LS_OPEN');
  const lsClosed = on(tags, 'LS_CLOSED');
  const doorTimer = timers['DOOR_TIMER'];
  const shift = (pos / 100) * TRAVEL;
  const panelStyle = { transition: 'transform 100ms linear' } as const;

  const arrow = (dir: 'left' | 'right', color: string) => (
    <motion.span
      className={cn('absolute top-1/2 -translate-y-1/2 text-xl font-bold', color)}
      style={dir === 'left' ? { left: 14 } : { right: 14 }}
      animate={{ x: dir === 'left' ? [4, -4] : [-4, 4] }}
      transition={{ repeat: Infinity, duration: 0.5 }}
    >
      {dir === 'left' ? '‹' : '›'}
    </motion.span>
  );

  return (
    <div className="relative w-full h-full">
      {/* Wall + frame */}
      <div className="absolute left-[70px] top-[50px] w-[280px] h-[182px] rounded-t-lg border-x-8 border-t-8 border-slate-500 bg-slate-950/40" />

      {/* Opening: everything inside is clipped so panels never leave the frame */}
      <div className="absolute overflow-hidden bg-slate-950/70" style={{ left: OPEN_X, top: OPEN_Y, width: OPEN_W, height: OPEN_H }}>
        <div className={cn('absolute left-1/2 bottom-1 -translate-x-1/2 transition-opacity duration-200', sensor ? 'opacity-100' : 'opacity-0')}>
          <PersonStanding size={96} className="text-amber-300/80" strokeWidth={1.5} />
        </div>

        {/* Left panel */}
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-slate-600 to-slate-700 border-r border-slate-400/60"
          style={{ width: PANEL_W, transform: `translateX(${-shift}px)`, ...panelStyle }}
        >
          {[1, 2, 3].map((i) => (
            <div key={i} className="absolute top-0 h-full w-px bg-slate-500/30" style={{ left: `${i * 25}%` }} />
          ))}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-7 rounded-sm bg-slate-400 shadow-md" />
          {openM && arrow('left', 'text-emerald-400')}
          {closeM && arrow('right', 'text-sky-400')}
        </div>

        {/* Right panel */}
        <div
          className="absolute top-0 right-0 h-full bg-gradient-to-l from-slate-600 to-slate-700 border-l border-slate-400/60"
          style={{ width: PANEL_W, transform: `translateX(${shift}px)`, ...panelStyle }}
        >
          {[1, 2, 3].map((i) => (
            <div key={i} className="absolute top-0 h-full w-px bg-slate-500/30" style={{ left: `${i * 25}%` }} />
          ))}
          <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-7 rounded-sm bg-slate-400 shadow-md" />
          {openM && arrow('right', 'text-emerald-400')}
          {closeM && arrow('left', 'text-sky-400')}
        </div>

        {/* Limit switch actuators on the top rail */}
        <div className={cn('absolute top-0 w-3 h-2 rounded-b-sm', lsOpen ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-slate-500')} style={{ left: PANEL_W - TRAVEL - 6 }} />
        <div className={cn('absolute top-0 w-3 h-2 rounded-b-sm -translate-x-1/2', lsClosed ? 'bg-sky-400 shadow-[0_0_8px_#38bdf8]' : 'bg-slate-500')} style={{ left: PANEL_W }} />

        {/* Sensor detection waves */}
        {sensor &&
          [0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 -top-6 -translate-x-1/2 w-28 h-14 rounded-b-full border-b-2 border-amber-400/60"
              initial={{ opacity: 0.8, scale: 0.4 }}
              animate={{ opacity: 0, scale: 1.6 }}
              transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.4 }}
            />
          ))}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-400/30" />
      </div>

      {/* Motion sensor */}
      <div className="absolute left-[210px] top-[12px] -translate-x-1/2 flex flex-col items-center">
        <div className={cn('w-11 h-6 rounded-t-full border-2 flex items-end justify-center pb-0.5', sensor ? 'bg-amber-900/60 border-amber-500' : 'bg-slate-800 border-slate-600')}>
          <div className={cn('w-3 h-3 rounded-full transition-colors duration-100', sensor ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]' : 'bg-slate-700')} />
        </div>
      </div>
      <div className="absolute left-[238px] top-[16px] text-[9px] font-mono font-bold text-slate-500">SENSOR</div>

      {/* Motors and limit switches */}
      <Led on={openM} color="#10b981" label="AÇILIR" style={{ left: 4, top: 86 }} labelClassName={openM ? 'text-emerald-400' : undefined} />
      <Led on={lsOpen} color="#10b981" label="LS AÇIQ" style={{ left: 4, top: 128 }} />
      <Led on={closeM} color="#38bdf8" label="BAĞLANIR" labelFirst style={{ right: 4, top: 86 }} labelClassName={closeM ? 'text-sky-400' : undefined} />
      <Led on={lsClosed} color="#38bdf8" label="LS BAĞLI" labelFirst style={{ right: 4, top: 128 }} />

      <div className="absolute left-[78px] top-[238px] text-[10px] font-mono text-slate-400">
        MÖVQE <span className="font-bold text-cyan-400">{pos.toFixed(0)}%</span>
      </div>
      {doorTimer?.active && (
        <div className="absolute right-[78px] top-[238px] text-[10px] font-mono text-amber-400">
          Bağlanmaya: {(doorTimer.preset - doorTimer.elapsed).toFixed(1)} s
        </div>
      )}
    </div>
  );
}
