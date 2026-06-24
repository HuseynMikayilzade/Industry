import { Terminal } from 'lucide-react';
import type { TaskSimState } from '../../store/createTaskStore';
import { useEffect, useState, useRef } from 'react';

interface TaskConsoleProps {
  useTaskStore: () => TaskSimState;
}

interface ConsoleMsg {
  id: number;
  time: string;
  msg: string;
  type: 'info' | 'warn' | 'error';
}

export function TaskConsole({ useTaskStore }: TaskConsoleProps) {
  const store = useTaskStore();
  const [messages, setMessages] = useState<ConsoleMsg[]>([]);
  const nextId = useRef(1);
  const prevState = useRef<Record<string, any>>({});

  useEffect(() => {
    // A simple edge detector to log events
    const currentTags = store.tags;
    const prev = prevState.current;
    
    const newMsgs: ConsoleMsg[] = [];
    
    // Check state changes (only Run state and obvious Alarms for generic console)
    if (store.isRunning && !prev.isRunning) {
      newMsgs.push({ id: nextId.current++, time: new Date().toLocaleTimeString('az-AZ'), msg: 'Sistem işə düşdü (RUN)', type: 'info' });
    } else if (!store.isRunning && prev.isRunning) {
      newMsgs.push({ id: nextId.current++, time: new Date().toLocaleTimeString('az-AZ'), msg: 'Sistem dayandı (STOP)', type: 'warn' });
    }

    // Check generic alarm tags
    ['ALARM', 'ALARM_HIGH', 'ALARM_LOW', 'FAULT', 'PUMP1_FAULT', 'PUMP2_FAULT', 'SENSOR_FAULT'].forEach(alarmTag => {
       if (currentTags[alarmTag] && !prev[alarmTag]) {
          newMsgs.push({ id: nextId.current++, time: new Date().toLocaleTimeString('az-AZ'), msg: `${alarmTag} aktivləşdi!`, type: 'error' });
       }
       if (!currentTags[alarmTag] && prev[alarmTag]) {
          newMsgs.push({ id: nextId.current++, time: new Date().toLocaleTimeString('az-AZ'), msg: `${alarmTag} aradan qaldırıldı.`, type: 'info' });
       }
    });

    if (newMsgs.length > 0) {
      setMessages(m => [...newMsgs, ...m].slice(0, 50));
    }

    prevState.current = { ...currentTags, isRunning: store.isRunning };
  }, [store.tags, store.isRunning]);

  return (
    <div className="glass-card rounded-2xl flex flex-col h-full border border-sky-900/30">
      <div className="p-3 border-b border-sky-900/50 flex items-center gap-2 shrink-0">
        <Terminal size={16} className="text-sky-400" />
        <h3 className="font-orbitron text-sm font-semibold text-sky-400 tracking-wider">Sistem Konsolu</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-3 custom-scrollbar flex flex-col gap-1.5 bg-[#04060b]/80">
        {messages.map(msg => (
          <div key={msg.id} className="flex gap-3 text-xs font-mono">
            <span className="text-slate-500 shrink-0">[{msg.time}]</span>
            <span className={
              msg.type === 'error' ? 'text-rose-400' :
              msg.type === 'warn' ? 'text-amber-400' : 'text-sky-300'
            }>
              {msg.msg}
            </span>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-slate-500 text-xs font-mono italic">Konsol təmizdir. Hadisələr gözlənilir...</div>
        )}
      </div>
    </div>
  );
}
