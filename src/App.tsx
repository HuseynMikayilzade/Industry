import { useEffect } from 'react';
import { Header } from './components/layout/Header';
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
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--bg-deep)' }}>
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(0,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,255,255,0.04)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>
      
      {/* Header */}
      <div className="z-10 relative">
        <Header />
      </div>

      {/* Main Dashboard Layout */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 z-10 relative max-w-[1920px] mx-auto w-full">
        
        {/* Left Column - Control Station */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <PIDCard />
          <ProcessCard />
          <AnalyticsCard />
          <HistorianCard />
          <EventConsole />
        </div>

        {/* Center Column - Digital Twin & HMI */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          <DigitalTwin />
          <WinCCPanel />
          <TrendCharts />
        </div>

        {/* Right Column - PLC & Logic */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <TagMonitor />
          <LadderEditor />
        </div>

      </main>

      <AlarmPanel />
    </div>
  );
}

export default App;
