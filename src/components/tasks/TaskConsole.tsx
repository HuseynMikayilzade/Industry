import { useEffect, useRef, useState } from 'react';
import { Terminal, Trash2 } from 'lucide-react';
import type { TagDef } from '../../data/tasksData';
import type { TaskStore } from '../../store/createTaskStore';

interface TaskConsoleProps {
  useTaskStore: TaskStore;
  tagsDef: TagDef[];
}

interface ConsoleMsg {
  id: number;
  time: string;
  msg: string;
  type: 'info' | 'warn' | 'error' | 'on' | 'off';
}

const MAX_MSGS = 100;
const isAlarmTag = (name: string) => name.includes('ALARM') || name.includes('FAULT');

export function TaskConsole({ useTaskStore, tagsDef }: TaskConsoleProps) {
  const [messages, setMessages] = useState<ConsoleMsg[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    // BOOL Q/M tags plus every alarm/fault tag are traced (hidden tags skipped).
    const watched = tagsDef.filter(
      (t) => !t.hidden && t.dataType === 'BOOL' && (t.type === 'Q' || t.type === 'M' || isAlarmTag(t.name)),
    );

    return useTaskStore.subscribe((state, prev) => {
      const time = new Date().toLocaleTimeString('az-AZ');
      const out: ConsoleMsg[] = [];
      const push = (msg: string, type: ConsoleMsg['type']) => out.push({ id: nextId.current++, time, msg, type });

      if (state.isRunning !== prev.isRunning) {
        push(state.isRunning ? 'Sistem işə düşdü (RUN)' : 'Sistem dayandı (STOP)', state.isRunning ? 'info' : 'warn');
      }

      if (state.tags !== prev.tags) {
        for (const t of watched) {
          const now = state.tags[t.name] === true;
          const was = prev.tags[t.name] === true;
          if (now === was) continue;
          if (isAlarmTag(t.name)) {
            push(now ? `${t.label} (${t.name}) aktivləşdi!` : `${t.label} (${t.name}) aradan qaldırıldı.`, now ? 'error' : 'info');
          } else {
            push(`${t.label} → ${now ? 'ON' : 'OFF'}`, now ? 'on' : 'off');
          }
        }
      }

      if (out.length > 0) setMessages((m) => [...out.reverse(), ...m].slice(0, MAX_MSGS));
    });
  }, [useTaskStore, tagsDef]);

  const color: Record<ConsoleMsg['type'], string> = {
    error: 'text-rose-400 font-bold',
    warn: 'text-amber-400',
    info: 'text-sky-300',
    on: 'text-emerald-400',
    off: 'text-slate-400',
  };

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30 overflow-hidden">
      <div className="p-3 border-b border-sky-900/50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-sky-400" />
          <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Sistem Konsolu</h3>
        </div>
        <button onClick={() => setMessages([])} className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors" title="Təmizlə" aria-label="Təmizlə">
          <Trash2 size={14} />
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-3 custom-scrollbar flex flex-col gap-1.5 bg-[#04060b]/80">
        {messages.map((m) => (
          <div key={m.id} className="flex gap-2 sm:gap-3 text-xs font-mono">
            <span className="text-slate-500 shrink-0">[{m.time}]</span>
            <span className={`${color[m.type]} break-words min-w-0`}>{m.msg}</span>
          </div>
        ))}
        {messages.length === 0 && <div className="text-slate-500 text-xs font-mono italic">Konsol təmizdir. Hadisələr gözlənilir...</div>}
      </div>
    </div>
  );
}
