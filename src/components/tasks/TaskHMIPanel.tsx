import type { KeyboardEvent } from 'react';
import { Monitor, Pause, Play, RotateCcw, Settings2, Hand, Zap, Timer, Hash, Layers } from 'lucide-react';
import type { HmiButtonDef, HmiDisplayDef, HmiSliderDef, StatusDef, TagDef } from '../../data/tasksData';
import type { TagValue, TaskStore } from '../../store/createTaskStore';
import { cn } from '../../lib/utils';

interface TaskHMIPanelProps {
  displays: HmiDisplayDef[];
  buttons: HmiButtonDef[];
  sliders: HmiSliderDef[];
  status: StatusDef;
  tagsDef: TagDef[];
  useTaskStore: TaskStore;
}

const asNum = (v: TagValue | undefined) => (typeof v === 'number' ? v : 0);

export function TaskHMIPanel({ displays, buttons, sliders, status, tagsDef, useTaskStore }: TaskHMIPanelProps) {
  const tags = useTaskStore((s) => s.tags);
  const timers = useTaskStore((s) => s.timers);
  const counters = useTaskStore((s) => s.counters);
  const isRunning = useTaskStore((s) => s.isRunning);
  const toggleSimulation = useTaskStore((s) => s.toggleSimulation);
  const resetSimulation = useTaskStore((s) => s.resetSimulation);
  const setTag = useTaskStore((s) => s.setTag);
  const toggleTag = useTaskStore((s) => s.toggleTag);
  const pulseTag = useTaskStore((s) => s.pulseTag);

  const isInt = (tag: string) => tagsDef.find((t) => t.name === tag)?.dataType === 'INT';
  const fmt = (tag: string, v: number) => (isInt(tag) ? Math.round(v).toString() : v.toFixed(1));

  const numericDisplays = displays.filter((d) => d.type === 'value' || d.type === 'bar');
  const indicators = displays.filter((d) => d.type === 'indicator');
  const hasStatus = status.timers.length > 0 || status.counters.length > 0 || !!status.phase;

  const phaseIdx = status.phase ? Math.round(asNum(tags[status.phase.tag])) : -1;

  const renderButton = (btn: HmiButtonDef) => {
    const base =
      'min-h-10 px-2 py-2 rounded-lg font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 text-center leading-tight transition-all active:scale-95 shadow-md border select-none';

    if (btn.type === 'start') {
      return (
        <button
          key={btn.label}
          onClick={toggleSimulation}
          className={cn(
            base,
            isRunning
              ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 hover:bg-amber-500/30'
              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]',
          )}
        >
          {isRunning ? <Pause size={14} className="fill-current shrink-0" /> : <Play size={14} className="fill-current shrink-0" />}
          {isRunning ? 'PAUZA' : btn.label}
        </button>
      );
    }

    if (btn.type === 'stop') {
      return (
        <button
          key={btn.label}
          onClick={resetSimulation}
          title="Dayandır və ilkin vəziyyətə qaytar"
          className={cn(base, 'bg-rose-500/20 text-rose-400 border-rose-500/50 hover:bg-rose-500/30 hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]')}
        >
          <RotateCcw size={14} className="shrink-0" />
          {btn.label}
        </button>
      );
    }

    const tag = btn.tag;
    const active = !!tag && tags[tag] === true;
    const activeCls = 'bg-sky-500/25 text-sky-300 border-sky-400/70 shadow-[0_0_14px_rgba(56,189,248,0.35)]';
    const idleCls = 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700';

    if (btn.type === 'toggle') {
      return (
        <button
          key={btn.label}
          onClick={() => tag && toggleTag(tag)}
          aria-pressed={active}
          className={cn(base, active ? 'bg-amber-500/20 text-amber-300 border-amber-400/70 shadow-[0_0_14px_rgba(245,158,11,0.35)]' : idleCls)}
        >
          <Settings2 size={14} className="shrink-0" />
          <span>{btn.label}</span>
          <span className={cn('ml-0.5 w-2 h-2 rounded-full shrink-0', active ? 'bg-amber-400 shadow-[0_0_6px_#f59e0b]' : 'bg-slate-600')} />
        </button>
      );
    }

    if (btn.type === 'pulse') {
      return (
        <button key={btn.label} onClick={() => tag && pulseTag(tag)} className={cn(base, active ? activeCls : idleCls)}>
          <Zap size={14} className="shrink-0" />
          {btn.label}
        </button>
      );
    }

    // momentary: true only while held
    const press = () => tag && setTag(tag, true);
    const release = () => {
      if (tag && useTaskStore.getState().tags[tag] === true) setTag(tag, false);
    };
    const onKey = (pressed: boolean) => (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (pressed) press();
        else release();
      }
    };
    return (
      <button
        key={btn.label}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={onKey(true)}
        onKeyUp={onKey(false)}
        onContextMenu={(e) => e.preventDefault()}
        aria-pressed={active}
        style={{ touchAction: 'none' }}
        className={cn(base, active ? activeCls : idleCls)}
      >
        <Hand size={14} className="shrink-0" />
        {btn.label}
      </button>
    );
  };

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden relative">
      {/* SIEMENS Branding Header */}
      <div className="h-8 shrink-0 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-sky-900/50 flex items-center justify-between px-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="text-[10px] font-bold text-teal-500 tracking-widest font-inter">SIEMENS</div>
          <div className="text-[10px] text-slate-400 font-mono tracking-wider truncate">SIMATIC HMI</div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={cn('flex items-center gap-1 text-[10px] font-bold font-mono', isRunning ? 'text-emerald-400' : 'text-amber-400')}>
            <span className={cn('w-1.5 h-1.5 rounded-full', isRunning ? 'bg-emerald-400 shadow-[0_0_6px_#10b981] animate-pulse' : 'bg-amber-400')} />
            {isRunning ? 'RUN' : 'STOP'}
          </span>
          <Monitor size={14} className="text-slate-500" />
        </div>
      </div>

      <div className="@container flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        <div className="p-2 grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2">
          {/* Process status screen */}
          <section className="bg-slate-950/60 rounded-lg border border-slate-800 p-2 flex flex-col gap-2 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">Proses Statusu</span>
              <span className="text-[9px] font-mono text-slate-500">TON · CTU</span>
            </div>

            {status.phase && (
              <div className="rounded-md bg-slate-900/80 border border-slate-800 p-2">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <Layers size={12} className="text-sky-400" /> Faza
                </div>
                <div className="text-sm font-bold text-cyan-300 mt-0.5">
                  {phaseIdx} · {status.phase.labels[phaseIdx] ?? '—'}
                </div>
                <div className="mt-1.5 flex gap-1">
                  {status.phase.labels.map((l, i) => (
                    <div key={l} title={l} className={cn('h-1.5 flex-1 rounded-full', i === phaseIdx ? 'bg-cyan-400 shadow-[0_0_6px_#22d3ee]' : i < phaseIdx ? 'bg-cyan-800' : 'bg-slate-700')} />
                  ))}
                </div>
              </div>
            )}

            {status.timers.map(({ name, label }) => {
              const t = timers[name];
              const frac = t && t.preset > 0 ? Math.min(1, t.elapsed / t.preset) : 0;
              const state = t?.done ? 'done' : t?.active ? 'active' : 'idle';
              return (
                <div
                  key={name}
                  className={cn(
                    'rounded-md border p-2 transition-colors',
                    state === 'done' ? 'border-emerald-500/50 bg-emerald-500/10' : state === 'active' ? 'border-cyan-500/50 bg-cyan-500/10' : 'border-slate-800 bg-slate-900/80',
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className={cn('flex items-center gap-1 font-bold tracking-wide min-w-0', state === 'idle' ? 'text-slate-400' : 'text-slate-200')}>
                      <Timer size={12} className={cn('shrink-0', state === 'done' ? 'text-emerald-400' : state === 'active' ? 'text-cyan-400' : 'text-slate-500')} />
                      <span className="truncate" title={label}>{label}</span>
                    </span>
                    <span className="font-mono text-slate-300 shrink-0">
                      {(t?.elapsed ?? 0).toFixed(1)}
                      {t ? ` / ${t.preset}s` : ' s'}
                      {state === 'done' && <span className="ml-1 text-emerald-400 font-bold">Q</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-[width] duration-100 ease-linear', state === 'done' ? 'bg-emerald-400' : 'bg-cyan-400')}
                      style={{ width: `${frac * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {status.counters.map(({ name, label }) => {
              const c = counters[name];
              const count = c?.count ?? 0;
              const preset = c?.preset ?? 0;
              return (
                <div key={name} className={cn('rounded-md border p-2', c?.done ? 'border-rose-500/50 bg-rose-500/10' : 'border-slate-800 bg-slate-900/80')}>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="flex items-center gap-1 font-bold tracking-wide text-slate-300 min-w-0">
                      <Hash size={12} className="text-amber-400 shrink-0" />
                      <span className="truncate" title={label}>{label}</span>
                    </span>
                    <span className={cn('font-mono text-base font-bold shrink-0', c?.done ? 'text-rose-400' : 'text-amber-300')}>
                      {count}
                      {preset > 0 && <span className="text-[10px] text-slate-500"> / {preset}</span>}
                    </span>
                  </div>
                  {preset > 0 && (
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full rounded-full bg-amber-400 transition-[width] duration-200" style={{ width: `${Math.min(1, count / preset) * 100}%` }} />
                    </div>
                  )}
                </div>
              );
            })}

            {!hasStatus && <div className="text-[11px] text-slate-500 italic py-2">Bu lab-da zamanlayıcı/sayıcı yoxdur — məntiq müqayisə və SR triggerlərlə qurulub.</div>}
          </section>

          {/* Numeric displays & sliders */}
          <section className="flex flex-col gap-2 min-w-0">
            {numericDisplays.map((display) => {
              const v = asNum(tags[display.tag]);
              const min = display.min ?? 0;
              const max = display.max ?? 100;
              return (
                <div key={display.tag} className="bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{display.label}</div>
                  {display.type === 'value' ? (
                    <div className="text-xl font-mono font-bold text-cyan-400 bg-slate-900/80 px-2 py-1 rounded border border-cyan-900/30 text-right shadow-inner">
                      {fmt(display.tag, v)} <span className="text-xs text-slate-500">{display.unit}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-end gap-2">
                        <span className="text-lg font-mono font-bold text-cyan-400">
                          {fmt(display.tag, v)} <span className="text-[10px] text-slate-500">{display.unit}</span>
                        </span>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {min} – {max} {display.unit}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-[width] duration-100 ease-linear"
                          style={{ width: `${Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {sliders.map((slider) => {
              const raw = tags[slider.tag];
              const v = typeof raw === 'number' ? raw : slider.min;
              return (
                <div key={slider.tag} className="bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{slider.label}</span>
                    <span className="text-xs font-mono text-cyan-400 whitespace-nowrap">
                      {slider.step >= 1 ? Math.round(v) : v.toFixed(1)} {slider.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={v}
                    onChange={(e) => setTag(slider.tag, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    aria-label={slider.label}
                  />
                </div>
              );
            })}

            {numericDisplays.length === 0 && sliders.length === 0 && (
              <div className="text-[11px] text-slate-500 italic p-2">Analoq göstərici yoxdur.</div>
            )}
          </section>

          {/* Indicators & buttons */}
          <section className="@md:col-span-2 @3xl:col-span-1 grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-1 gap-2 content-start min-w-0">
            <div className="bg-[rgba(4,6,11,0.6)] rounded-lg p-2 border border-slate-800 grid grid-cols-2 gap-x-3 gap-y-2 content-start">
              {indicators.map((display) => {
                const active = tags[display.tag] === true;
                const color = display.colorTrue || '#10b981';
                return (
                  <div key={display.tag} className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate" title={display.label}>
                      {display.label}
                    </span>
                    <div
                      className="w-3 h-3 rounded-full shrink-0 transition-all duration-200 shadow-inner"
                      style={{
                        backgroundColor: active ? color : display.colorFalse || '#334155',
                        boxShadow: active ? `0 0 10px ${color}` : 'none',
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 content-start">{buttons.map(renderButton)}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
