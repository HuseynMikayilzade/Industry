import { Activity } from 'lucide-react';
import type { TagDef } from '../../data/tasksData';
import type { TaskStore } from '../../store/createTaskStore';

interface TaskTagMonitorProps {
  tagsDef: TagDef[];
  useTaskStore: TaskStore;
}

const TYPE_COLOR: Record<TagDef['type'], string> = {
  I: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Q: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  M: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export function TaskTagMonitor({ tagsDef, useTaskStore }: TaskTagMonitorProps) {
  const tags = useTaskStore((s) => s.tags);
  const visible = tagsDef.filter((t) => !t.hidden);

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden">
      <div className="p-3 border-b border-sky-900/50 flex items-center gap-2 shrink-0">
        <Activity size={16} className="text-sky-400" />
        <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Tag Monitor (Canlı)</h3>
      </div>

      <div className="@container p-3 overflow-y-auto custom-scrollbar flex-1 min-h-0">
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
          {visible.map((tag) => {
            const val = tags[tag.name];
            const isBool = typeof val === 'boolean';

            return (
              <div key={tag.name} className="flex items-center justify-between bg-slate-900/50 rounded-lg p-2 border border-slate-800 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${TYPE_COLOR[tag.type]}`}>{tag.type}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-mono text-slate-300 truncate" title={tag.name}>
                      {tag.name}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate" title={tag.label}>
                      {tag.label}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 ml-2">
                  {isBool ? (
                    <div
                      className={`px-2 py-1 rounded text-xs font-bold font-mono transition-all duration-200 ${
                        val
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}
                    >
                      {val ? 'TRUE' : 'FALSE'}
                    </div>
                  ) : (
                    <div className="px-2 py-1 rounded text-xs font-bold font-mono bg-cyan-900/30 text-cyan-400 border border-cyan-800/50">
                      {typeof val === 'number' ? (tag.dataType === 'INT' ? Math.round(val) : val.toFixed(1)) : '—'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
