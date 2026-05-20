import { useState, useEffect } from 'react';
import { Activity, Radio, Clock, Cpu, Server, Wifi } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';

export function Header() {
  const [time, setTime] = useState(new Date());
  const [connected, setConnected] = useState(true);
  const isRunning = useStore(state => state.isRunning);
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-slate-900/50 backdrop-blur-xl border-b border-slate-700/50">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400">
          <Activity size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold font-manrope text-slate-100">S7-1200 Pro-İnteqrasiya Simulyatoru</h1>
          <p className="text-sm text-slate-400 font-inter">Su Anbarının Səviyyə Tənzimlənməsi və Uzaqdan Nəzarət Paneli</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Cpu size={16} className={isRunning ? "text-emerald-400" : "text-amber-400"} />
          <span className="text-sm font-medium text-slate-300">PLC: </span>
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-md",
            isRunning ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
          )}>
            {isRunning ? 'RUNNING' : 'STOPPED'}
          </span>
        </div>

        <div className="h-6 w-px bg-slate-700"></div>

        <div className="flex items-center gap-2">
          <Server size={16} className={connected ? "text-emerald-400" : "text-slate-500"} />
          <span className="text-sm font-medium text-slate-300">OPC UA: </span>
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-md",
            connected ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"
          )}>
            {connected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <div className="h-6 w-px bg-slate-700"></div>

        <div className="flex items-center gap-2">
          <Wifi size={16} className={connected ? "text-sky-400" : "text-slate-500"} />
          <span className="text-sm font-medium text-slate-300 font-mono">42 ms</span>
        </div>

        <div className="h-6 w-px bg-slate-700"></div>

        <div className="flex items-center gap-2 text-slate-300">
          <Clock size={16} />
          <span className="text-sm font-medium font-mono">
            {time.toLocaleTimeString('az-AZ', { hour12: false })}
          </span>
        </div>

        <button 
          onClick={() => setConnected(!connected)}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
            connected 
              ? "bg-slate-800 text-slate-300 hover:bg-slate-700" 
              : "bg-emerald-600 text-white hover:bg-emerald-500"
          )}
        >
          <Radio size={16} />
          {connected ? 'Ayrıl' : 'Qoşul'}
        </button>
      </div>
    </header>
  );
}
