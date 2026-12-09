import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileNav } from './components/layout/MobileNav';
import { PIDCard } from './components/control/PIDCard';
import { ProcessCard } from './components/control/ProcessCard';
import { AnalyticsCard } from './components/control/AnalyticsCard';
import { HistorianCard } from './components/control/HistorianCard';
import { EventConsole } from './components/control/EventConsole';
import { DigitalTwin } from './components/twin/DigitalTwin';
import { WinCCPanel } from './components/twin/WinCCPanel';
import { TrendCharts } from './components/twin/TrendCharts';
import { ProcessDiagnostics } from './components/twin/ProcessDiagnostics';
import { LadderEditor } from './components/plc/LadderEditor';
import { TagMonitor } from './components/plc/TagMonitor';
import { AlarmPanel } from './components/layout/AlarmPanel';
import { useStore, ALARM_DEFS } from './store/useStore';
import { useAlarmLogger } from './hooks/useAlarmLogger';
import { db } from './lib/db';
import { cn } from './lib/utils';
import { AlertTriangle } from 'lucide-react';
import { TaskSimulatorPage } from './components/tasks/TaskSimulatorPage';

function Dashboard() {
  const stepSimulation = useStore(s => s.stepSimulation);
  const isRunning = useStore(s => s.isRunning);
  // Most severe active alarm (ALARM_DEFS is ordered by severity) + count of the rest.
  const topAlarm = useStore(s => ALARM_DEFS.find(d => s.tags[d.tag]));
  const alarmCount = useStore(s => ALARM_DEFS.filter(d => s.tags[d.tag]).length);
  const [activeTab, setActiveTab] = useState('overview');

  // Writes alarm/fault rising edges to the Dexie alarm log (independent of visible panels).
  useAlarmLogger();

  // Main simulation loop (Runs 10 times per second)
  useEffect(() => {
    const DT = 0.1; // 100ms
    const interval = setInterval(() => {
      stepSimulation(DT);
    }, 100);
    return () => clearInterval(interval);
  }, [stepSimulation]);

  // Historian data logger (Runs every 2 seconds when running)
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const state = useStore.getState();
      db.historian.add({
        timestamp: Date.now(),
        level: state.level,
        setpoint: state.setpoint,
        pumpPWM: state.pumpPWM,
        drainRate: state.drainRate,
        qIn: state.qIn,
        qOut: state.qOut,
      }).catch(err => console.error("Historian error:", err));
    }, 2000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const isCritical = topAlarm?.severity === 'critical';

  return (
    <div className="h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#0b1120] relative pb-[70px] xl:pb-0">
      {/* Subtle background grid */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <Header />

      {/* Sticky Mobile Alarm Banner */}
      {topAlarm && (
        <div
          role="alert"
          className={cn(
            "xl:hidden z-40 border-y backdrop-blur-md px-3 py-2 flex items-center justify-center gap-2 shrink-0 shadow-lg",
            isCritical
              ? "bg-red-500/20 border-red-500/50 shadow-red-500/10 animate-pulse"
              : "bg-amber-500/15 border-amber-500/50 shadow-amber-500/10"
          )}
        >
          <AlertTriangle size={18} className={cn("shrink-0", isCritical ? "text-red-500" : "text-amber-400")} />
          <span className={cn("font-bold text-xs sm:text-sm uppercase tracking-wider font-mono truncate", isCritical ? "text-red-400" : "text-amber-300")}>
            {topAlarm.short}
          </span>
          {alarmCount > 1 && (
            <span className="shrink-0 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900/60 text-slate-300">+{alarmCount - 1}</span>
          )}
        </div>
      )}

      {/* Main Dashboard Area */}
      <main className="flex-1 min-h-0 w-full max-w-[1920px] mx-auto p-2 sm:p-4 z-10 grid grid-cols-1 xl:grid-cols-[320px_1fr_340px] gap-4 overflow-y-auto xl:overflow-hidden">
        
        {/* Left Column - Control Station */}
        <div className={cn(
          "flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0",
          !['control', 'system'].includes(activeTab) && "max-xl:hidden"
        )}>
          <div className={cn("shrink-0", activeTab !== 'control' && "max-xl:hidden")}><PIDCard /></div>
          <div className={cn("shrink-0", activeTab !== 'control' && "max-xl:hidden")}><ProcessCard /></div>
          <div className={cn("shrink-0", activeTab !== 'control' && "max-xl:hidden")}><AnalyticsCard /></div>
          <div className={cn("shrink-0", activeTab !== 'system' && "max-xl:hidden")}><HistorianCard /></div>
          <div className={cn("shrink-0", activeTab !== 'system' && "max-xl:hidden")}><EventConsole /></div>
        </div>

        {/* Center Column - Digital Twin & HMI */}
        <div className={cn(
          "flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0",
          activeTab !== 'overview' && "max-xl:hidden"
        )}>
          <div className="xl:flex-[0_0_50%] min-h-[300px] shrink-0">
            <DigitalTwin />
          </div>
          <div className="xl:flex-[0_0_25%] min-h-[240px] shrink-0">
            <WinCCPanel />
          </div>
          <div className="shrink-0">
            <ProcessDiagnostics />
          </div>
          <div className="xl:flex-[1_1_25%] min-h-[300px] shrink-0">
            <TrendCharts />
          </div>
        </div>

        {/* Right Column - PLC & Logic */}
        <div className={cn(
          "flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0 relative",
          !['logic', 'system'].includes(activeTab) && "max-xl:hidden"
        )}>
          <div className={cn("shrink-0", activeTab !== 'logic' && "max-xl:hidden")}><TagMonitor /></div>
          <div className={cn("xl:flex-1 min-h-[300px] shrink-0 flex flex-col", activeTab !== 'logic' && "max-xl:hidden")}>
            <LadderEditor />
          </div>
          <div className={cn("shrink-0", activeTab !== 'system' && "max-xl:hidden")}>
            <AlarmPanel />
          </div>
        </div>

      </main>

      {/* Desktop Footer */}
      <div className="hidden xl:block">
        <Footer />
      </div>

      {/* Mobile Navigation */}
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/:slug" element={<TaskSimulatorPage />} />
    </Routes>
  );
}

export default App;
