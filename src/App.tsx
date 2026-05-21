import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { PIDCard } from './components/control/PIDCard';
import { ProcessCard } from './components/control/ProcessCard';
import { AnalyticsCard } from './components/control/AnalyticsCard';
import { HistorianCard } from './components/control/HistorianCard';
import { EventConsole } from './components/control/EventConsole';
import { DigitalTwin } from './components/twin/DigitalTwin';
import { WinCCPanel } from './components/twin/WinCCPanel';
import { TrendCharts } from './components/twin/TrendCharts';
import { LadderEditor } from './components/plc/LadderEditor';
import { TagMonitor } from './components/plc/TagMonitor';
import { AlarmPanel } from './components/layout/AlarmPanel';
import { useStore } from './store/useStore';
import { db } from './lib/db';

function App() {
  const { stepSimulation, isRunning } = useStore();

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
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        const state = useStore.getState();
        db.historian.add({
          timestamp: Date.now(),
          level: state.level,
          setpoint: state.setpoint,
          pumpPWM: state.pumpPWM,
          drainRate: state.drainRate
        }).catch(err => console.error("Historian error:", err));
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0b1120]">
      {/* Subtle background grid */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <Header />

      {/* Main Dashboard Area */}
      <main className="flex-1 min-h-0 w-full max-w-[1920px] mx-auto p-4 z-10 grid grid-cols-1 xl:grid-cols-[320px_1fr_340px] gap-4">
        
        {/* Left Column - Control Station */}
        <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar min-h-0">
          <div className="shrink-0"><PIDCard /></div>
          <div className="shrink-0"><ProcessCard /></div>
          <div className="shrink-0"><AnalyticsCard /></div>
          <div className="shrink-0"><HistorianCard /></div>
          <div className="shrink-0"><EventConsole /></div>
        </div>

        {/* Center Column - Digital Twin & HMI */}
        <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar min-h-0">
          <div className="flex-[0_0_50%] min-h-[300px] shrink-0">
            <DigitalTwin />
          </div>
          <div className="flex-[0_0_25%] min-h-[240px] shrink-0">
            <WinCCPanel />
          </div>
          <div className="flex-[1_1_25%] min-h-[200px] shrink-0">
            <TrendCharts />
          </div>
        </div>

        {/* Right Column - PLC & Logic */}
        <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar min-h-0 relative">
          <div className="shrink-0"><TagMonitor /></div>
          <div className="flex-1 min-h-[300px] shrink-0 flex flex-col">
            <LadderEditor />
          </div>
          <div className="shrink-0">
            <AlarmPanel />
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}

export default App;
