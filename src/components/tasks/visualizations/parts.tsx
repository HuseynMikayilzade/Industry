import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../../lib/utils';
import { ScaleToFit } from './ScaleToFit';

/** Outer card of a visualization: gradient background + scaled 420×260 stage. */
export function VizFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'relative w-full h-full min-h-[200px] rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 shadow-inner overflow-hidden',
        className,
      )}
    >
      <div className="absolute inset-2">
        <ScaleToFit>{children}</ScaleToFit>
      </div>
    </div>
  );
}

interface LedProps {
  on: boolean;
  color?: string;
  label?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
  labelFirst?: boolean;
  labelClassName?: string;
}

export function Led({ on, color = '#10b981', label, size = 10, className, style, labelFirst, labelClassName }: LedProps) {
  const dot = (
    <span
      className="rounded-full shrink-0 transition-all duration-200 border border-slate-900/60"
      style={{
        width: size,
        height: size,
        backgroundColor: on ? color : '#1e293b',
        boxShadow: on ? `0 0 8px ${color}` : 'inset 0 1px 2px rgba(0,0,0,0.6)',
      }}
    />
  );
  return (
    <div className={cn('absolute flex items-center gap-1.5 whitespace-nowrap', className)} style={style}>
      {labelFirst && label && <span className={cn('text-[10px] font-bold font-mono text-slate-400', labelClassName)}>{label}</span>}
      {dot}
      {!labelFirst && label && <span className={cn('text-[10px] font-bold font-mono text-slate-400', labelClassName)}>{label}</span>}
    </div>
  );
}

export function Beacon({ on, label = 'ALARM', style }: { on: boolean; label?: string; style?: CSSProperties }) {
  return (
    <div className="absolute flex flex-col items-center" style={style}>
      <div className="relative w-7 h-7 rounded-t-full bg-slate-800 border border-slate-600 overflow-hidden">
        <div className={cn('absolute inset-0 transition-colors duration-200', on ? 'bg-rose-500 animate-pulse' : 'bg-slate-700')} />
        {on && <div className="absolute left-1/2 top-1 -translate-x-1/2 w-2 h-2 rounded-full bg-white/80 shadow-[0_0_10px_#fff]" />}
      </div>
      <div className="w-9 h-2 rounded-sm bg-slate-700 border border-slate-600" />
      <span className={cn('mt-0.5 text-[9px] font-bold font-mono tracking-wider', on ? 'text-rose-400' : 'text-slate-500')}>{label}</span>
      {on && <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-rose-500/20 blur-md pointer-events-none" />}
    </div>
  );
}

export function Badge({ children, tone = 'slate', style, className }: { children: ReactNode; tone?: 'slate' | 'green' | 'amber' | 'red' | 'blue'; style?: CSSProperties; className?: string }) {
  const tones = {
    slate: 'bg-slate-800/80 text-slate-400 border-slate-700',
    green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/50',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/50',
    red: 'bg-rose-500/15 text-rose-400 border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.3)]',
    blue: 'bg-sky-500/15 text-sky-400 border-sky-500/50',
  } as const;
  return (
    <div
      className={cn('absolute px-2 py-0.5 rounded-md border text-[10px] font-bold font-mono tracking-wider whitespace-nowrap', tones[tone], className)}
      style={style}
    >
      {children}
    </div>
  );
}

/** Rotating pump/fan impeller. */
export function Pump({ running, fault, size = 44, style, label }: { running: boolean; fault?: boolean; size?: number; style?: CSSProperties; label?: string }) {
  return (
    <div className="absolute" style={{ width: size, height: size, ...style }}>
      <div
        className={cn(
          'relative w-full h-full rounded-full border-4 flex items-center justify-center shadow-lg transition-colors duration-200',
          fault
            ? 'bg-rose-950 border-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.6)]'
            : running
              ? 'bg-emerald-700 border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.5)]'
              : 'bg-slate-800 border-slate-600',
        )}
      >
        <div className={cn('absolute inset-1', running && 'animate-spin')} style={{ animationDuration: '0.6s' }}>
          <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-1.5 rounded-full bg-slate-900/60" />
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1.5 rounded-full bg-slate-900/60" />
        </div>
        <div className="relative w-2.5 h-2.5 rounded-full bg-slate-300" />
        {fault && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 10 10">
            <path d="M2.5 2.5 L7.5 7.5 M7.5 2.5 L2.5 7.5" stroke="#f43f5e" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        )}
      </div>
      {label && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 text-[10px] font-bold font-mono text-slate-300 whitespace-nowrap">{label}</div>
      )}
    </div>
  );
}

/** Horizontal bar with caption, absolutely positioned. */
export function Progress({ frac, label, value, color = '#22d3ee', style, active = true }: { frac: number; label: string; value: string; color?: string; style?: CSSProperties; active?: boolean }) {
  return (
    <div className="absolute" style={style}>
      <div className="flex justify-between items-end text-[10px] font-mono mb-1">
        <span className="font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        <span className={active ? 'text-slate-200' : 'text-slate-500'}>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
        <div className="h-full rounded-full transition-[width] duration-100 ease-linear" style={{ width: `${Math.max(0, Math.min(1, frac)) * 100}%`, backgroundColor: color, boxShadow: frac > 0 ? `0 0 6px ${color}` : undefined }} />
      </div>
    </div>
  );
}

/** Conveyor belt whose stripes travel left → right by `travel` px (same direction as the products). */
export function Belt({ left, top, width, travel, rollers = 7 }: { left: number; top: number; width: number; travel: number; rollers?: number }) {
  const R = 8;
  const deg = ((travel / R) * 180) / Math.PI;
  const step = (width - 2 * R - 8) / (rollers - 1);
  return (
    <>
      <div
        className="absolute rounded-full border border-slate-600 bg-slate-800 shadow-lg"
        style={{
          left,
          top,
          width,
          height: 14,
          backgroundImage: 'repeating-linear-gradient(115deg, transparent 0 9px, rgba(2,6,23,0.85) 9px 13px)',
          backgroundPosition: `${travel}px 0`,
          transition: 'background-position 100ms linear',
        }}
      />
      {Array.from({ length: rollers }, (_, i) => (
        <div
          key={i}
          className="absolute rounded-full border-[3px] border-slate-600 bg-slate-800 flex items-center justify-center shadow-md"
          style={{
            left: left + 4 + i * step,
            top: top + 16,
            width: 2 * R,
            height: 2 * R,
            transform: `rotate(${deg}deg)`,
            transition: 'transform 100ms linear',
          }}
        >
          <div className="w-[2px] h-[8px] bg-slate-400 rounded-full" />
        </div>
      ))}
    </>
  );
}

/* ----------------------------- SVG helpers ----------------------------- */

export function Pipe({ d, flowing, color = '#22d3ee', width = 8 }: { d: string; flowing?: boolean; color?: string; width?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#1e293b" strokeWidth={width + 3} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#475569" strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
      {flowing && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={Math.max(2, width * 0.45)}
          strokeDasharray="6 10"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-flow"
          style={{ filter: `drop-shadow(0 0 3px ${color})` }}
        />
      )}
    </g>
  );
}

/** Bow-tie valve symbol centered at (x, y) on a horizontal (or vertical) pipe. */
export function Valve({ x, y, open, color = '#3b82f6', vertical }: { x: number; y: number; open: boolean; color?: string; vertical?: boolean }) {
  const fill = open ? color : '#334155';
  const d = vertical
    ? `M${x - 8} ${y - 10} L${x + 8} ${y - 10} L${x - 8} ${y + 10} L${x + 8} ${y + 10} Z`
    : `M${x - 10} ${y - 8} L${x + 10} ${y + 8} L${x + 10} ${y - 8} L${x - 10} ${y + 8} Z`;
  return (
    <g>
      {!vertical && <line x1={x} y1={y} x2={x} y2={y - 16} stroke="#64748b" strokeWidth="2" />}
      {!vertical && <rect x={x - 7} y={y - 20} width="14" height="4" rx="1" fill="#64748b" />}
      {vertical && <line x1={x} y1={y} x2={x + 16} y2={y} stroke="#64748b" strokeWidth="2" />}
      {vertical && <rect x={x + 16} y={y - 7} width="4" height="14" rx="1" fill="#64748b" />}
      <path d={d} fill={fill} stroke={open ? '#e2e8f0' : '#64748b'} strokeWidth="1.2" strokeLinejoin="round" style={{ filter: open ? `drop-shadow(0 0 4px ${color})` : undefined }} />
    </g>
  );
}
