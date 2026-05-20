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
    <header className="flex items-center justify-between px-6 py-4 glass-card border-b border-[rgba(0,255,255,0.2)]" style={{ borderRadius: 0 }}>
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl border border-[rgba(0,255,255,0.3)] bg-[rgba(0,255,255,0.08)] text-cyan-400 shadow-[0_0_12px_rgba(0,255,255,0.3)]">
          <Activity size={22} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-cyan-400 tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif', textShadow: '0 0 10px rgba(0,255,255,0.4)' }}>
            S7-1200 Pro-İnteqrasiya Simulyatoru
          </h1>
          <p className="text-xs text-slate-400 tracking-wide" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
            Su Anbarının Səviyyə Tənzimlənməsi və Uzaqdan Nəzarət Paneli
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <Cpu size={14} className={isRunning ? "text-emerald-400" : "text-amber-400"} style={{ filter: isRunning ? 'drop-shadow(0 0 4px rgba(16,185,129,0.7))' : 'drop-shadow(0 0 4px rgba(245,158,11,0.7))' }} />
          <span className="text-xs font-medium text-slate-400" style={{ fontFamily: 'Rajdhani, sans-serif' }}>PLC</span>
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded tracking-widest",
            isRunning
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              : "bg-amber-500/10 text-amber-400 border border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
          )} style={{ fontFamily: 'Rajdhani, sans-serif' }}>
            {isRunning ? 'RUNNING' : 'STOPPED'}
          </span>
        </div>

        <div className="h-5 w-px bg-[rgba(0,255,255,0.15)]"></div>

        <div className="flex items-center gap-2">
          <Server size={14} className={connected ? "text-emerald-400" : "text-slate-500"} style={{ filter: connected ? 'drop-shadow(0 0 4px rgba(16,185,129,0.7))' : 'none' }} />
          <span className="text-xs font-medium text-slate-400" style={{ fontFamily: 'Rajdhani, sans-serif' }}>OPC UA</span>
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded tracking-widest",
            connected
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              : "bg-slate-800 text-slate-500 border border-slate-700"
          )} style={{ fontFamily: 'Rajdhani, sans-serif' }}>
            {connected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <div className="h-5 w-px bg-[rgba(0,255,255,0.15)]"></div>

        <div className="flex items-center gap-2">
          <Wifi size={14} className={connected ? "text-cyan-400" : "text-slate-500"} style={{ filter: connected ? 'drop-shadow(0 0 4px rgba(0,255,255,0.6))' : 'none' }} />
          <span className="text-sm font-medium text-cyan-300/80" style={{ fontFamily: 'Share Tech Mono, monospace' }}>42 ms</span>
        </div>

        <div className="h-5 w-px bg-[rgba(0,255,255,0.15)]"></div>

        <div className="flex items-center gap-2 text-slate-300">
          <Clock size={14} className="text-cyan-400/60" />
          <span className="text-sm font-medium text-slate-300" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
            {time.toLocaleTimeString('az-AZ', { hour12: false })}
          </span>
        </div>

        <button
          onClick={() => setConnected(!connected)}
          className={cn(
            "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all duration-200",
            connected
              ? "bg-[rgba(0,255,255,0.08)] text-cyan-400 border border-[rgba(0,255,255,0.3)] hover:shadow-[0_0_12px_rgba(0,255,255,0.3)]"
              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.4)]"
          )}
          style={{ fontFamily: 'Rajdhani, sans-serif' }}
        >
          <Radio size={14} />
          {connected ? 'AYRILS' : 'QOŞUL'}
        </button>
      </div>
    </header>
  );
}
