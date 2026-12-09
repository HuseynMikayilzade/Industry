import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, Cpu } from 'lucide-react';
import type { CoilDef, ContactDef, RungDef } from '../../data/tasksData';
import type { CounterState, SimTags, TaskStore, TimerState } from '../../store/createTaskStore';
import { cn } from '../../lib/utils';

interface TaskLadderViewProps {
  rungsDef: RungDef[];
  useTaskStore: TaskStore;
}

const CMP_RE = /^(>=|<=|==|>|<)\s*(.+)$/;

const numOf = (v: unknown) => (typeof v === 'number' ? v : v === true ? 1 : 0);

/** Evaluates one contact: timer done bits (`X.Q`), numeric comparisons (`> 30`, `< P1_HOURS`) or BOOL; NC inverts. */
function evalContact(contact: ContactDef, tags: SimTags, timers: Record<string, TimerState>): boolean {
  let value: boolean;
  if (contact.tag.endsWith('.Q')) {
    value = timers[contact.tag.slice(0, -2)]?.done ?? false;
  } else {
    const m = contact.label?.trim().match(CMP_RE);
    if (m) {
      const lhs = numOf(tags[contact.tag]);
      const rhsRaw = m[2].trim();
      const rhsNum = Number(rhsRaw);
      const rhs = Number.isFinite(rhsNum) ? rhsNum : numOf(tags[rhsRaw]);
      switch (m[1]) {
        case '>=': value = lhs >= rhs; break;
        case '<=': value = lhs <= rhs; break;
        case '==': value = Math.abs(lhs - rhs) < 1e-6; break;
        case '>': value = lhs > rhs; break;
        default: value = lhs < rhs;
      }
    } else {
      value = tags[contact.tag] === true;
    }
  }
  return contact.type === 'NC' ? !value : value;
}

const wireCls = (powered: boolean) =>
  cn('h-0.5 shrink-0 transition-colors duration-150', powered ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700');

/** Name row (top) / note row (bottom) keep every element vertically symmetric around the wire. */
const NAME_ROW = 'h-4 flex items-end text-[10px] font-mono whitespace-nowrap leading-none';
const NOTE_ROW = 'h-4 flex items-start pt-0.5 text-[9px] font-mono whitespace-nowrap leading-none';

function Contact({ contact, closed, powered }: { contact: ContactDef; closed: boolean; powered: boolean }) {
  const bar = cn('w-1 h-6 transition-colors duration-150', closed ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-500');
  return (
    <div className="flex flex-col items-center px-1 shrink-0">
      <span className={cn(NAME_ROW, closed ? 'text-emerald-400' : 'text-slate-400')}>{contact.tag}</span>
      <div className="relative flex items-center">
        <div className={wireCls(powered)} style={{ width: 6 }} />
        <div className={bar} />
        <div className="w-4" />
        <div className={bar} />
        <div className={wireCls(powered && closed)} style={{ width: 6 }} />
        {contact.type === 'NC' && (
          <div className={cn('absolute left-1/2 top-1/2 w-0.5 h-7 -translate-x-1/2 -translate-y-1/2 rotate-45', closed ? 'bg-emerald-400' : 'bg-slate-300')} />
        )}
      </div>
      <span className={cn(NOTE_ROW, contact.label ? 'text-amber-400/90' : 'text-slate-600')}>
        {contact.label ?? contact.type}
      </span>
    </div>
  );
}

function Coil({ coil, powered, tags, timers, counters }: { coil: CoilDef; powered: boolean; tags: SimTags; timers: Record<string, TimerState>; counters: Record<string, CounterState> }) {
  const isBox = coil.type === 'TON' || coil.type === 'TONR' || coil.type === 'CTU' || coil.type === 'MOVE';

  if (isBox) {
    let extra: string;
    if (coil.type === 'TON' || coil.type === 'TONR') {
      const t = timers[coil.tag];
      extra = `ET=${(t?.elapsed ?? 0).toFixed(1)}s${t?.done ? ' Q' : ''}`;
    } else if (coil.type === 'CTU') {
      extra = `CV=${counters[coil.tag]?.count ?? 0}`;
    } else {
      extra = `→ ${coil.tag}`;
    }
    const head = coil.type === 'MOVE' ? `MOVE ${coil.label ?? ''}`.trim() : `${coil.type} ${coil.label ?? ''}`.trim();
    return (
      <div className="flex flex-col items-center px-1 shrink-0">
        <span className={cn(NAME_ROW, powered ? 'text-emerald-400' : 'text-slate-400')}>{coil.type === 'MOVE' ? 'MOVE' : coil.tag}</span>
        <div
          className={cn(
            'min-w-[84px] rounded border px-2 py-1 flex flex-col items-center font-mono leading-tight transition-colors duration-150',
            powered ? 'border-emerald-500/80 bg-emerald-500/10 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'border-slate-600 bg-slate-900/80',
          )}
        >
          <span className={cn('text-[10px] font-bold whitespace-nowrap', powered ? 'text-emerald-300' : 'text-slate-300')}>{head}</span>
          <span className="text-[9px] text-cyan-400/90 whitespace-nowrap">{extra}</span>
        </div>
        <span className={NOTE_ROW} />
      </div>
    );
  }

  const letter = coil.type === 'SET' ? 'S' : coil.type === 'RESET' ? 'R' : ' ';
  const tagOn = tags[coil.tag] === true;
  const paren = cn('transition-colors duration-150', powered ? 'text-emerald-500 drop-shadow-[0_0_5px_#10b981]' : 'text-slate-500');
  return (
    <div className="flex flex-col items-center px-1 shrink-0">
      <span className={cn(NAME_ROW, powered ? 'text-emerald-400' : 'text-slate-400')}>{coil.tag}</span>
      <div className="h-6 flex items-center gap-0.5 text-base font-bold font-mono">
        <span className={paren}>(</span>
        <span className={cn('w-3 text-center text-xs', powered ? 'text-emerald-300' : 'text-slate-400')}>{letter}</span>
        <span className={paren}>)</span>
      </div>
      <span className={cn(NOTE_ROW, tagOn ? 'text-emerald-400' : 'text-slate-600')}>{tagOn ? '= 1' : '= 0'}</span>
    </div>
  );
}

export function TaskLadderView({ rungsDef, useTaskStore }: TaskLadderViewProps) {
  const tags = useTaskStore((s) => s.tags);
  const timers = useTaskStore((s) => s.timers);
  const counters = useTaskStore((s) => s.counters);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);

  const renderRung = (rung: RungDef, idx: number) => {
    const closed = rung.contacts.map((c) => evalContact(c, tags, timers));
    // Series contacts: power after contact i = AND of contacts 0…i
    const powerAfter: boolean[] = [];
    let flow = true;
    for (const c of closed) {
      flow = flow && c;
      powerAfter.push(flow);
    }
    const powered = flow;

    return (
      <div key={rung.id} className="mb-3 last:mb-0">
        <div className="text-[10px] text-slate-500 font-mono mb-0.5 whitespace-nowrap">
          <span className="text-sky-500/80">{String(idx + 1).padStart(2, '0')}</span> · {rung.label}
        </div>
        <div className="flex items-center py-1 border-l-4 border-l-emerald-500/80 border-r-4 border-r-slate-600 min-h-[64px]">
          <div className={wireCls(true)} style={{ width: 12 }} />
          {rung.contacts.map((contact, i) => (
            <div key={i} className="flex items-center shrink-0">
              <Contact contact={contact} closed={closed[i]} powered={i === 0 ? true : powerAfter[i - 1]} />
              {i < rung.contacts.length - 1 && <div className={wireCls(powerAfter[i])} style={{ width: 12 }} />}
            </div>
          ))}
          <div className={cn(wireCls(powered), 'flex-1 min-w-6')} />
          <Coil coil={rung.coil} powered={powered} tags={tags} timers={timers} counters={counters} />
          <div className={wireCls(powered)} style={{ width: 12 }} />
        </div>
      </div>
    );
  };

  const content = (
    <div className="p-3 overflow-auto custom-scrollbar flex-1 min-h-0 relative bg-slate-900/50">
      <div className="w-max min-w-full" style={{ zoom: expanded ? zoom : 1 }}>
        {rungsDef.map(renderRung)}
      </div>
    </div>
  );

  if (expanded) {
    return createPortal(
      <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col">
        <div className="h-14 shrink-0 border-b border-slate-800 flex items-center justify-between gap-2 px-3 sm:px-6 bg-slate-900">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Cpu className="text-sky-400 shrink-0" />
            <h2 className="text-sm sm:text-lg font-orbitron text-sky-400 tracking-wider truncate">Ladder Məntiqi</h2>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="flex bg-slate-800 rounded-lg p-1">
              <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} className="px-3 py-1 text-slate-400 hover:text-white" aria-label="Kiçilt">
                -
              </button>
              <div className="px-2 py-1 text-xs font-mono flex items-center text-slate-300">{Math.round(zoom * 100)}%</div>
              <button onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))} className="px-3 py-1 text-slate-400 hover:text-white" aria-label="Böyüt">
                +
              </button>
            </div>
            <button onClick={() => setExpanded(false)} className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors" aria-label="Kiçilt">
              <Minimize2 size={18} />
            </button>
          </div>
        </div>
        {content}
      </div>,
      document.body,
    );
  }

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden">
      <div className="p-3 border-b border-sky-900/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Cpu size={16} className="text-sky-400" />
          <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Məntiq (Ladder)</h3>
        </div>
        <button
          onClick={() => setExpanded(true)}
          className="p-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-colors"
          aria-label="Genişləndir"
        >
          <Maximize2 size={14} />
        </button>
      </div>
      {content}
    </div>
  );
}
