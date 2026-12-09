import { useEffect, useRef, useState } from 'react';
import { Database, Trash2 } from 'lucide-react';
import type { TagDef } from '../../data/tasksData';
import type { TagValue, TaskStore } from '../../store/createTaskStore';

interface TaskHistorianProps {
  useTaskStore: TaskStore;
  /** Tags to archive (computed by the page; hidden tags excluded). */
  tagsToLog: TagDef[];
}

interface LogEntry {
  id: number;
  time: string;
  values: Record<string, TagValue | undefined>;
}

const PERIOD_MS = 1000;
const MAX_ROWS = 60;

export function TaskHistorian({ useTaskStore, tagsToLog }: TaskHistorianProps) {
  const isRunning = useTaskStore((s) => s.isRunning);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const nextId = useRef(1);

  // The interval depends only on RUN state; values are read fresh from the store.
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const { tags } = useTaskStore.getState();
      const values: LogEntry['values'] = {};
      for (const t of tagsToLog) values[t.name] = tags[t.name];
      const entry: LogEntry = { id: nextId.current++, time: new Date().toLocaleTimeString('az-AZ'), values };
      setLogs((prev) => [entry, ...prev].slice(0, MAX_ROWS));
    }, PERIOD_MS);
    return () => clearInterval(interval);
  }, [isRunning, useTaskStore, tagsToLog]);

  const format = (def: TagDef, val: TagValue | undefined) => {
    if (typeof val === 'boolean') {
      return <span className={val ? 'text-emerald-400' : 'text-slate-500'}>{val ? 'TRUE' : 'FALSE'}</span>;
    }
    if (typeof val === 'number') {
      return <span className="text-cyan-400">{def.dataType === 'INT' ? Math.round(val) : val.toFixed(1)}</span>;
    }
    return <span className="text-slate-600">—</span>;
  };

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden">
      <div className="p-3 border-b border-sky-900/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Database size={16} className="text-sky-400 shrink-0" />
          <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider truncate">Məlumat Arxivi</h3>
          <span className="text-[10px] font-mono text-slate-500 shrink-0">1 s</span>
        </div>
        <button onClick={() => setLogs([])} className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors" title="Təmizlə" aria-label="Təmizlə">
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-900/90 sticky top-0 backdrop-blur-md z-10 border-b border-slate-800">
            <tr>
              <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Vaxt</th>
              {tagsToLog.map((t) => (
                <th key={t.name} title={t.label} className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 text-xs font-mono">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-3 py-1.5 text-slate-500 whitespace-nowrap">{log.time}</td>
                {tagsToLog.map((t) => (
                  <td key={t.name} className="px-3 py-1.5 whitespace-nowrap">
                    {format(t, log.values[t.name])}
                  </td>
                ))}
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={tagsToLog.length + 1} className="px-3 py-8 text-center text-slate-500 text-xs">
                  {isRunning ? 'Məlumat yazılır…' : 'Sistem dayandırılıb və ya məlumat yoxdur'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
