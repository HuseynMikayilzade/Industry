import { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tasksData, type TaskSimConfig } from '../../data/tasksData';
import { taskSimulators } from '../../data/taskSimulators';
import { createTaskStore } from '../../store/createTaskStore';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import { TaskHMIPanel } from './TaskHMIPanel';
import { TaskVisualization } from './TaskVisualization';
import { TaskTagMonitor } from './TaskTagMonitor';
import { TaskLadderView } from './TaskLadderView';
import { TaskHistorian } from './TaskHistorian';
import { TaskConsole } from './TaskConsole';
import { TaskInfoPanel } from './TaskInfoPanel';
import { ArrowLeft } from 'lucide-react';

export function TaskSimulatorPage() {
  const { slug } = useParams();
  const config = useMemo(() => tasksData.find(t => t.slug === slug), [slug]);

  if (!config) {
    return <div className="p-10 text-white font-orbitron text-2xl">Tapşırıq tapılmadı: {slug}</div>;
  }

  return <TaskSimulatorInstance key={config.id} config={config} />;
}

function TaskSimulatorInstance({ config }: { config: TaskSimConfig }) {
  // Create a store specifically for this task instance
  const useTaskStore = useMemo(() => {
    const initialTags = Object.fromEntries(config.tags.map(t => [t.name, t.initial]));
    return createTaskStore(initialTags, taskSimulators[config.id]);
  }, [config]);

  const stepSimulation = useTaskStore(state => state.stepSimulation);

  // Main simulation loop (10Hz)
  useEffect(() => {
    const DT = 0.1;
    const interval = setInterval(() => stepSimulation(DT), 100);
    return () => clearInterval(interval);
  }, [stepSimulation]);

  const tagsToLog = useMemo(() => config.tags.filter(t => t.type === 'I' || t.type === 'Q' || t.dataType !== 'BOOL').map(t => t.name).slice(0, 4), [config]);

  return (
    <div className="h-[100dvh] w-screen overflow-hidden flex flex-col bg-[#0b1120] relative">
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <Header />

      <main className="flex-1 min-h-0 w-full max-w-[1920px] mx-auto p-2 sm:p-4 pb-6 xl:pb-4 z-10 flex flex-col">
        {/* Page Title & Breadcrumbs */}
        <div className="flex items-center gap-4 mb-4 shrink-0">
          <Link to="/" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold font-orbitron text-cyan-400 tracking-wider" style={{ textShadow: '0 0 10px rgba(6,182,212,0.5)' }}>
            {config.title}
          </h1>
        </div>

        {/* 3-Column Layout */}
        <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[340px_1fr_360px] gap-4 overflow-y-auto xl:overflow-hidden">
          
          {/* Left Column - Info & Console */}
          <div className="flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0">
             <div className="shrink-0"><TaskInfoPanel config={config} /></div>
             <div className="xl:flex-1 min-h-[250px] shrink-0"><TaskConsole useTaskStore={useTaskStore} /></div>
          </div>

          {/* Center Column - HMI, Viz & Historian */}
          <div className="flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0">
             <div className="xl:flex-[0_0_300px] shrink-0 min-h-[200px]">
                <TaskHMIPanel 
                  displays={config.hmiDisplays} 
                  buttons={config.hmiButtons} 
                  sliders={config.hmiSliders} 
                  useTaskStore={useTaskStore}
                  MiniViz={<TaskVisualization vizType={config.vizType} useTaskStore={useTaskStore} />}
                />
             </div>
             <div className="xl:flex-1 min-h-[250px] shrink-0">
                <TaskVisualization vizType={config.vizType} useTaskStore={useTaskStore} />
             </div>
             <div className="xl:flex-[0_0_200px] shrink-0 min-h-[200px]">
                <TaskHistorian useTaskStore={useTaskStore} tagsToLog={tagsToLog} />
             </div>
          </div>

          {/* Right Column - Tags & Ladder */}
          <div className="flex flex-col gap-4 xl:overflow-y-auto xl:pr-2 custom-scrollbar min-h-0">
             <div className="xl:flex-[0_0_300px] shrink-0 min-h-[250px]">
                <TaskTagMonitor tagsDef={config.tags} useTaskStore={useTaskStore} />
             </div>
             <div className="xl:flex-1 min-h-[300px] shrink-0 flex flex-col">
                <TaskLadderView rungsDef={config.ladderRungs} useTaskStore={useTaskStore} />
             </div>
          </div>

        </div>
      </main>

      <div className="hidden xl:block">
        <Footer />
      </div>
    </div>
  );
}
