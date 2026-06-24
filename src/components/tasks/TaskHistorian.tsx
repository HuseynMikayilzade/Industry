import { useState, useEffect } from 'react';
import { Database, Trash2 } from 'lucide-react';
import type { TaskSimState } from '../../store/createTaskStore';

interface TaskHistorianProps {
  useTaskStore: () => TaskSimState;
  tagsToLog: string[];
}

interface LogEntry {
  time: string;
  [key: string]: any;
}

export function TaskHistorian({ useTaskStore, tagsToLog }: TaskHistorianProps) {
  const store = useTaskStore();
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    if (!store.isRunning) return;
    
    const interval = setInterval(() => {
       const entry: LogEntry = { time: new Date().toLocaleTimeString('az-AZ') };
       tagsToLog.forEach(tag => {
          entry[tag] = store.tags[tag];
       });
       setLogs(prev => [entry, ...prev].slice(0, 50)); // Keep last 50
    }, 2000); // Log every 2 seconds

    return () => clearInterval(interval);
  }, [store.isRunning, tagsToLog, store.tags]);

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30">
      <div className="p-3 border-b border-sky-900/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Database size={16} className="text-sky-400" />
          <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Məlumat Arxivi</h3>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setLogs([])} className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors" title="Təmizlə">
             <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar p-0">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-900/80 sticky top-0 backdrop-blur-md z-10 border-b border-slate-800">
            <tr>
              <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vaxt</th>
              {tagsToLog.map(tag => (
                <th key={tag} className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{tag}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 text-xs font-mono">
            {logs.map((log, i) => (
              <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-3 py-2 text-slate-500">{log.time}</td>
                {tagsToLog.map(tag => {
                   const val = log[tag];
                   const isBool = typeof val === 'boolean';
                   return (
                     <td key={tag} className="px-3 py-2">
                        {isBool ? (
                           <span className={val ? 'text-emerald-400' : 'text-slate-500'}>{val ? 'TRUE' : 'FALSE'}</span>
                        ) : (
                           <span className="text-cyan-400">{typeof val === 'number' ? val.toFixed(1) : val}</span>
                        )}
                     </td>
                   );
                })}
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={tagsToLog.length + 1} className="px-3 py-8 text-center text-slate-500 text-xs">
                  Sistem dayandırılıb və ya məlumat yoxdur
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
