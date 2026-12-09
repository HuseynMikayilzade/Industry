import { useState } from 'react';
import { createPortal } from 'react-dom';
import { GitMerge, Maximize2, X, ZoomIn, ZoomOut, RefreshCw, Activity } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useStore, LIMITS } from '../../store/useStore';
import { cn } from '../../lib/utils';

type CoilColor = 'emerald' | 'amber' | 'red' | 'sky';

interface ContactDef {
  label: string;
  /** NO passes power when state is true, NC when false; TON passes when its timer output is true. */
  kind: 'NO' | 'NC' | 'TON';
  state: boolean;
}

interface RungDef {
  comment: string;
  contacts: ContactDef[];
  coil: { label: string; state: boolean; color: CoilColor };
}

const COIL_ON: Record<CoilColor, { border: string; text: string }> = {
  emerald: { border: 'border-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]', text: 'text-emerald-400' },
  amber: { border: 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]', text: 'text-amber-400' },
  red: { border: 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]', text: 'text-red-400' },
  sky: { border: 'border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]', text: 'text-sky-400' },
};

const mono = { fontFamily: 'Share Tech Mono, monospace' } as const;

const wireClass = (powered: boolean) =>
  powered ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]' : 'bg-slate-600/40';

const passes = (c: ContactDef) => (c.kind === 'NC' ? !c.state : c.state);

function Wire({ powered, grow }: { powered: boolean; grow?: boolean }) {
  return <div className={cn('h-1 transition-colors duration-300', grow ? 'flex-1 min-w-4' : 'w-5 shrink-0', wireClass(powered))} />;
}

function Contact({ def, powerIn }: { def: ContactDef; powerIn: boolean }) {
  const closed = passes(def);
  const out = powerIn && closed;
  return (
    <div className="flex flex-col items-center shrink-0">
      <span className={cn('text-[11px] mb-1 font-bold whitespace-nowrap transition-colors duration-300', closed ? 'text-emerald-400' : 'text-slate-500')} style={mono}>
        {def.kind === 'TON' ? def.label : `${def.label} (${def.kind})`}
      </span>
      {def.kind === 'TON' ? (
        <div className="flex items-center h-9">
          <div className={cn('w-2 h-1', wireClass(powerIn))} />
          <div className={cn('px-1.5 h-8 rounded border-2 flex items-center text-[10px] font-bold transition-all duration-300', out ? 'border-emerald-400 text-emerald-400' : 'border-slate-600/60 text-slate-500')} style={mono}>
            TON
          </div>
          <div className={cn('w-2 h-1', wireClass(out))} />
        </div>
      ) : (
        <div className="flex items-center h-9">
          <div className={cn('w-2 h-1', wireClass(powerIn))} />
          <div className={cn('w-1 h-8 transition-all duration-300', wireClass(powerIn))} />
          <div className="w-4 relative h-8">
            {def.kind === 'NC' && (
              <div className={cn('absolute left-1/2 top-0 h-8 w-0.5 -translate-x-1/2 rotate-45 transition-colors duration-300', closed ? 'bg-emerald-400' : 'bg-red-500/70')} />
            )}
          </div>
          <div className={cn('w-1 h-8 transition-all duration-300', wireClass(out))} />
          <div className={cn('w-2 h-1', wireClass(out))} />
        </div>
      )}
    </div>
  );
}

function Rung({ index, rung }: { index: number; rung: RungDef }) {
  // Power flow through the series contacts.
  const powerAfter = rung.contacts.reduce<boolean[]>((acc, c) => {
    const prev = acc.length ? acc[acc.length - 1] : true;
    return [...acc, prev && passes(c)];
  }, []);
  const coilOn = rung.coil.state;
  const coilStyle = COIL_ON[rung.coil.color];
  return (
    <div>
      <div className="text-[10px] text-slate-500 mb-1 pl-1 whitespace-nowrap" style={mono}>
        <span className="text-slate-400">{index.toString().padStart(3, '0')}</span> · {rung.comment}
      </div>
      <div className="flex items-center">
        <Wire powered />
        {rung.contacts.map((c, i) => (
          <div key={c.label} className="contents">
            <Contact def={c} powerIn={i === 0 ? true : powerAfter[i - 1]} />
            {i < rung.contacts.length - 1 && <Wire powered={powerAfter[i]} />}
          </div>
        ))}
        <Wire powered={powerAfter[powerAfter.length - 1]} grow />
        <div className="flex flex-col items-center shrink-0">
          <span className={cn('text-[11px] mb-1 font-bold whitespace-nowrap transition-colors duration-300', coilOn ? coilStyle.text : 'text-slate-500')} style={mono}>
            ( ) {rung.coil.label}
          </span>
          <div className="flex items-center h-9">
            <div className={cn('w-3 h-8 rounded-l-full border-l-4 border-y-4 border-r-0 transition-all duration-300', coilOn ? coilStyle.border : 'border-slate-600/40')} />
            <div className="w-3" />
            <div className={cn('w-3 h-8 rounded-r-full border-r-4 border-y-4 border-l-0 transition-all duration-300', coilOn ? coilStyle.border : 'border-slate-600/40')} />
          </div>
        </div>
        <Wire powered={coilOn} />
      </div>
    </div>
  );
}

export function LadderEditor() {
  const { tags, mode, sensorDevTime, valveDevTime } = useStore(useShallow(s => ({
    tags: s.tags, mode: s.mode, sensorDevTime: s.sensorDevTime, valveDevTime: s.valveDevTime,
  })));
  const [isExpanded, setIsExpanded] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const rungs: RungDef[] = [
    {
      comment: `HH interlock: LEVEL >= ${LIMITS.HH} → nasos bloklanır`,
      contacts: [{ label: 'HIGH_LIMIT', kind: 'NC', state: tags.HIGH_LIMIT }],
      coil: { label: 'PUMP_ENABLE', state: tags.PUMP_ENABLE, color: 'emerald' },
    },
    {
      comment: 'Yüksək səviyyə xəbərdarlığı',
      contacts: [{ label: `LEVEL >= ${LIMITS.H}`, kind: 'NO', state: tags.ALARM_HIGH }],
      coil: { label: 'ALARM_HIGH', state: tags.ALARM_HIGH, color: 'amber' },
    },
    {
      comment: 'Aşağı səviyyə xəbərdarlığı',
      contacts: [{ label: `LEVEL <= ${LIMITS.L}`, kind: 'NO', state: tags.ALARM_LOW }],
      coil: { label: 'ALARM_LOW', state: tags.ALARM_LOW, color: 'amber' },
    },
    {
      comment: `LL quru işləmə qoruması: LEVEL <= ${LIMITS.LL} → çıxış bağlanır`,
      contacts: [{ label: 'LOW_LIMIT', kind: 'NC', state: tags.LOW_LIMIT }],
      coil: { label: 'OUTLET_EN', state: !tags.LOW_LIMIT, color: 'emerald' },
    },
    {
      comment: 'Sensor diaqnostikası: ölçü ilə model 3 s ərzində > 5% fərqli',
      contacts: [
        { label: '|PV-MODEL| > 5', kind: 'NO', state: sensorDevTime > 0 },
        { label: 'T#3s', kind: 'TON', state: tags.SENSOR_FAULT },
      ],
      coil: { label: 'SENSOR_FAULT', state: tags.SENSOR_FAULT, color: 'red' },
    },
    {
      comment: 'Klapan diaqnostikası: əmr ilə mövqe 2 s ərzində > 10% fərqli',
      contacts: [
        { label: '|CMD-POS| > 10', kind: 'NO', state: valveDevTime > 0 },
        { label: 'T#2s', kind: 'TON', state: tags.VALVE_FAULT },
      ],
      coil: { label: 'VALVE_FAULT', state: tags.VALVE_FAULT, color: 'red' },
    },
    {
      comment: 'AVTO rejimdə PID girişi idarə edir (sensor xətasında söndürülür)',
      contacts: [
        { label: 'MAN_RUN', kind: 'NC', state: tags.MAN_RUN },
        { label: 'SENSOR_FAULT', kind: 'NC', state: tags.SENSOR_FAULT },
        { label: 'PUMP_ENABLE', kind: 'NO', state: tags.PUMP_ENABLE },
      ],
      coil: { label: 'PID_AUTO', state: mode === 'AUTO' && !tags.SENSOR_FAULT && tags.PUMP_ENABLE, color: 'sky' },
    },
  ];
  const activeCount = rungs.filter(r => r.coil.state).length;

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoomLevel(1);

  const renderLadderLogic = (scale: number, isExpandedView: boolean) => (
    <div
      className={cn(
        "min-w-[440px] flex flex-col gap-5 sm:gap-6 relative border-l-4 border-r-4 border-cyan-500/30 px-2 sm:px-3 py-3",
        isExpandedView && "min-h-[400px]"
      )}
      style={{ zoom: scale }}
    >
      {rungs.map((rung, i) => <Rung key={rung.coil.label} index={i + 1} rung={rung} />)}
    </div>
  );

  const expandedModal = isExpanded ? createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-4 md:p-8 bg-slate-950/90 sm:bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) setIsExpanded(false); }}
    >
      <div className="relative w-full h-full sm:max-w-[95vw] md:max-w-[90vw] xl:max-w-[1600px] sm:max-h-[95vh] md:max-h-[90vh] bg-slate-900/95 sm:border-2 border-cyan-500/50 sm:rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden">
        
        {/* Modal Header - Responsive */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border-b border-cyan-500/30 bg-slate-800/50 shrink-0 gap-3 sm:gap-0">
          {/* Title Row */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-cyan-500/20 rounded-lg shrink-0">
                <Activity size={18} className="text-cyan-400 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-lg md:text-xl font-bold font-manrope text-slate-100 leading-tight">Ladder Logic Monitor</h2>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  ONLINE
                </div>
              </div>
            </div>
            {/* Close button - visible on mobile in title row */}
            <button 
              onClick={() => setIsExpanded(false)}
              className="sm:hidden p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 transition-colors active:scale-95"
            >
              <X size={20} />
            </button>
          </div>
          
          {/* Controls Row */}
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
            {/* Zoom Controls */}
            <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-950/50 rounded-xl p-1 border border-slate-700">
              <button onClick={handleZoomOut} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Zoom Out">
                <ZoomOut size={20} className="sm:w-[18px] sm:h-[18px]" />
              </button>
              <span className="text-xs font-mono text-slate-400 w-12 text-center tabular-nums">{Math.round(zoomLevel * 100)}%</span>
              <button onClick={handleZoomIn} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Zoom In">
                <ZoomIn size={20} className="sm:w-[18px] sm:h-[18px]" />
              </button>
              <div className="w-px h-6 bg-slate-700 mx-0.5" />
              <button onClick={handleResetZoom} className="p-2.5 sm:p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-sky-400 active:scale-90 transition-all" title="Reset Zoom">
                <RefreshCw size={18} className="sm:w-4 sm:h-4" />
              </button>
            </div>
            
            {/* Close button - desktop only */}
            <button 
              onClick={() => setIsExpanded(false)}
              className="hidden sm:flex p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg border border-red-500/20 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Modal Content / Workspace */}
        <div className="flex-1 overflow-auto bg-slate-950/50 p-4 sm:p-6 md:p-8 overscroll-contain touch-pan-x touch-pan-y">
          <div className="inline-block min-w-full">
            {renderLadderLogic(zoomLevel, true)}
          </div>
        </div>
        
        {/* Modal Footer - Responsive */}
        <div className="border-t border-cyan-500/30 bg-slate-800/80 px-3 py-2 sm:px-4 flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs text-slate-400 font-mono shrink-0">
          <div className="flex gap-3 sm:gap-4">
            <span>Rungs: {rungs.length}</span>
            <span>Active: {activeCount}</span>
          </div>
          <div>Cycle: 12ms</div>
        </div>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <>
      <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-700/50 p-4 sm:p-5 shadow-lg flex-1 flex flex-col min-h-0 relative group">
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <GitMerge size={18} className="text-sky-400" />
          <h2 className="text-base font-semibold font-manrope text-slate-100">Ladder Məntiqi</h2>
          <span className="ml-auto text-xs text-slate-400 font-mono hidden sm:block">IEC 61131-3</span>
          
          <button 
            onClick={() => setIsExpanded(true)}
            className="ml-2 sm:ml-4 p-1.5 rounded-lg bg-slate-800/50 hover:bg-sky-500/20 text-slate-400 hover:text-sky-400 transition-colors"
            title="Expand Ladder Monitor"
          >
            <Maximize2 size={16} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
          {renderLadderLogic(0.85, false)}
        </div>
      </div>

      {/* PORTAL EXPANDED MODAL */}
      {expandedModal}
    </>
  );
}
