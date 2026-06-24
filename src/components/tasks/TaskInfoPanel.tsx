import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { TaskSimConfig } from '../../data/tasksData';

export function TaskInfoPanel({ config }: { config: TaskSimConfig }) {
  const [openSection, setOpenSection] = useState<number>(0);

  const sections = [
    { title: 'Verilən Şərt', content: <p className="text-sm text-slate-300 leading-relaxed">{config.condition}</p> },
    { title: 'Alqoritm', content: (
      <ul className="list-decimal pl-5 space-y-1 text-sm text-slate-300">
        {config.algorithm.map((step, i) => <li key={i}>{step}</li>)}
      </ul>
    )},
    { title: 'Elementlər', content: (
      <ul className="list-disc pl-5 space-y-1 text-sm text-slate-300">
        {config.elements.map((el, i) => <li key={i}>{el}</li>)}
      </ul>
    )},
    { title: 'PLC Məntiqi', content: <p className="text-sm text-emerald-400 font-mono leading-relaxed">{config.plcLogic}</p> }
  ];

  return (
    <div className="glass-card rounded-2xl flex flex-col border border-sky-900/30 overflow-hidden">
      <div className="p-3 bg-slate-900/80 border-b border-sky-900/50 flex items-center gap-2">
        <BookOpen size={16} className="text-sky-400" />
        <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Tapşırıq Məlumatı</h3>
      </div>
      <div className="flex flex-col">
        {sections.map((sec, i) => (
          <div key={i} className="border-b border-slate-800 last:border-0">
            <button 
              onClick={() => setOpenSection(openSection === i ? -1 : i)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/50 transition-colors text-left"
            >
              <span className="font-semibold text-sm text-slate-200">{sec.title}</span>
              {openSection === i ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
            </button>
            {openSection === i && (
              <div className="px-4 pb-4 animate-in fade-in slide-in-from-top-2">
                {sec.content}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
