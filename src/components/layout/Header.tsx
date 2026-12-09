import { useState, useEffect } from 'react';
import { Activity, Radio, Clock, Cpu, Server, Wifi, ChevronDown, List, Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';
import { Link, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { tasksData } from '../../data/tasksData';

interface HeaderProps {
  /** PLC RUN/STOP shown in the header; defaults to the dashboard store (lab pages pass their own). */
  isRunning?: boolean;
}

export function Header({ isRunning: isRunningProp }: HeaderProps = {}) {
  const [time, setTime] = useState(new Date());
  const [connected, setConnected] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const storeRunning = useStore(state => state.isRunning);
  const isRunning = isRunningProp ?? storeRunning;
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-[72px] shrink-0 sticky top-0 z-50 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 bg-slate-900/80 backdrop-blur-xl border-b border-sky-900/50 shadow-md">
      {/* Left: Branding & Navigation */}
      <div className="flex items-center gap-2 sm:gap-6 min-w-0">
        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileNavOpen(true)}
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors shrink-0"
          aria-label="Menyu"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 text-sky-400 border border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.15)] shrink-0">
            <Activity size={20} className="sm:w-6 sm:h-6" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <h1 className="text-sm sm:text-xl font-bold font-manrope text-slate-100 tracking-wide leading-tight truncate">S7-1200 SIMULATOR</h1>
            <p className="hidden sm:block text-xs text-sky-400/80 font-inter font-medium uppercase tracking-widest truncate">Control Room Panel</p>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-800 hidden md:block"></div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4 relative shrink-0">
          <Link 
            to="/" 
            className={cn(
              "text-sm font-medium transition-colors px-3 py-2 rounded-lg whitespace-nowrap", 
              location.pathname === '/' ? "bg-sky-500/20 text-sky-400 border border-sky-500/30" : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
          >
            Ana Səhifə
          </Link>

          <div className="relative">
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              onBlur={() => setTimeout(() => setMenuOpen(false), 200)}
              className={cn(
                "text-sm font-medium transition-colors px-3 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap", 
                location.pathname !== '/' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <List size={16} />
              Praktiki Tapşırıqlar
              <ChevronDown size={14} className={cn("transition-transform", menuOpen ? "rotate-180" : "")} />
            </button>

            {menuOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-slate-900 border border-sky-900/50 rounded-xl shadow-xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2">
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                  {tasksData.map(task => (
                    <Link
                      key={task.id}
                      to={`/${task.slug}`}
                      className={cn(
                        "block px-4 py-3 text-sm transition-colors border-b border-slate-800/50 last:border-0",
                        location.pathname === `/${task.slug}` 
                          ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-l-emerald-500" 
                          : "text-slate-300 hover:bg-slate-800 hover:text-white border-l-2 border-l-transparent"
                      )}
                    >
                      <div className="font-semibold">{task.id}. {task.title}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Center: Status Flags */}
      <div className="hidden xl:flex items-center gap-8 bg-slate-950/50 px-6 py-2 rounded-lg border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">PLC State</span>
            <span className={cn(
              "text-sm font-bold font-mono tracking-wide",
              isRunning ? "text-emerald-400" : "text-amber-400"
            )}>
              {isRunning ? 'RUN' : 'STOP'}
            </span>
          </div>
          <Cpu size={24} className={isRunning ? "text-emerald-500 opacity-80" : "text-amber-500 opacity-80"} />
        </div>

        <div className="h-8 w-px bg-slate-800"></div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Gateway</span>
            <span className={cn(
              "text-sm font-bold font-mono tracking-wide",
              connected ? "text-emerald-400" : "text-slate-500"
            )}>
              {connected ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
          <Server size={24} className={connected ? "text-emerald-500 opacity-80" : "text-slate-600 opacity-80"} />
        </div>
      </div>

      {/* Right: Metrics & Toggles */}
      <div className="flex items-center gap-2 sm:gap-6 shrink-0">
        {/* Compact PLC state (mobile / tablet) */}
        <div
          className={cn(
            "xl:hidden flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] font-bold font-mono",
            isRunning ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "border-amber-500/40 bg-amber-500/10 text-amber-400"
          )}
          title="PLC State"
        >
          <span className={cn("w-1.5 h-1.5 rounded-full", isRunning ? "bg-emerald-400 animate-pulse" : "bg-amber-400")} />
          {isRunning ? 'RUN' : 'STOP'}
        </div>

        <div className="hidden 2xl:flex items-center gap-3 text-slate-300">
          <Wifi size={18} className={connected ? "text-sky-400" : "text-slate-600"} />
          <span className="text-sm font-medium font-mono text-sky-100">42 ms</span>
        </div>

        <div className="h-8 w-px bg-slate-800 hidden 2xl:block"></div>

        <div className="flex items-center gap-3 text-slate-300">
          <Clock size={18} className="text-slate-400 hidden sm:block" />
          <span className="text-sm sm:text-base font-bold font-mono text-slate-100">
            {time.toLocaleTimeString('az-AZ', { hour12: false })}
          </span>
        </div>

        <button 
          onClick={() => setConnected(!connected)}
          className={cn(
            "hidden sm:flex ml-2 items-center justify-center w-10 h-10 rounded-lg transition-all duration-300 shadow-lg border",
            connected 
              ? "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-white" 
              : "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/30 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          )}
          title={connected ? 'Disconnect' : 'Connect'}
        >
          <Radio size={18} />
        </button>
      </div>

      {/* Mobile Navigation Drawer (portaled to body to escape header's backdrop-filter containing block) */}
      {mobileNavOpen && createPortal(
        <div className="md:hidden fixed inset-0 z-[200]" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute top-0 left-0 h-full w-[min(20rem,85vw)] bg-slate-900 border-r border-sky-900/50 shadow-2xl flex flex-col animate-in slide-in-from-left">
            <div className="h-[72px] shrink-0 flex items-center justify-between px-4 border-b border-sky-900/50">
              <div className="flex items-center gap-2">
                <List size={18} className="text-emerald-400" />
                <span className="font-orbitron text-sm font-semibold text-emerald-400 tracking-wider">Naviqasiya</span>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                aria-label="Bağla"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
              <Link
                to="/"
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  "block px-4 py-3 text-sm font-medium transition-colors border-b border-slate-800/50",
                  location.pathname === '/'
                    ? "bg-sky-500/10 text-sky-400 border-l-2 border-l-sky-500"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white border-l-2 border-l-transparent"
                )}
              >
                Ana Səhifə
              </Link>

              <div className="px-4 pt-3 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Praktiki Tapşırıqlar</div>
              {tasksData.map(task => (
                <Link
                  key={task.id}
                  to={`/${task.slug}`}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    "block px-4 py-3 text-sm transition-colors border-b border-slate-800/50 last:border-0",
                    location.pathname === `/${task.slug}`
                      ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-l-emerald-500"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white border-l-2 border-l-transparent"
                  )}
                >
                  <div className="font-semibold">{task.id}. {task.title}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
