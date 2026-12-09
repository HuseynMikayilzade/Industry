import { BOTTLE, CONVEYOR, beltItems } from '../../../data/simConstants';
import { Badge, Belt, Led } from './parts';
import { num, on, timerFrac, type VizProps } from './utils';

/* Belt geometry on the 420×260 stage: x% (0…100) → px. */
const X0 = 20;
const XW = 380;
const PX_PER = XW / 100;
const px = (x: number) => X0 + x * PX_PER;

/** Clip area holding belt + products (stage y 100…230). */
const AREA_TOP = 100;
const BELT_Y = 90; // belt top, relative to the clip area

function CountBox({ title, count, total, done }: { title: string; count: number; total: number; done: boolean }) {
  return (
    <div className="absolute left-[10px] top-[8px] w-[118px] rounded-lg border border-slate-700 bg-slate-950/80 px-2 py-1 shadow-inner">
      <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">{title}</div>
      <div className={`font-mono text-2xl font-bold leading-tight ${done ? 'text-rose-400' : 'text-cyan-400'}`}>
        {Math.round(count)}
        <span className="text-sm text-slate-500"> / {total}</span>
      </div>
    </div>
  );
}

export function ConveyorViz({ tags, timers }: VizProps) {
  const pos = num(tags, 'BOX_POS');
  const sensor = on(tags, 'SENSOR');
  const run = on(tags, 'CONVEYOR_RUN');
  const sysStop = on(tags, 'SYS_STOP');
  const tDelay = on(tags, 'T_DELAY');
  const tWait = on(tags, 'T_WAIT');
  const count = num(tags, 'COUNT');
  const boxes = beltItems(pos, CONVEYOR.SPACING, CONVEYOR.SENSOR_X);
  const sx = px(CONVEYOR.SENSOR_X);

  const t2 = timers['TON_2S'];
  const t5 = timers['TON_5S'];

  return (
    <div className="relative w-full h-full">
      <CountBox title="Məhsul sayı" count={count} total={10} done={sysStop} />

      {sysStop ? (
        <Badge tone="red" style={{ left: 142, top: 12 }}>SİSTEM DAYANDI (SYS_STOP)</Badge>
      ) : tWait ? (
        <Badge tone="amber" style={{ left: 142, top: 12 }}>DAYANMA 5s · {(t5?.elapsed ?? 0).toFixed(1)}s</Badge>
      ) : tDelay ? (
        <Badge tone="blue" style={{ left: 142, top: 12 }}>GECİKMƏ 2s · {(t2?.elapsed ?? 0).toFixed(1)}s</Badge>
      ) : run ? (
        <Badge tone="green" style={{ left: 142, top: 12 }}>KONVEYER İŞLƏYİR</Badge>
      ) : (
        <Badge style={{ left: 142, top: 12 }}>DAYANIB</Badge>
      )}

      <Led on={run} label="MOTOR" style={{ left: 334, top: 12 }} />
      <Led on={sysStop} color="#ef4444" label="SYS STOP" style={{ left: 334, top: 32 }} />

      {/* Sensor beam (drawn under the boxes) */}
      <div
        className="absolute w-[2px] -translate-x-1/2 transition-all duration-100"
        style={{
          left: sx,
          top: 86,
          height: AREA_TOP + BELT_Y - 86,
          backgroundColor: sensor ? '#f43f5e' : 'rgba(244,63,94,0.25)',
          boxShadow: sensor ? '0 0 8px #f43f5e' : undefined,
        }}
      />
      {/* Sensor head */}
      <div className="absolute -translate-x-1/2 flex flex-col items-center" style={{ left: sx, top: 58 }}>
        <div className="w-12 h-5 rounded-md bg-slate-700 border-b-2 border-slate-600 shadow-md flex items-center justify-center">
          <div className={`w-2.5 h-2.5 rounded-full transition-colors duration-100 ${sensor ? 'bg-rose-500 shadow-[0_0_12px_#f43f5e]' : 'bg-slate-900'}`} />
        </div>
        <div className="w-2 h-3 bg-slate-500 rounded-b-sm" />
      </div>
      <div className="absolute text-[9px] font-mono font-bold text-slate-500" style={{ left: sx + 28, top: 62 }}>
        SENSOR {CONVEYOR.SENSOR_X}%
      </div>

      {/* Belt + boxes */}
      <div className="absolute left-0 w-[420px] h-[130px] overflow-hidden mask-edges" style={{ top: AREA_TOP }}>
        {boxes.map(({ k, x }) => (
          <div
            key={k}
            className="absolute w-[44px] h-[36px] rounded-sm bg-amber-700 border-t-2 border-l-2 border-amber-600 shadow-lg flex items-center justify-center overflow-hidden"
            style={{ left: px(x) - 22, top: BELT_Y - 37, transition: 'left 100ms linear' }}
          >
            <div className="absolute inset-1 border-2 border-dashed border-amber-900/40" />
            <span className="relative text-[10px] font-mono font-bold text-amber-950/70">#{k}</span>
          </div>
        ))}
        <Belt left={X0} top={BELT_Y} width={XW} travel={pos * PX_PER} />
      </div>
    </div>
  );
}

export function BottleConveyorViz({ tags, timers }: VizProps) {
  const pos = num(tags, 'BOTTLE_POS');
  const fill = on(tags, 'FILL_VALVE');
  const run = on(tags, 'CONVEYOR_RUN');
  const pause = on(tags, 'PAUSE');
  const sensor = on(tags, 'SENSOR');
  const count = num(tags, 'COUNT');
  const fillTimer = timers['FILL_TIMER'];
  const bottles = beltItems(pos, BOTTLE.SPACING, BOTTLE.NOZZLE_X);
  const nx = px(BOTTLE.NOZZLE_X);

  const BOTTLE_H = 58;
  const bottleTop = AREA_TOP + BELT_Y - BOTTLE_H - 1;

  const levelOf = (k: number, x: number) => {
    if (Math.abs(x - BOTTLE.NOZZLE_X) < 0.5) {
      if (fill) return timerFrac(fillTimer);
      if (fillTimer?.done) return 1;
    }
    return k >= 1 && x > BOTTLE.NOZZLE_X + 0.5 ? 1 : 0;
  };

  return (
    <div className="relative w-full h-full">
      <CountBox title="Butulka sayı" count={count} total={15} done={pause} />

      {pause ? (
        <Badge tone="amber" className="animate-pulse" style={{ left: 262, top: 12 }}>PAUZA · DAVAM basın</Badge>
      ) : fill ? (
        <Badge tone="blue" style={{ left: 262, top: 12 }}>DOLDURMA {(fillTimer?.elapsed ?? 0).toFixed(1)} / 3s</Badge>
      ) : run ? (
        <Badge tone="green" style={{ left: 262, top: 12 }}>KONVEYER İŞLƏYİR</Badge>
      ) : (
        <Badge style={{ left: 262, top: 12 }}>DAYANIB</Badge>
      )}
      <Led on={run} label="KONVEYER" style={{ left: 262, top: 40 }} />

      {/* Filler: hopper + nozzle */}
      <div className="absolute -translate-x-1/2 flex flex-col items-center" style={{ left: nx, top: 8 }}>
        <div className="w-16 h-8 rounded-t-md bg-gradient-to-b from-slate-600 to-slate-700 border border-slate-500 overflow-hidden flex items-end">
          <div className="w-full h-1/2 bg-blue-500/50" />
        </div>
        <div className="w-8 h-9 bg-gradient-to-b from-slate-600 to-slate-500 border-x border-slate-400 flex items-start justify-center pt-1.5">
          <div className={`w-3 h-3 rounded-full transition-colors duration-100 ${fill ? 'bg-blue-400 shadow-[0_0_10px_#60a5fa]' : 'bg-slate-800'}`} />
        </div>
        <div className="w-3 h-6 rounded-b-sm bg-slate-400 border-x border-b border-slate-300" />
      </div>
      {/* Liquid stream: nozzle tip (y=100) → bottle neck */}
      {fill && (
        <div
          className="absolute -translate-x-1/2 w-[4px] bg-blue-400/90 animate-pulse"
          style={{ left: nx, top: 100, height: bottleTop - 100 + 8, boxShadow: '0 0 8px rgba(59,130,246,0.8)' }}
        />
      )}
      <Led on={sensor} color="#f59e0b" label="SENSOR" style={{ left: nx + 24, top: 70 }} />

      {/* Belt + bottles */}
      <div className="absolute left-0 w-[420px] h-[130px] overflow-hidden mask-edges" style={{ top: AREA_TOP }}>
        {bottles.map(({ k, x }) => {
          const level = levelOf(k, x);
          return (
            <div
              key={k}
              className="absolute w-[28px] flex flex-col items-center"
              style={{ left: px(x) - 14, top: BELT_Y - BOTTLE_H - 1, height: BOTTLE_H, transition: 'left 100ms linear' }}
            >
              <div className="w-[10px] h-[12px] rounded-t-sm bg-white/15 border-t border-x border-white/30" />
              <div className="relative w-full flex-1 rounded-b-lg rounded-t-md bg-white/10 border border-white/25 overflow-hidden shadow-[inset_0_-5px_15px_rgba(255,255,255,0.08)]">
                <div
                  className="absolute bottom-0 w-full bg-blue-500/70"
                  style={{ height: `${level * 88}%`, transition: 'height 100ms linear' }}
                />
                <div className="absolute top-0 left-1 w-1 h-full rounded-full bg-gradient-to-b from-white/40 to-transparent" />
              </div>
            </div>
          );
        })}
        <Belt left={X0} top={BELT_Y} width={XW} travel={pos * PX_PER} />
      </div>
    </div>
  );
}
