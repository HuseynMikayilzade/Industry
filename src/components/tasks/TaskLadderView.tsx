import { useState } from 'react';
import { Maximize2, Minimize2, Cpu } from 'lucide-react';
import type { RungDef } from '../../data/tasksData';
import type { TaskSimState } from '../../store/createTaskStore';
import { createPortal } from 'react-dom';

interface TaskLadderViewProps {
  rungsDef: RungDef[];
  useTaskStore: () => TaskSimState;
}

export function TaskLadderView({ rungsDef, useTaskStore }: TaskLadderViewProps) {
  const store = useTaskStore();
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);

  const getTagValue = (tagName: string) => store.tags[tagName] === true;

  const renderRung = (rung: RungDef) => {
    // Basic logic evaluation for line power
    let isPowered = true;
    for (const contact of rung.contacts) {
      const val = getTagValue(contact.tag);
      if (contact.type === 'NO' && !val) isPowered = false;
      if (contact.type === 'NC' && val) isPowered = false;
    }

    return (
      <div key={rung.id} className="mb-6 relative">
        <div className="text-[10px] text-slate-500 font-mono mb-1">{rung.label}</div>
        <div className="flex items-center h-12 relative">
          {/* Left Power Rail */}
          <div className="w-1 h-14 bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.5)] absolute left-0 -top-1" />
          
          <div className="flex-1 flex items-center pl-4 pr-12 relative overflow-x-auto custom-scrollbar">
            {/* Input wire to first contact */}
            <div className={`h-0.5 w-6 shrink-0 transition-colors duration-300 ${isPowered || rung.contacts.length === 0 ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700'}`} />
            
            {rung.contacts.map((contact, i) => {

              // Simplified: assume power propagates if this and all previous are active
              let powerToHere = true;
              for (let j = 0; j <= i; j++) {
                 const cVal = getTagValue(rung.contacts[j].tag);
                 if (rung.contacts[j].type === 'NO' && !cVal) powerToHere = false;
                 if (rung.contacts[j].type === 'NC' && cVal) powerToHere = false;
              }

              return (
                <div key={i} className="flex items-center shrink-0">
                  <div className="flex flex-col items-center mx-1 relative">
                    <span className={`absolute -top-5 text-[9px] font-mono whitespace-nowrap ${powerToHere ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {contact.tag}
                    </span>
                    
                    <div className="flex items-center gap-1">
                      <div className={`w-1 h-6 transition-colors duration-300 ${powerToHere ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-600'}`} />
                      {contact.type === 'NC' && (
                        <div className="w-0.5 h-7 bg-slate-400 transform rotate-45 absolute left-1/2 -translate-x-1/2" />
                      )}
                      <div className={`w-1 h-6 transition-colors duration-300 ${powerToHere ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-600'}`} />
                    </div>
                  </div>
                  {/* Wire to next */}
                  <div className={`h-0.5 w-8 shrink-0 transition-colors duration-300 ${powerToHere ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700'}`} />
                </div>
              );
            })}

            {/* Wire to coil */}
            <div className={`h-0.5 flex-1 min-w-[20px] transition-colors duration-300 ${isPowered ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700'}`} />
            
            {/* Coil */}
            <div className="flex flex-col items-center mx-2 shrink-0 relative">
              <span className={`absolute -top-5 text-[9px] font-mono whitespace-nowrap ${isPowered ? 'text-emerald-400' : 'text-slate-500'}`}>
                {rung.coil.tag}
              </span>
              <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                <span className={`transition-colors duration-300 ${isPowered ? 'text-emerald-500 drop-shadow-[0_0_5px_#10b981]' : 'text-slate-600'}`}>(</span>
                <span className={`font-mono transition-colors duration-300 ${isPowered ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {rung.coil.type === 'SET' ? 'S' : rung.coil.type === 'RESET' ? 'R' : ' '}
                </span>
                <span className={`transition-colors duration-300 ${isPowered ? 'text-emerald-500 drop-shadow-[0_0_5px_#10b981]' : 'text-slate-600'}`}>)</span>
              </div>
            </div>

            {/* Wire to right rail */}
            <div className={`h-0.5 w-6 shrink-0 transition-colors duration-300 ${isPowered ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700'}`} />
          </div>

          {/* Right Power Rail */}
          <div className="w-1 h-14 bg-slate-700 absolute right-0 -top-1" />
        </div>
      </div>
    );
  };

  const content = (
    <div className="p-4 overflow-y-auto custom-scrollbar flex-1 relative bg-slate-900/50">
      <div 
        className="transform origin-top-left transition-transform duration-200"
        style={{ transform: `scale(${zoom})` }}
      >
        {rungsDef.map(renderRung)}
      </div>
    </div>
  );

  if (expanded) {
    return createPortal(
      <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col">
        <div className="h-14 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900">
          <div className="flex items-center gap-3">
            <Cpu className="text-sky-400" />
            <h2 className="text-lg font-orbitron text-sky-400 tracking-wider">Ladder Logic Editor (Expanded)</h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex bg-slate-800 rounded-lg p-1">
                <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))} className="px-3 py-1 text-slate-400 hover:text-white">-</button>
                <div className="px-3 py-1 text-xs font-mono flex items-center text-slate-300">{Math.round(zoom * 100)}%</div>
                <button onClick={() => setZoom(z => Math.min(2.5, z + 0.25))} className="px-3 py-1 text-slate-400 hover:text-white">+</button>
             </div>
             <button onClick={() => setExpanded(false)} className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">
               <Minimize2 size={18} />
             </button>
          </div>
        </div>
        {content}
      </div>,
      document.body
    );
  }

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30">
      <div className="p-3 border-b border-sky-900/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Cpu size={16} className="text-sky-400" />
          <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Məntiq (Ladder)</h3>
        </div>
        <button 
          onClick={() => setExpanded(true)}
          className="p-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-colors"
        >
          <Maximize2 size={14} />
        </button>
      </div>
      {content}
    </div>
  );
}
